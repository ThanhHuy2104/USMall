import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white text-black">
      <div className="mx-auto flex w-[calc(100%-2rem)] max-w-6xl flex-col items-start justify-between gap-6 py-6 sm:flex-row sm:items-center">
        <div className="max-w-[38rem]">
          <Link className="text-[22px] font-bold tracking-[-0.04em] text-[#1859bd] no-underline" to="/">USMall</Link>
          <p className="mt-2 text-sm leading-relaxed">
            Nền tảng mua sắm trực tuyến, kết nối người mua với các nhà bán hàng.
          </p>
          <div className="mt-3 flex items-center gap-4">
            <a className="text-black" href="mailto:hello@usmall.vn" aria-label="Email USMall">
              <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m4 7 8 6 8-6" />
              </svg>
            </a>
          </div>
        </div>
        <p className="m-0 text-sm">© 2026 USMall. Bảo lưu mọi quyền.</p>
      </div>
    </footer>
  )
}
