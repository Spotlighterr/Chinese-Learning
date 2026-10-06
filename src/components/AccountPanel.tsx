import { useEffect, useState } from 'react'
import { accountApi } from '../api/progress'
import type { Locale } from '../data/curriculum'

const copy = {
  'vi-VN': { guest: 'Tài khoản học viên', signed: 'Đang học với', login: 'Đăng nhập', register: 'Tạo tài khoản', logout: 'Đăng xuất', email: 'Email', password: 'Mật khẩu (ít nhất 12 ký tự)', invite: 'Mã mời', submit: 'Tiếp tục', error: 'Không thể xác thực. Kiểm tra thông tin rồi thử lại.', loading: 'Đang xử lý…', hint: 'Đăng nhập để dùng tiến độ trên nhiều thiết bị.' },
  'en-US': { guest: 'Learner account', signed: 'Learning as', login: 'Sign in', register: 'Create account', logout: 'Sign out', email: 'Email', password: 'Password (at least 12 characters)', invite: 'Invitation code', submit: 'Continue', error: 'Authentication failed. Check your details and try again.', loading: 'Working…', hint: 'Sign in to use your progress across devices.' },
}

export function AccountPanel({ locale, onChange }: { locale: Locale; onChange: () => Promise<void> }) {
  const [available, setAvailable] = useState(false)
  const [email, setEmail] = useState<string | null>(null)
  const [inputEmail, setInputEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const c = copy[locale]
  useEffect(() => { accountApi.me().then((value) => { setAvailable(true); setEmail(value.email) }).catch(() => setAvailable(false)) }, [])
  if (!available) return null
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true); setError(false)
    try {
      const result = mode === 'login' ? await accountApi.login(inputEmail, password) : await accountApi.register(inputEmail, password, inviteCode)
      setEmail(result.email); setPassword(''); setInviteCode(''); await onChange()
    } catch { setError(true) } finally { setBusy(false) }
  }
  async function logout() {
    setBusy(true); setError(false)
    try { await accountApi.logout(); setEmail(null); await onChange() }
    catch { setError(true) } finally { setBusy(false) }
  }
  return <details className="account-panel"><summary>{email ? `${c.signed} ${email}` : c.guest}</summary>
    {email ? <button type="button" onClick={logout} disabled={busy}>{c.logout}</button> : <>
      <p>{c.hint}</p>
      <div className="account-modes"><button type="button" aria-pressed={mode === 'login'} onClick={() => setMode('login')}>{c.login}</button><button type="button" aria-pressed={mode === 'register'} onClick={() => setMode('register')}>{c.register}</button></div>
      <form onSubmit={submit}><label>{c.email}<input type="email" autoComplete="email" required value={inputEmail} onChange={(event) => setInputEmail(event.target.value)} /></label>
        <label>{c.password}<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 12 : undefined} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {mode === 'register' && <label>{c.invite}<input value={inviteCode} onChange={(event) => setInviteCode(event.target.value.trim())} /></label>}
        <button type="submit" disabled={busy}>{busy ? c.loading : c.submit}</button></form>
    </>}
    {error && <p role="alert">{c.error}</p>}
  </details>
}
