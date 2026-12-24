import { useEffect, useState, type FormEvent } from 'react'
import { Cloud, CloudOff, Download, RefreshCw } from 'lucide-react'
import { cloudConflictCopies, type CloudCopy } from '@/lib/cloud-store'
import { dateLabel, type State } from '@/lib/engine'
import { download } from '@/lib/storage'
import { supabase } from '@/lib/supabase'
import type { CloudSync } from '@/lib/use-cloud-sync'
import { Modal } from './Atoms'

export function CloudSettings({ cloud, profile }: { cloud: CloudSync; profile: State }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signing, setSigning] = useState(false)
  const [notice, setNotice] = useState('')
  const [enable, confirmEnable] = useState(false)
  const [copies, setCopies] = useState<CloudCopy[]>([])
  const { configured, session, status, online } = cloud

  useEffect(() => {
    let mounted = true
    cloudConflictCopies().then(data => { if (mounted) setCopies(data) }).catch(() => {})
    return () => { mounted = false }
  }, [cloud.archiveVersion])

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !online || signing) return
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value')
    if (action === 'signup' && password.length < 8) { setNotice('Hesap oluşturmak için en az sekiz karakterli parola kullan.'); return }
    setSigning(true)
    setNotice('')
    try {
      const result = action === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: location.origin + '/' } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password })
      setPassword('')
      if (result.error) {
        setNotice(result.error.code === 'email_not_confirmed'
          ? 'Giriş yapmadan önce e-posta adresini doğrula.'
          : action === 'signup'
            ? 'Kayıt tamamlanamadı. E-posta adresini ve parola uzunluğunu kontrol et.'
            : 'Giriş yapılamadı. E-posta adresini ve parolanı kontrol et.')
      } else if (action === 'signup' && !result.data.session) {
        setNotice('E-postana gelen doğrulama bağlantısını aç ve ardından giriş yap.')
      }
    } catch {
      setNotice('Giriş hizmetine ulaşılamadı. Bağlantını kontrol et.')
    } finally {
      setSigning(false)
    }
  }

  async function signOut() {
    if (!supabase || signing || !online) return
    setSigning(true)
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      setNotice(error ? 'Çıkış tamamlanamadı. Tekrar dene.' : 'Oturum kapandı. İlerlemen bu cihazda duruyor.')
    } catch {
      setNotice('Çıkış için giriş hizmetine ulaşılamadı.')
    } finally {
      setSigning(false)
    }
  }

  const connectionStatus = status.kind === 'mismatch'
    ? 'Bu tarayıcıdaki profil başka bir hesaba bağlı. Bu hesap için ayrı bir tarayıcı profili kullan.'
    : status.kind === 'conflict'
      ? 'Her iki cihazda değişiklik var. Kullanılacak ilerlemeyi seç.'
      : status.kind === 'offline' || !online
        ? 'Çevrimdışısın. Çalışmalar bu cihazda kaydoluyor.'
        : status.kind === 'busy' || status.kind === 'loading'
          ? 'Bulut kaydı kontrol ediliyor.'
          : status.kind === 'missing'
            ? 'Bulut kaydı beklenen sürümde değil. Yerel kayıt olduğu gibi duruyor.'
            : status.kind === 'retry'
              ? 'İlerleme değişti. Eşitleme yeniden denenecek.'
              : status.kind === 'error'
                ? status.notice
                : status.kind === 'unlinked'
                  ? 'Bu tarayıcıdaki profili hesabına bağlayarak eşitlemeyi aç.'
                  : 'Eşitleme açık. Çalışmalar çevrimiçi olduğunda buluta kaydolur.'

  return (
    <section className="panel stack" aria-label="Bulut Eşitleme">
      <h2>{configured && online ? <Cloud className="mint" /> : <CloudOff />} Bulut Eşitleme</h2>
      {!configured ? (
        <p>Supabase henüz yapılandırılmadı. İlerlemen bu cihazda kaydediliyor.</p>
      ) : session === undefined ? (
        <p>Oturum kontrol ediliyor.</p>
      ) : !session ? (
        <form className="stack" onSubmit={authenticate}>
          <p>Aynı hesapla diğer cihazından devam edebilirsin.</p>
          <label>E-posta<input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>Parola<input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
          <div className="row wrap">
            <button className="primary" value="signin" disabled={!online || signing}>Giriş Yap</button>
            <button className="ghost" value="signup" disabled={!online || signing}>Hesap Oluştur</button>
          </div>
          {!online && <p>Giriş için internet bağlantısı gerekiyor. Yerel çalışma devam edebilir.</p>}
        </form>
      ) : (
        <>
          <small>{session.user.email}</small>
          <p aria-live="polite">{connectionStatus}</p>
          {status.kind === 'conflict' && (
            <div className="cloudConflict stack">
              <div className="cloudComparison">
                <div><b>Bu cihaz</b><p>{profile.xp} XP · {Object.keys(profile.cards).length} kelime</p></div>
                <div><b>Bulut</b><p>{status.remote.data.xp} XP · {Object.keys(status.remote.data.cards).length} kelime</p><small>{dateLabel(new Date(status.remote.savedAt))}</small></div>
              </div>
              <p>Seçmediğin sürüm bu tarayıcıda indirilebilir bir yedek olarak saklanır.</p>
              <div className="row wrap">
                <button className="ghost" disabled={!online} onClick={() => void cloud.sync({ decision: { keep: 'device', cloud: status.remote } })}>Bu Cihazı Kullan</button>
                <button className="ghost" disabled={!online} onClick={() => void cloud.sync({ decision: { keep: 'cloud', cloud: status.remote } })}>Bulut Kopyasını Kullan</button>
              </div>
            </div>
          )}
          <div className="row wrap">
            {status.kind === 'unlinked'
              ? <button className="primary" disabled={!online} onClick={() => confirmEnable(true)}>Bu Cihazı Bağla</button>
              : status.kind !== 'mismatch' && status.kind !== 'conflict' && (
                <button className="ghost" disabled={!online || status.kind === 'busy' || status.kind === 'loading'} onClick={() => void cloud.sync()}>
                  <RefreshCw size={16} /> Şimdi Eşitle
                </button>
              )}
            <button className="ghost" disabled={!online || signing || status.kind === 'busy'} onClick={() => void signOut()}>Çıkış Yap</button>
          </div>
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {copies.length > 0 && <div className="stack">
        <h3>Çakışma Yedekleri</h3>
        {copies.map(copy => (
          <button className="ghost" key={copy.id} onClick={() => download(
            'auditquest-esitleme-' + copy.source + '-' + copy.savedAt.slice(0, 10) + '.json',
            JSON.stringify(copy.data, null, 2),
          )}><Download size={16} /> {copy.source === 'device' ? 'Cihaz Kopyasını İndir' : 'Bulut Kopyasını İndir'} · {copy.data.xp} XP</button>
        ))}
      </div>}
      {enable && <Modal title="Bu cihazı hesabına bağla" close={() => confirmEnable(false)}>
        <p>Bu tarayıcıdaki ilerleme ve kişisel kartlar Supabase hesabında saklanabilir. Hesabında farklı bir kayıt varsa önce hangi kopyayı kullanacağını seçersin.</p>
        <button className="primary" disabled={!online} onClick={() => { confirmEnable(false); void cloud.sync({ enable: true }) }}>Eşitlemeyi Aç</button>
      </Modal>}
    </section>
  )
}
