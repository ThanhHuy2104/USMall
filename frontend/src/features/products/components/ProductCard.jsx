import { Link } from 'react-router-dom'
import ProductVisual from './ProductVisual.jsx'
import { formatPrice } from '../services/product.service.js'

export default function ProductCard({ product }) {
  const isOutOfStock = Number(product.stock) <= 0

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col rounded-2xl border border-[#dbe6f5] bg-white p-3 no-underline transition-all duration-150 hover:-translate-y-0.5 hover:border-[#9ec0ef] hover:shadow-[0_10px_24px_rgb(16_42_79_/_8%)]"
    >
      <div className="relative">
        <ProductVisual
          imageUrl={product.imageUrl}
          name={product.name}
          categoryName={product.categoryName}
          size="md"
        />
        {isOutOfStock && (
          <span className="absolute right-2 top-2 rounded-full bg-[#0f2547]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Hết hàng
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <span className="text-xs font-medium text-[#64748b]">{product.categoryName}</span>
        <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-bold text-[#0f2547] group-hover:text-[#1859bd]">
          {product.name}
        </h3>
        <p className="mt-auto pt-2 text-[15px] font-bold text-[#1859bd]">
          {formatPrice(product.price)}
        </p>
      </div>
    </Link>
  )
}
