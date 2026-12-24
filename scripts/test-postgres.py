"""Run the Supabase migration and role/concurrency checks in a disposable PostgreSQL cluster."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import subprocess

ROOT = Path(__file__).resolve().parent.parent
BIN = Path(subprocess.check_output(["pg_config", "--bindir"], text=True).strip())
USER_A = "10000000-0000-0000-0000-000000000001"
USER_B = "10000000-0000-0000-0000-000000000002"
PAYLOAD = """'{"version":1,"prefs":{}}'::jsonb"""


def test_database(tmp):
    base = Path(tmp)
    cluster, sock = base / "data", base / "socket"
    sock.mkdir(mode=0o700)
    subprocess.run([BIN / "initdb", "-D", cluster, "-U", "auditquest_test", "-A", "trust",
                    "--no-locale", "-E", "UTF8"], check=True, stdout=subprocess.DEVNULL)
    ctl = [BIN / "pg_ctl", "-D", cluster]
    try:
        subprocess.run(ctl + ["-w", "-t", "15", "-l", str(base / "postgres.log"),
                               "-o", f"-c listen_addresses='' -k {sock} -p 5432", "start"], check=True)
        env = dict(os.environ, PGHOST=str(sock), PGUSER="auditquest_test", PGPORT="5432", PGDATABASE="postgres")
        psql = [BIN / "psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1"]

        def sql(query):
            result = subprocess.run(psql, input=query, capture_output=True, text=True, env=env)
            if result.returncode:
                raise RuntimeError(result.stderr)
            return result.stdout.strip()

        sql(f"""
            create role anon; create role authenticated;
            create schema auth;
            create table auth.users (id uuid primary key);
            create function auth.uid() returns uuid language sql stable as $$
              select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
            $$;
            grant usage on schema auth to anon, authenticated;
            insert into auth.users values ('{USER_A}'), ('{USER_B}');
        """)
        subprocess.run(psql + ["-f", ROOT / "supabase/migrations/202612240001_auditquest_progress.sql"],
                       env=env, check=True)
        roles = lambda uid: f"set role authenticated; set request.jwt.claim.sub = '{uid}';"
        assert sql(roles(USER_A) + f"select public.save_auditquest_progress('{USER_A}', 0, {PAYLOAD});") == "1"
        assert sql(roles(USER_B) + "select count(*) from public.auditquest_progress;") == "0"
        sql(roles(USER_B) + f"""
          do $$ begin
            perform public.save_auditquest_progress('{USER_A}', 1, {PAYLOAD});
            raise exception 'cross-account write accepted';
          exception when insufficient_privilege then null;
          end $$;
          do $$ begin
            insert into public.auditquest_progress(user_id, revision, payload) values ('{USER_B}',1,{PAYLOAD});
            raise exception 'direct write accepted';
          exception when insufficient_privilege then null;
          end $$;
        """)
        sql(f"""
          set role anon;
          do $$ begin
            perform public.save_auditquest_progress('{USER_A}',1,{PAYLOAD});
            raise exception 'anonymous write accepted';
          exception when insufficient_privilege then null;
          end $$;
          do $$ begin
            perform 1 from public.auditquest_progress;
            raise exception 'anonymous read accepted';
          exception when insufficient_privilege then null;
          end $$;
        """)
        concurrent = roles(USER_A) + f"select public.save_auditquest_progress('{USER_A}',1,{PAYLOAD});"
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = sorted(pool.map(sql, [concurrent, concurrent]))
        assert results == ["", "2"], results
        assert sql(roles(USER_A) + "select max(revision) from public.auditquest_progress;") == "2"
        assert sql(roles(USER_B) + f"select public.save_auditquest_progress('{USER_B}',0,{PAYLOAD});") == "1"
        assert sql(roles(USER_A) + "select count(*) from public.auditquest_progress;") == "2"
        assert sql(roles(USER_B) + "select count(*) from public.auditquest_progress;") == "1"
        print("PostgreSQL: geçiş, hesap yalıtımı, anonim erişim yasağı ve eşzamanlı yazım geçti.")
    finally:
        subprocess.run(ctl + ["-w", "-m", "fast", "stop"], check=False, capture_output=True)


if __name__ == "__main__":
    with TemporaryDirectory(prefix="auditquest-postgres-") as tmp:
        test_database(tmp)
