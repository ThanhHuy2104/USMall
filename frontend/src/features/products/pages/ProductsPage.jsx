import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import {
  PRODUCT_SORT_OPTIONS,
  getApiErrorMessage,
  getCategories,
  getProducts,
} from '../services/product.service.js'

const PAGE_LIMIT = 20

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5" aria-busy="true">
      {Array.from({ length: 10 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-[#e2ebf7] bg-white p-3"
        >
          <div className="aspect-[4/3] w-full rounded-xl bg-[#edf3fb]" />
          <div className="mt-3 h-3 w-16 rounded bg-[#e8eff9]" />
          <div className="mt-2 h-4 w-4/5 rounded bg-[#e2ebf7]" />
          <div className="mt-3 h-4 w-24 rounded bg-[#dbe7f8]" />
        </div>
      ))}
    </div>
  )
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get('search') ?? ''
  const categoryId = searchParams.get('categoryId') ?? ''
  const sort = searchParams.get('sort') ?? 'newest'
  const rawPage = Number(searchParams.get('page') ?? '1')
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const [searchInput, setSearchInput] = useState(search)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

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

    async function loadProducts() {
      setLoading(true)
      setError('')

      try {
        const data = await getProducts(
          {
            search: search.trim() || undefined,
            categoryId: categoryId || undefined,
            sort,
            page,
            limit: PAGE_LIMIT,
          },
          { signal: controller.signal },
        )
        setProducts(data.products ?? [])
        setPagination(
          data.pagination ?? {
            page,
            limit: PAGE_LIMIT,
            total: (data.products ?? []).length,
            totalPages: 1,
          },
        )
      } catch (err) {
        if (err?.code !== 'ERR_CANCELED') {
          setError(getApiErrorMessage(err, 'Không thể tải danh sách sản phẩm.'))
          setProducts([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [search, categoryId, sort, page, reloadTick])

  const updateQuery = useCallback(
    (updates, { resetPage = true } = {}) => {
      const next = new URLSearchParams(searchParams)
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === null || value === '' || (key === 'sort' && value === 'newest')) {
          next.delete(key)
        } else {
          next.set(key, String(value))
        }
      }
      if (resetPage) {
        next.delete('page')
      }
      setSearchParams(next)
    },
    [searchParams, setSearchParams],
  )

  function handleSearchSubmit(event) {
    event.preventDefault()
    updateQuery({ search: searchInput.trim() })
  }

  function handleClearFilters() {
    setSearchInput('')
    setSearchParams({})
  }

  const activeCategory = categories.find((cat) => String(cat.id) === String(categoryId))
  const hasActiveFilters = Boolean(search.trim() || categoryId || sort !== 'newest')

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2547]">
            {activeCategory ? activeCategory.name : 'Danh mục sản phẩm'}
          </h1>
          <p className="mt-1.5 text-sm text-[#64748b]">
            {loading ? 'Đang tải sản phẩm...' : `${pagination.total} sản phẩm`}
            {search.trim() ? ` khớp với từ khóa “${search.trim()}”` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center" role="search">
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Tìm theo tên sản phẩm..."
              aria-label="Tìm theo tên sản phẩm"
              className="h-10 w-56 rounded-full border border-[#d6e2f2] bg-[#f8fbff] pl-4 pr-9 text-sm text-[#0f2547] outline-none transition-colors placeholder:text-[#64748b] focus:border-[#1859bd] focus:bg-white sm:w-64"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="absolute right-2.5 rounded-full p-1 text-[#64748b] transition-colors hover:text-[#1859bd]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          </form>

          <label className="inline-flex items-center gap-2 text-sm text-[#475569]">
            <span className="sr-only">Sắp xếp sản phẩm</span>
            <select
              value={sort}
              onChange={(event) => updateQuery({ sort: event.target.value })}
              aria-label="Sắp xếp sản phẩm"
              className="h-10 rounded-full border border-[#d6e2f2] bg-white px-3.5 text-sm font-medium text-[#0f2547] outline-none transition-colors focus:border-[#1859bd]"
            >
              {PRODUCT_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Lọc theo danh mục">
        <button
          type="button"
          onClick={() => updateQuery({ categoryId: '' })}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
            !categoryId
              ? 'bg-[#0f2547] text-white'
              : 'border border-[#d6e2f2] bg-white text-[#334155] hover:border-[#1859bd] hover:text-[#1859bd]'
          }`}
        >
          Tất cả
        </button>

        {categories.map((category) => {
          const isSelected = String(category.id) === String(categoryId)
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => updateQuery({ categoryId: category.id })}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                isSelected
                  ? 'bg-[#0f2547] text-white'
                  : 'border border-[#d6e2f2] bg-white text-[#334155] hover:border-[#1859bd] hover:text-[#1859bd]'
              }`}
            >
              {category.name}
            </button>
          )
        })}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="ml-auto text-sm font-semibold text-[#1859bd] hover:underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadTick((tick) => tick + 1)}
            className="rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white transition-colors hover:bg-red-700"
          >
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <ProductGridSkeleton />
      ) : !error && products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c9daf1] bg-[#f8fbff] px-6 py-14 text-center">
          <p className="text-base font-bold text-[#0f2547]">Không tìm thấy sản phẩm phù hợp</p>
          <p className="mt-1.5 text-sm text-[#64748b]">
            {hasActiveFilters
              ? 'Thử thay đổi từ khóa tìm kiếm, danh mục hoặc xóa bộ lọc hiện tại.'
              : 'Hiện chưa có sản phẩm nào được đăng bán công khai.'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-xl bg-[#1859bd] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#13489b]"
            >
              Xem tất cả sản phẩm
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              className="flex items-center justify-center gap-2 pt-2"
              aria-label="Phân trang sản phẩm"
            >
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateQuery({ page: pagination.page - 1 }, { resetPage: false })}
                className="rounded-lg border border-[#d6e2f2] bg-white px-3.5 py-2 text-sm font-medium text-[#0f2547] transition-colors hover:border-[#1859bd] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Trang trước
              </button>

              <span className="px-3 text-sm font-medium text-[#475569]">
                Trang {pagination.page} / {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateQuery({ page: pagination.page + 1 }, { resetPage: false })}
                className="rounded-lg border border-[#d6e2f2] bg-white px-3.5 py-2 text-sm font-medium text-[#0f2547] transition-colors hover:border-[#1859bd] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Trang sau
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
