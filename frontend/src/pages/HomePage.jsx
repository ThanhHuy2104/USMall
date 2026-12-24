import { Link } from 'react-router-dom'
import heroImage from '../assets/usmall-hero.png'

export default function HomePage() {
  return (
    <section className="home-page w-full">
      <div className="relative isolate flex min-h-[min(42rem,calc(100vh-4.5rem))] items-center overflow-hidden bg-[#17366f] max-sm:min-h-[38rem] max-sm:items-start">
        <img className="absolute inset-0 -z-20 h-full w-full object-cover object-center max-sm:object-[63%_center]" src={heroImage} alt="Một số sản phẩm nổi bật trên USMall" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(13,31,72,.97)_0%,rgba(20,48,100,.94)_38%,rgba(22,52,106,.78)_59%,rgba(22,52,106,.28)_100%)] max-sm:bg-[linear-gradient(90deg,rgba(13,31,72,.96)_0%,rgba(20,48,100,.89)_62%,rgba(22,52,106,.45)_100%)]" />
        <div className="mx-auto box-border w-full max-w-[74rem] px-4 pb-32 pt-24 max-sm:px-[1.4rem] max-sm:pb-40 max-sm:pt-12">
          <span className="inline-block rounded-full bg-[#e5f4ff] px-4 py-[.65rem] text-xs font-bold uppercase tracking-[.08em] text-[#12315f]">Chào mừng đến với USMall</span>
          <h1 className="my-4 max-w-[43rem] text-5xl leading-[1.02] font-extrabold tracking-[-.055em] text-[#f7fbff] sm:text-7xl">
            Mua sắm dễ dàng,<br />khám phá mỗi ngày
          </h1>
          <p className="m-0 max-w-[37rem] text-lg leading-[1.7] text-[#d6e6ff]">Tìm sản phẩm bạn yêu thích từ nhiều nhà bán hàng trên cùng một sàn thương mại điện tử.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#e5f4ff] px-4 text-[.84rem] font-bold text-[#102a4f] no-underline transition-colors hover:bg-white" to="/categories">Khám phá danh mục</Link>
            <Link className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#e5f4ff]/45 bg-white/5 px-4 text-[.84rem] font-bold text-[#f7fbff] no-underline transition-colors hover:bg-white/15" to="/products/mine">Bắt đầu bán hàng</Link>
          </div>
        </div>
        <div className="absolute right-1/2 bottom-0 grid w-[min(72rem,calc(100%-2rem))] translate-x-1/2 grid-cols-3 gap-6 px-2 py-5 max-sm:grid-cols-1 max-sm:gap-3 max-sm:px-[1.4rem] max-sm:py-4" aria-label="Điểm nổi bật của USMall">
          <div className="grid gap-1"><strong className="text-[.95rem] text-[#f7fbff]">Nhiều lựa chọn</strong><span className="text-[.85rem] leading-relaxed text-[#d6e6ff]">Sản phẩm đa dạng từ nhiều ngành hàng</span></div>
          <div className="grid gap-1"><strong className="text-[.95rem] text-[#f7fbff]">Mua sắm thuận tiện</strong><span className="text-[.85rem] leading-relaxed text-[#d6e6ff]">Dễ dàng tìm kiếm và đặt mua</span></div>
          <div className="grid gap-1"><strong className="text-[.95rem] text-[#f7fbff]">Cùng nhau phát triển</strong><span className="text-[.85rem] leading-relaxed text-[#d6e6ff]">Mở gian hàng và tiếp cận khách hàng</span></div>
        </div>
      </div>
    </section>
  )
}
