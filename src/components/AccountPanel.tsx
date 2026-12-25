import { useEffect, useState } from 'react'
import { accountApi } from '../api/progress'
import type { Locale } from '../data/curriculum'

const copy = {
  'vi-VN': { guest: 'Tài khoản học viên', signed: 'Đang học với', login: 'Đăng nhập', register: 'Tạo tài khoản', reset: 'Đặt lại mật khẩu', logout: 'Đăng xuất', logoutAll: 'Đăng xuất mọi thiết bị', email: 'Email', password: 'Mật khẩu (ít nhất 12 ký tự)', current: 'Mật khẩu hiện tại', next: 'Mật khẩu mới (ít nhất 12 ký tự)', change: 'Đổi mật khẩu', invite: 'Mã mời', resetCode: 'Mã đặt lại do quản trị viên cấp', submit: 'Tiếp tục', error: 'Không thực hiện được. Kiểm tra thông tin rồi thử lại.', done: 'Đã xong.', loading: 'Đang xử lý…', hint: 'Đăng nhập để dùng tiến độ trên nhiều thiết bị.', getCode: 'Lấy mã chuyển tiến độ', yourCode: 'Nhập mã này sau khi đăng nhập ở địa chỉ mới, trong 15 phút:', claim: 'Nhận tiến độ từ địa chỉ cũ', claimCode: 'Mã chuyển tiến độ', export: 'Tải dữ liệu học tập', delete: 'Xóa tài khoản', deleteHint: 'Xóa vĩnh viễn tài khoản và toàn bộ tiến độ. Không khôi phục được.' },
  'en-US': { guest: 'Learner account', signed: 'Learning as', login: 'Sign in', register: 'Create account', reset: 'Reset password', logout: 'Sign out', logoutAll: 'Sign out everywhere', email: 'Email', password: 'Password (at least 12 characters)', current: 'Current password', next: 'New password (at least 12 characters)', change: 'Change password', invite: 'Invitation code', resetCode: 'Reset code from your administrator', submit: 'Continue', error: 'That did not work. Check your details and try again.', done: 'Done.', loading: 'Working…', hint: 'Sign in to use your progress across devices.', getCode: 'Get a progress transfer code', yourCode: 'Enter this code after signing in at the new address, within 15 minutes:', claim: 'Receive progress from the old address', claimCode: 'Transfer code', export: 'Download my learning data', delete: 'Delete account', deleteHint: 'Permanently deletes the account and all progress. This cannot be undone.' },
}

type Mode = 'login' | 'register' | 'reset'

export function AccountPanel({ locale, onChange }: { locale: Locale; onChange: () => Promise<void> }) {
  const [available, setAvailable] = useState(false)
  const [email, setEmail] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('login')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<'error' | 'done' | null>(null)
  const [transferCode, setTransferCode] = useState('')
  const c = copy[locale]
  useEffect(() => { accountApi.me().then((value) => { setAvailable(true); setEmail(value.email) }).catch(() => setAvailable(false)) }, [])
  if (!available) return null

  async function run(action: () => Promise<void>) {
    setBusy(true); setStatus(null)
    try { await action() } catch { setStatus('error') } finally { setBusy(false) }
  }

  function form(action: (value: (name: string) => string) => Promise<void>, children: React.ReactNode, label: string) {
    return <form onSubmit={(event) => {
      event.preventDefault()
      const element = event.currentTarget
      const data = new FormData(element)
      void run(async () => { await action((name) => String(data.get(name) ?? '')); element.reset() })
    }}>{children}<button type="submit" disabled={busy}>{busy ? c.loading : label}</button></form>
  }

  const field = (name: string, label: string, type: string, autoComplete: string, minLength?: number) =>
    <label>{label}<input name={name} type={type} autoComplete={autoComplete} minLength={minLength} required /></label>

  async function signedIn(address: string | null) { setEmail(address); await onChange() }

  return <details className="account-panel"><summary>{email ? `${c.signed} ${email}` : c.guest}</summary><div className="account-body">
    {email ? <>
      <button type="button" disabled={busy} onClick={() => run(async () => { await accountApi.logout(); await signedIn(null) })}>{c.logout}</button>
      <button type="button" disabled={busy} onClick={() => run(async () => { await accountApi.logoutAll(); await signedIn(null) })}>{c.logoutAll}</button>
      <a href="/api/account/export" download>{c.export}</a>
      <details><summary>{c.claim}</summary>{form(async (value) => { await accountApi.claim(value('code').trim()); setStatus('done'); await onChange() }, field('code', c.claimCode, 'text', 'off'), c.submit)}</details>
      <details><summary>{c.change}</summary>{form(async (value) => { await accountApi.changePassword(value('current'), value('next')); setStatus('done') }, <>{field('current', c.current, 'password', 'current-password')}{field('next', c.next, 'password', 'new-password', 12)}</>, c.change)}</details>
      <details><summary>{c.delete}</summary><p>{c.deleteHint}</p>{form(async (value) => { await accountApi.deleteAccount(value('password')); await signedIn(null) }, field('password', c.current, 'password', 'current-password'), c.delete)}</details>
    </> : <>
      <p>{c.hint}</p>
      <div className="account-modes">{(['login', 'register', 'reset'] as const).map((item) => <button key={item} type="button" aria-pressed={mode === item} onClick={() => { setMode(item); setStatus(null) }}>{c[item]}</button>)}</div>
      <div key={mode}>
        {mode === 'login' && form(async (value) => signedIn((await accountApi.login(value('email'), value('password'))).email), <>{field('email', c.email, 'email', 'email')}{field('password', c.password, 'password', 'current-password')}</>, c.submit)}
        {mode === 'register' && form(async (value) => signedIn((await accountApi.register(value('email'), value('password'), value('invite').trim())).email), <>{field('email', c.email, 'email', 'email')}{field('password', c.password, 'password', 'new-password', 12)}<label>{c.invite}<input name="invite" autoComplete="off" /></label></>, c.submit)}
        {mode === 'reset' && form(async (value) => { await accountApi.resetPassword(value('code').trim(), value('password')); setMode('login'); setStatus('done') }, <>{field('code', c.resetCode, 'text', 'off')}{field('password', c.next, 'password', 'new-password', 12)}</>, c.submit)}
      </div>
      <button type="button" disabled={busy} onClick={() => run(async () => setTransferCode((await accountApi.transferCode()).code))}>{c.getCode}</button>
      {transferCode && <p>{c.yourCode} <code>{transferCode}</code></p>}
    </>}
    {status && <p role={status === 'error' ? 'alert' : 'status'}>{c[status]}</p>}
  </div></details>
}
