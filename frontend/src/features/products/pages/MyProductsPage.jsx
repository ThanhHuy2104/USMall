import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ProductVisual from '../components/ProductVisual.jsx'
import ProductFormModal from '../components/ProductFormModal.jsx'
import {
  VISIBILITY_FILTER_OPTIONS,
  createProduct,
  formatPrice,
  getApiErrorMessage,
  getCategories,
  getMyProducts,
  setProductVisibility,
  updateProduct,
} from '../services/product.service.js'

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#dbe6f5] bg-white" aria-busy="true">
      <div className="h-12 bg-[#eef4fc]" />
      {Array.from({ length: 4 }, (_, idx) => (
        <div key={idx} className="flex animate-pulse items-center gap-4 border-t border-[#edf2fa] px-5 py-4">
          <div className="h-12 w-12 rounded-xl bg-[#e8eff9]" />
          <div className="h-4 flex-1 rounded bg-[#e8eff9]" />
          <div className="h-4 w-24 rounded bg-[#eef4fc]" />
          <div className="h-4 w-24 rounded bg-[#e2ebf7]" />
          <div className="h-6 w-20 rounded-full bg-[#e8f1ff]" />
        </div>
      ))}
    </div>
  )
}

export default function MyProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const visibility = searchParams.get('visibility') ?? 'all'
  const search = searchParams.get('search') ?? ''

  const [searchInput, setSearchInput] = useState(search)
  const [products, setProducts] = useState([])
  const [summary, setSummary] = useState({
    totalProducts: 0,
    visibleProducts: 0,
    hiddenProducts: 0,
    totalStock: 0,
  })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [reloadTick, setReloadTick] = useState(0)

  const [modalOpen, setModalOpen] = useState(false)
  const [modalSessionId, setModalSessionId] = useState(0)
  const [editingProduct, setEditingProduct] = useState(null)
  const [savingProduct, setSavingProduct] = useState(false)
  const [modalServerError, setModalServerError] = useState('')
  const [togglingId, setTogglingId] = useState(null)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()

    async function loadCategories() {
      try {
        const list = await getCategories({ signal: controller.signal })
        setCategories(list)
      } catch (err) {
        if (err?.code !== 'ERR_CANCELED') {
          setCategories([])
        }
      }
    }

    loadCategories()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadMine() {
      setLoading(true)
      setError('')

      try {
        const data = await getMyProducts(
          {
            visibility,
            search: search.trim() || undefined,
          },
          { signal: controller.signal },
        )
        setProducts(data.products ?? [])
        setSummary(
          data.summary ?? {
            totalProducts: (data.products ?? []).length,
            visibleProducts: (data.products ?? []).filter((item) => item.isVisible).length,
            hiddenProducts: (data.products ?? []).filter((item) => !item.isVisible).length,
            totalStock: (data.products ?? []).reduce((sum, item) => sum + Number(item.stock || 0), 0),
          },
        )
      } catch (err) {
        if (err?.code !== 'ERR_CANCELED') {
          setError(getApiErrorMessage(err, 'Không thể tải danh sách sản phẩm đang bán.'))
          setProducts([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadMine()
    return () => controller.abort()
  }, [visibility, search, reloadTick])

  const updateQuery = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams)
      for (const [key, value] of Object.entries(updates)) {
        if (!value || (key === 'visibility' && value === 'all')) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      }
      setSearchParams(next)
    },
    [searchParams, setSearchParams],
  )

  function openCreateModal() {
    setEditingProduct(null)
    setModalServerError('')
    setModalSessionId((id) => id + 1)
    setModalOpen(true)
  }

  function openEditModal(product) {
    setEditingProduct(product)
    setModalServerError('')
    setModalSessionId((id) => id + 1)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingProduct(null)
    setModalServerError('')
  }

  async function handleSaveProduct(payload) {
    setSavingProduct(true)
    setModalServerError('')
    setFeedback(null)

    try {
      if (editingProduct) {
        const res = await updateProduct(editingProduct.id, payload)
        setFeedback({ type: 'success', message: res.message || 'Cập nhật sản phẩm thành công.' })
      } else {
        const res = await createProduct(payload)
        setFeedback({ type: 'success', message: res.message || 'Đăng bán sản phẩm thành công.' })
      }
      closeModal()
      setReloadTick((tick) => tick + 1)
    } catch (err) {
      setModalServerError(getApiErrorMessage(err, 'Không thể lưu sản phẩm. Vui lòng kiểm tra lại dữ liệu.'))
    } finally {
      setSavingProduct(false)
    }
  }

  async function handleToggleVisibility(product) {
    setTogglingId(product.id)
    setFeedback(null)

    try {
      const nextVisible = !product.isVisible
      const res = await setProductVisibility(product.id, nextVisible)
      setFeedback({
        type: 'success',
        message: res.message || (nextVisible ? 'Đã hiển thị sản phẩm.' : 'Đã ẩn sản phẩm.'),
      })
      setReloadTick((tick) => tick + 1)
    } catch (err) {
      setFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Không thể cập nhật trạng thái hiển thị của sản phẩm.'),
      })
    } finally {
      setTogglingId(null)
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault()
    updateQuery({ search: searchInput.trim() })
  }

  const hasFilters = visibility !== 'all' || Boolean(search.trim())

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#64748b]">
            <Link to="/" className="text-[#64748b] no-underline hover:text-[#1859bd]">
              USMall
            </Link>
            <span aria-hidden="true">/</span>
            <span>Bán hàng</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2547]">Sản phẩm đang bán</h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-xl bg-[#1859bd] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#13489b]"
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-stretch gap-3.5 rounded-2xl border border-[#dbe6f5] bg-white p-5">
          <span className="w-1 shrink-0 rounded-full bg-[#1859bd]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#64748b]">Sản phẩm của tôi</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0f2547]">{summary.totalProducts}</p>
          </div>
        </div>

        <div className="flex items-stretch gap-3.5 rounded-2xl border border-[#dbe6f5] bg-white p-5">
          <span className="w-1 shrink-0 rounded-full bg-[#1859bd]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#64748b]">Đang hiển thị</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0f2547]">{summary.visibleProducts}</p>
          </div>
        </div>

        <div className="flex items-stretch gap-3.5 rounded-2xl border border-[#dbe6f5] bg-white p-5">
          <span className="w-1 shrink-0 rounded-full bg-[#1859bd]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#64748b]">Tổng tồn kho</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0f2547]">{summary.totalStock}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Lọc trạng thái hiển thị">
          {VISIBILITY_FILTER_OPTIONS.map((option) => {
            const isSelected = visibility === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => updateQuery({ visibility: option.value })}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#0f2547] text-white'
                    : 'border border-[#d6e2f2] bg-white text-[#334155] hover:border-[#1859bd] hover:text-[#1859bd]'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Tìm trong sản phẩm của tôi..."
            aria-label="Tìm trong sản phẩm của tôi"
            className="h-9 w-60 rounded-full border border-[#d6e2f2] bg-[#f8fbff] pl-4 pr-9 text-sm text-[#0f2547] outline-none transition-colors placeholder:text-[#64748b] focus:border-[#1859bd] focus:bg-white"
          />
          <button
            type="submit"
            aria-label="Tìm kiếm sản phẩm của tôi"
            className="absolute right-2.5 text-[#64748b] hover:text-[#1859bd]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </form>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadTick((tick) => tick + 1)}
            className="rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700"
          >
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <TableSkeleton />
      ) : !error && products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c9daf1] bg-[#f8fbff] px-6 py-14 text-center">
          <p className="text-base font-bold text-[#0f2547]">
            {hasFilters ? 'Không tìm thấy sản phẩm khớp bộ lọc' : 'Bạn chưa đăng bán sản phẩm nào'}
          </p>
          <p className="mt-1.5 text-sm text-[#64748b]">
            {hasFilters
              ? 'Thử đổi tab trạng thái hiển thị hoặc xóa từ khóa tìm kiếm.'
              : 'Bắt đầu đăng bán sản phẩm đầu tiên để tiếp cận người mua trên USMall.'}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setSearchParams({})
                }}
                className="rounded-xl border border-[#cfdcf0] bg-white px-4 py-2 text-sm font-semibold text-[#0f2547] hover:bg-[#f1f5fb]"
              >
                Xóa bộ lọc
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="rounded-xl bg-[#1859bd] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13489b]"
              >
                Thêm sản phẩm
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#dbe6f5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#eef4fc] text-xs font-bold tracking-wide text-[#475569]">
                  <th className="px-5 py-3.5">Sản phẩm</th>
                  <th className="px-4 py-3.5">Danh mục</th>
                  <th className="px-4 py-3.5">Giá bán</th>
                  <th className="px-4 py-3.5">Tồn kho</th>
                  <th className="px-4 py-3.5">Hiển thị</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2fa]">
                {products.map((product) => {
                  const isToggling = togglingId === product.id
                  return (
                    <tr key={product.id} className="transition-colors hover:bg-[#fafcff]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            name={product.name}
                            categoryName={product.categoryName}
                            size="sm"
                          />
                          <div className="min-w-0">
                            {product.isVisible ? (
                              <Link
                                to={`/products/${product.id}`}
                                className="font-bold text-[#0f2547] no-underline hover:text-[#1859bd]"
                              >
                                {product.name}
                              </Link>
                            ) : (
                              <span className="font-bold text-[#475569]">{product.name}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#334155]">{product.categoryName}</td>
                      <td className="px-4 py-4 font-semibold text-[#0f2547]">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-4 py-4 text-[#334155]">{product.stock}</td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            product.isVisible
                              ? 'bg-[#e8f1ff] text-[#1859bd]'
                              : 'bg-zinc-100 text-zinc-600'
                          }`}
                        >
                          {product.isVisible ? 'Đang hiện' : 'Đã ẩn'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="font-semibold text-[#1859bd] transition-colors hover:text-[#0f3f8a] hover:underline"
                          >
                            Chỉnh sửa
                          </button>
                          <button
                            type="button"
                            disabled={isToggling}
                            onClick={() => handleToggleVisibility(product)}
                            className="font-semibold text-[#475569] transition-colors hover:text-[#0f2547] hover:underline disabled:opacity-50"
                          >
                            {isToggling ? 'Đang xử lý...' : product.isVisible ? 'Ẩn' : 'Hiện'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProductFormModal
        key={`${editingProduct?.id ?? 'create'}-${modalSessionId}`}
        isOpen={modalOpen}
        initialProduct={editingProduct}
        categories={categories}
        isSubmitting={savingProduct}
        serverError={modalServerError}
        onClose={closeModal}
        onSubmit={handleSaveProduct}
      />
    </section>
  )
}
