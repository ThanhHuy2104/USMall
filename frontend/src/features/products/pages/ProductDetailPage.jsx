import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { ProductReviews } from '../../reviews/components/index.js'
import { Recommendations } from '../../ai/components/index.js'
import ProductVisual from '../components/ProductVisual.jsx'
import ProductCard from '../components/ProductCard.jsx'
import {
  addProductToCart,
  formatPrice,
  getApiErrorMessage,
  getProductById,
  getProducts,
  setProductVisibility,
} from '../services/product.service.js'

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-8" aria-busy="true">
      <div className="h-4 w-44 rounded bg-[#e8eff9]" />
      <div className="h-9 w-72 rounded bg-[#dfe9f8]" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="aspect-[4/3] rounded-2xl bg-[#eaf1fb] lg:col-span-6" />
        <div className="space-y-4 lg:col-span-6">
          <div className="h-6 w-24 rounded-full bg-[#e8f1ff]" />
          <div className="h-8 w-3/4 rounded bg-[#dfe9f8]" />
          <div className="h-8 w-40 rounded bg-[#d5e4fb]" />
          <div className="h-16 w-full rounded bg-[#eef4fc]" />
          <div className="h-11 w-64 rounded-xl bg-[#dce7f8]" />
        </div>
      </div>
    </div>
  )
}

export default function ProductDetailPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()

  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [cartLoading, setCartLoading] = useState(false)
  const [cartFeedback, setCartFeedback] = useState(null)
  const [moderating, setModerating] = useState(false)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDetail() {
      setLoading(true)
      setError('')
      setNotFound(false)
      setCartFeedback(null)
      setQuantity(1)

      try {
        const fetched = await getProductById(productId, { signal: controller.signal })
        setProduct(fetched)

        try {
          const sameCategory = await getProducts(
            { categoryId: fetched.categoryId, limit: 5 },
            { signal: controller.signal },
          )
          const filtered = (sameCategory.products ?? [])
            .filter((item) => item.id !== fetched.id)
            .slice(0, 4)
          setRelatedProducts(filtered)
        } catch {
          setRelatedProducts([])
        }
      } catch (err) {
        if (err?.code === 'ERR_CANCELED') return

        if (err?.response?.status === 404 || err?.response?.status === 400) {
          setNotFound(true)
          setError(getApiErrorMessage(err, 'Không tìm thấy sản phẩm.'))
        } else {
          setError(getApiErrorMessage(err, 'Không thể tải thông tin sản phẩm.'))
        }
        setProduct(null)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadDetail()
    return () => controller.abort()
  }, [productId, reloadTick])

  if (loading) {
    return <DetailSkeleton />
  }

  if (notFound) {
    return (
      <section className="rounded-2xl border border-[#dbe6f5] bg-[#f8fbff] px-6 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-[#0f2547]">Không tìm thấy sản phẩm</h1>
        <p className="mt-2 text-sm text-[#64748b]">
          {error || 'Sản phẩm này có thể đã bị ẩn hoặc không còn tồn tại trên USMall.'}
        </p>
        <Link
          to="/products"
          className="mt-5 inline-flex items-center rounded-xl bg-[#1859bd] px-5 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#13489b]"
        >
          Quay lại danh sách sản phẩm
        </Link>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section
        role="alert"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
      >
        <span>{error || 'Không thể tải sản phẩm.'}</span>
        <button
          type="button"
          onClick={() => setReloadTick((tick) => tick + 1)}
          className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-700"
        >
          Thử lại
        </button>
      </section>
    )
  }

  const maxStock = Math.max(0, Number(product.stock) || 0)
  const isOutOfStock = maxStock === 0
  const isOwner = Boolean(user && Number(user.id) === Number(product.sellerId))
  const isAdmin = user?.role === 'ADMIN'

  function handleQuantityChange(nextValue) {
    if (isOutOfStock) return
    const parsed = Number(nextValue)
    if (!Number.isFinite(parsed)) {
      setQuantity(1)
      return
    }
    const clamped = Math.min(maxStock, Math.max(1, Math.trunc(parsed)))
    setQuantity(clamped)
  }

  async function handleCartAction({ goToCart = false } = {}) {
    if (!isAuthenticated) {
      navigate('/signin', { state: { from: location.pathname } })
      return
    }

    if (isOutOfStock) return

    setCartLoading(true)
    setCartFeedback(null)

    try {
      await addProductToCart({ productId: product.id, quantity })
      if (goToCart) {
        navigate('/cart')
        return
      }
      setCartFeedback({
        type: 'success',
        message: `Đã thêm ${quantity} sản phẩm vào giỏ hàng.`,
      })
    } catch (err) {
      setCartFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Không thể thêm sản phẩm vào giỏ hàng lúc này.'),
      })
    } finally {
      setCartLoading(false)
    }
  }

  async function handleAdminHideProduct() {
    if (!isAdmin) return
    setModerating(true)
    setCartFeedback(null)
    try {
      await setProductVisibility(product.id, false)
      navigate('/products', { replace: true })
    } catch (err) {
      setCartFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Không thể ẩn sản phẩm.'),
      })
    } finally {
      setModerating(false)
    }
  }

  return (
    <article className="space-y-10">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#64748b]">
          <Link to="/" className="text-[#64748b] no-underline hover:text-[#1859bd]">
            USMall
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/products?categoryId=${product.categoryId}`}
            className="text-[#64748b] no-underline hover:text-[#1859bd]"
          >
            {product.categoryName}
          </Link>
        </nav>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2547]">{product.name}</h1>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductVisual
            imageUrl={product.imageUrl}
            name={product.name}
            categoryName={product.categoryName}
            size="lg"
            className="border border-[#dbe6f5]"
          />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <Link
            to={`/products?categoryId=${product.categoryId}`}
            className="inline-block rounded-full bg-[#e8f1ff] px-3.5 py-1 text-xs font-bold text-[#1859bd] no-underline transition-colors hover:bg-[#d7e8ff]"
          >
            {product.categoryName}
          </Link>

          <h2 className="text-2xl font-extrabold text-[#0f2547] sm:text-3xl">{product.name}</h2>

          <p className="text-2xl font-extrabold text-[#1859bd] sm:text-3xl">
            {formatPrice(product.price)}
          </p>

          <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#334155]">
            {product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#5b6b82]">
            <span>
              Người bán: <strong className="font-semibold text-[#0f2547]">{product.sellerName}</strong>
            </span>
            <span aria-hidden="true">·</span>
            {isOutOfStock ? (
              <span className="font-semibold text-red-600">Hết hàng</span>
            ) : (
              <span>Còn {maxStock} sản phẩm</span>
            )}
            {product.reviewCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#1859bd]">
                  {product.averageRating} / 5 ({product.reviewCount} đánh giá)
                </span>
              </>
            )}
          </div>

          {isOwner ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#cfe0f8] bg-[#f4f8ff] px-4 py-3 text-sm text-[#102a4f]">
              <span>Đây là sản phẩm do bạn đăng bán.</span>
              <Link
                to="/products/mine"
                className="font-semibold text-[#1859bd] no-underline hover:underline"
              >
                Quản lý sản phẩm →
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center overflow-hidden rounded-xl border border-[#cfdcf0] bg-white">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1 || cartLoading}
                  onClick={() => handleQuantityChange(quantity - 1)}
                  aria-label="Giảm số lượng"
                  className="grid h-11 w-10 place-items-center text-lg font-semibold text-[#0f2547] transition-colors hover:bg-[#f4f8ff] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxStock || 1}
                  value={isOutOfStock ? 0 : quantity}
                  disabled={isOutOfStock || cartLoading}
                  onChange={(event) => handleQuantityChange(event.target.value)}
                  aria-label="Số lượng mua"
                  className="h-11 w-14 border-x border-[#e5edf8] text-center text-sm font-bold text-[#0f2547] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= maxStock || cartLoading}
                  onClick={() => handleQuantityChange(quantity + 1)}
                  aria-label="Tăng số lượng"
                  className="grid h-11 w-10 place-items-center text-lg font-semibold text-[#0f2547] transition-colors hover:bg-[#f4f8ff] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock || cartLoading}
                onClick={() => handleCartAction({ goToCart: false })}
                className="h-11 rounded-xl bg-[#1859bd] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#13489b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cartLoading ? 'Đang xử lý...' : isOutOfStock ? 'Tạm hết hàng' : 'Thêm vào giỏ hàng'}
              </button>

              <button
                type="button"
                disabled={isOutOfStock || cartLoading}
                onClick={() => handleCartAction({ goToCart: true })}
                className="h-11 rounded-xl border border-[#1859bd] bg-white px-5 text-sm font-semibold text-[#1859bd] transition-colors hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Mua ngay
              </button>
            </div>
          )}

          {isAdmin && (
            <div className="pt-1">
              <button
                type="button"
                disabled={moderating}
                onClick={handleAdminHideProduct}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
              >
                {moderating ? 'Đang ẩn sản phẩm...' : 'Kiểm duyệt: Ẩn sản phẩm này'}
              </button>
            </div>
          )}

          {cartFeedback && (
            <div
              role={cartFeedback.type === 'error' ? 'alert' : 'status'}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                cartFeedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              <span>{cartFeedback.message}</span>
              {cartFeedback.type === 'success' && (
                <Link to="/cart" className="font-bold text-emerald-900 underline">
                  Xem giỏ hàng →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <section className="rounded-2xl border border-[#dbe6f5] bg-white p-6">
        <ProductReviews productId={product.id} />
      </section>

      <section className="space-y-4">
        <Recommendations productId={product.id} categoryId={product.categoryId} />

        {relatedProducts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0f2547]">Sản phẩm cùng danh mục</h3>
              <Link
                to={`/products?categoryId=${product.categoryId}`}
                className="text-sm font-semibold text-[#1859bd] no-underline hover:underline"
              >
                Xem thêm →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </article>
  )
}
