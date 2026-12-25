import { useState } from 'react'
import { accountApi } from '../api/progress'
import type { Locale } from '../data/curriculum'

const copy = {
  'vi-VN': { title: 'Ứng dụng đã chuyển sang địa chỉ mới', open: 'Mở địa chỉ mới', hint: 'Muốn giữ tiến độ đã học ở đây: lấy mã, tạo tài khoản ở địa chỉ mới rồi nhập mã trong 15 phút.', getCode: 'Lấy mã chuyển tiến độ', error: 'Trình duyệt này không có tiến độ để chuyển.' },
  'en-US': { title: 'The app has moved to a new address', open: 'Open the new address', hint: 'To keep your progress: get a code, create an account at the new address, then enter the code within 15 minutes.', getCode: 'Get a progress transfer code', error: 'This browser has no progress to move.' },
}

export function Moved({ locale, origin }: { locale: Locale; origin: string }) {
  const [code, setCode] = useState('')
  const [failed, setFailed] = useState(false)
  const c = copy[locale]
  return <main className="moved">
    <h1>{c.title}</h1>
    <p><a href={origin}>{c.open}</a></p>
    <p>{c.hint}</p>
    <button type="button" onClick={() => { setFailed(false); accountApi.transferCode().then((value) => setCode(value.code), () => setFailed(true)) }}>{c.getCode}</button>
    {code && <p><code>{code}</code></p>}
    {failed && <p role="alert">{c.error}</p>}
  </main>
}
