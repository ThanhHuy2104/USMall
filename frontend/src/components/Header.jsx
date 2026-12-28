import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

const navClass = ({ isActive }) =>
  `whitespace-nowrap py-2 no-underline ${isActive ? 'font-bold text-[#1859bd]' : 'font-normal text-black'}`

export default function Header() {
  const { user, Logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [accountOpen, setAccountOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const accountRef = useRef(null)
  const accountButtonRef = useRef(null)

  useEffect(() => {
    if (location.pathname === '/products') {
      const params = new URLSearchParams(location.search)
      setSearchQuery(params.get('search') ?? '')
    }
  }, [location.pathname, location.search])

  function handleSearchSubmit(event) {
    event.preventDefault()
    const trimmed = searchQuery.trim()
    const nextParams =
      location.pathname === '/products' ? new URLSearchParams(location.search) : new URLSearchParams()

    if (trimmed) {
      nextParams.set('search', trimmed)
    } else {
      nextParams.delete('search')
    }
    nextParams.delete('page')

    const queryString = nextParams.toString()
    navigate(queryString ? `/products?${queryString}` : '/products')
  }

  useEffect(() => {
    if (!accountOpen) return undefined

    function closeOnOutsideClick(event) {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [accountOpen])

  async function handleLogout() {
    try {
      await Logout()
    } finally {
      setAccountOpen(false)
      navigate('/signin')
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#bfd4f0] bg-white">
      <div className="mx-auto flex min-h-[4.5rem] w-[calc(100%-2rem)] max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 py-3 sm:flex-nowrap sm:gap-x-[clamp(1rem,4vw,3.5rem)] sm:py-0">
        <Link className="whitespace-nowrap text-[22px] font-bold tracking-[-0.05em] text-[#1859bd] no-underline" to="/" aria-label="USMall - Trang chủ">
          USMall
        </Link>
        <nav className="flex shrink-0 items-center gap-4 whitespace-nowrap sm:gap-9" aria-label="Mua sắm">
          <NavLink to="/products" className={navClass}>Sản phẩm</NavLink>
          <NavLink to="/categories" className={navClass}>Danh mục</NavLink>
        </nav>
        <form className="order-last flex h-10 w-full min-w-0 items-center gap-2 rounded-full bg-[#f1f5fb] px-4 text-black sm:order-none sm:max-w-[22rem] sm:flex-1" role="search" onSubmit={handleSearchSubmit}>
          <svg className="h-[1.1rem] w-[1.1rem] shrink-0" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full min-w-0 bg-transparent text-sm text-black outline-none placeholder:text-black"
            aria-label="Tìm sản phẩm"
            placeholder="Tìm sản phẩm"
          />
        </form>
        <div className="ml-auto flex items-center gap-3 whitespace-nowrap sm:gap-4">
          <NavLink to="/cart" className={(state) => `${navClass(state)} inline-flex items-center gap-2`}>
            <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="20" r="1" />
              <circle cx="19" cy="20" r="1" />
              <path d="M2 3h2l2.4 11.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L22 7H5" />
            </svg>
            <span>Giỏ hàng</span>
          </NavLink>
          {!user ? (
            <>
              <span className="hidden h-10 border-l border-zinc-200 sm:block" aria-hidden="true" />
              <Link className="rounded-lg border border-zinc-300 px-4 py-2 font-medium text-zinc-800 no-underline transition-colors hover:bg-zinc-50" to="/signin">Đăng nhập</Link>
              <Link className="rounded-lg bg-[#203f91] px-4 py-2 font-semibold text-white no-underline transition-colors hover:bg-[#193477]" to="/signup">Đăng ký</Link>
            </>
          ) : (
          <div
            className="relative"
            ref={accountRef}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setAccountOpen(false)
                accountButtonRef.current?.focus()
              }
            }}
          >
            <button
              type="button"
              ref={accountButtonRef}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#bfd4f0] bg-[#eff6ff] text-sm text-black transition-colors hover:bg-[#dbeafe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1859bd]"
              aria-label="Menu tài khoản"
              aria-expanded={accountOpen}
              aria-controls="account-links"
              onClick={() => setAccountOpen((open) => !open)}
            >
              <span aria-hidden="true">MA</span>
            </button>
            <nav
              id="account-links"
              className="absolute right-0 top-[calc(100%+0.4rem)] z-10 min-w-44 rounded-[.65rem] border border-[#bfd4f0] bg-white p-1.5 shadow-[0_.4rem_1.4rem_rgb(16_42_79_/_12%)]"
              aria-label="Menu tài khoản"
              hidden={!accountOpen}
              onClick={() => setAccountOpen(false)}
            >
              <Link className="block rounded px-3 py-2 text-black no-underline hover:bg-[#eff6ff] focus-visible:bg-[#eff6ff]" to="/profile">Hồ sơ của tôi</Link>
              <Link className="block rounded px-3 py-2 text-black no-underline hover:bg-[#eff6ff] focus-visible:bg-[#eff6ff]" to="/orders">Đơn mua</Link>
              <Link className="block rounded px-3 py-2 text-black no-underline hover:bg-[#eff6ff] focus-visible:bg-[#eff6ff]" to="/products/mine">Bán hàng</Link>
              <Link className="block rounded px-3 py-2 text-black no-underline hover:bg-[#eff6ff] focus-visible:bg-[#eff6ff]" to="/sales">Đơn bán</Link>
              <button className="block w-full rounded px-3 py-2 text-left text-black hover:bg-[#eff6ff] focus-visible:bg-[#eff6ff]" type="button" onClick={handleLogout}>Đăng xuất</button>
            </nav>
          </div>
          )}
        </div>
      </div>
    </header>
  )
}
