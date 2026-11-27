import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export default function AccountMenu() {
  const [open, setOpen] = useState(false)
  const container = useRef(null)
  const button = useRef(null)

  useEffect(() => {
    if (!open) return
    function closeOnOutside(event) {
      if (!container.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutside)
    return () => document.removeEventListener('pointerdown', closeOnOutside)
  }, [open])

  return (
    <div className="account-menu" ref={container}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          button.current.focus()
        }
      }}
    >
      <button type="button" ref={button} className="account-button" aria-label="Tài khoản"
        aria-expanded={open} aria-controls="account-links" onClick={() => setOpen(!open)}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
        </svg>
      </button>
      <nav id="account-links" aria-label="Menu tài khoản" hidden={!open}
        onClick={() => setOpen(false)}>
        <Link to="/profile">Hồ sơ của tôi</Link>
        <Link to="/orders">Đơn mua</Link>
        <Link to="/products/mine">Bán hàng</Link>
        <Link to="/sales">Đơn bán</Link>
      </nav>
    </div>
  )
}
