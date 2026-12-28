import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import ProductVisual from '../components/ProductVisual.jsx'
import ProductCard from '../components/ProductCard.jsx'
import {
  PRODUCT_SORT_OPTIONS,
  createCategory,
  deleteCategory,
  getApiErrorMessage,
  getCategories,
  getProducts,
  updateCategory,
} from '../services/product.service.js'

function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6" aria-busy="true">
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className={`animate-pulse rounded-2xl border border-[#e2ebf7] bg-white p-3.5 ${
            index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
          }`}
        >
          <div className="h-44 w-full rounded-xl bg-[#edf3fb]" />
          <div className="mt-4 flex items-center justify-between">
            <div className="h-5 w-28 rounded bg-[#dfe9f8]" />
            <div className="h-4 w-20 rounded bg-[#e8eff9]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function CategoriesPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedCategoryId = searchParams.get('categoryId') ?? ''
  const selectedSort = searchParams.get('sort') ?? 'newest'

  const [categories, setCategories] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [categoryError, setCategoryError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [productsError, setProductsError] = useState('')

  const [adminFormOpen, setAdminFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryNameInput, setCategoryNameInput] = useState('')
  const [savingCategory, setSavingCategory] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [adminFeedback, setAdminFeedback] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCategories() {
      setLoadingCategories(true)
      setCategoryError('')
      try {
        const list = await getCategories({ signal: controller.signal })
        setCategories(list)
      } catch (err) {
        if (err?.code !== 'ERR_CANCELED') {
          setCategoryError(getApiErrorMessage(err, 'Không thể tải danh sách danh mục.'))
          setCategories([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingCategories(false)
        }
      }
    }

    loadCategories()
    return () => controller.abort()
  }, [reloadTick])

  useEffect(() => {
    if (!selectedCategoryId) {
      setProducts([])
      setProductsError('')
      return undefined
    }

    const controller = new AbortController()

    async function loadCategoryProducts() {
      setLoadingProducts(true)
      setProductsError('')
      try {
        const data = await getProducts(
          { categoryId: selectedCategoryId, sort: selectedSort, limit: 20 },
          { signal: controller.signal },
        )
        setProducts(data.products ?? [])
      } catch (err) {
        if (err?.code !== 'ERR_CANCELED') {
          setProductsError(getApiErrorMessage(err, 'Không thể tải sản phẩm của danh mục này.'))
          setProducts([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProducts(false)
        }
      }
    }

    loadCategoryProducts()
    return () => controller.abort()
  }, [selectedCategoryId, selectedSort])

  const selectedCategory = categories.find((cat) => String(cat.id) === String(selectedCategoryId))

  function handleSelectCategory(id) {
    const next = new URLSearchParams(searchParams)
    if (String(id) === String(selectedCategoryId)) {
      next.delete('categoryId')
      next.delete('sort')
    } else {
      next.set('categoryId', String(id))
    }
    setSearchParams(next)
  }

  function handleSortChange(nextSort) {
    const next = new URLSearchParams(searchParams)
    if (nextSort === 'newest') {
      next.delete('sort')
    } else {
      next.set('sort', nextSort)
    }
    setSearchParams(next)
  }

  function openCreateCategoryForm() {
    setEditingCategory(null)
    setCategoryNameInput('')
    setAdminFeedback(null)
    setAdminFormOpen(true)
  }

  function openEditCategoryForm(category) {
    setEditingCategory(category)
    setCategoryNameInput(category.name)
    setAdminFeedback(null)
    setAdminFormOpen(true)
  }

  async function handleSaveCategory(event) {
    event.preventDefault()
    const trimmed = categoryNameInput.trim()
    if (!trimmed) {
      setAdminFeedback({ type: 'error', message: 'Vui lòng nhập tên danh mục.' })
      return
    }

    setSavingCategory(true)
    setAdminFeedback(null)

    try {
      if (editingCategory) {
        const res = await updateCategory(editingCategory.id, { name: trimmed })
        setAdminFeedback({ type: 'success', message: res.message || 'Cập nhật danh mục thành công.' })
      } else {
        const res = await createCategory({ name: trimmed })
        setAdminFeedback({ type: 'success', message: res.message || 'Tạo danh mục thành công.' })
      }
      setAdminFormOpen(false)
      setEditingCategory(null)
      setCategoryNameInput('')
      setReloadTick((tick) => tick + 1)
    } catch (err) {
      setAdminFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Không thể lưu danh mục.'),
      })
    } finally {
      setSavingCategory(false)
    }
  }

  async function handleDeleteCategory(category) {
    setDeletingId(category.id)
    setAdminFeedback(null)
    try {
      const res = await deleteCategory(category.id)
      setAdminFeedback({ type: 'success', message: res.message || 'Xóa danh mục thành công.' })
      if (String(category.id) === String(selectedCategoryId)) {
        setSearchParams({})
      }
      setReloadTick((tick) => tick + 1)
    } catch (err) {
      setAdminFeedback({
        type: 'error',
        message: getApiErrorMessage(err, 'Không thể xóa danh mục.'),
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#64748b]">
            <Link to="/" className="text-[#64748b] no-underline hover:text-[#1859bd]">
              USMall
            </Link>
            <span aria-hidden="true">/</span>
            <span>Mua sắm</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2547]">Danh mục sản phẩm</h1>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateCategoryForm}
            className="rounded-xl bg-[#1859bd] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#13489b]"
          >
            Thêm danh mục
          </button>
        )}
      </div>

      {adminFeedback && (
        <div
          role={adminFeedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            adminFeedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {adminFeedback.message}
        </div>
      )}

      {isAdmin && adminFormOpen && (
        <form
          onSubmit={handleSaveCategory}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#cfe0f8] bg-[#f8fbff] p-4"
        >
          <div className="min-w-[14rem] flex-1">
            <label htmlFor="admin-category-name" className="block text-sm font-semibold text-[#0f2547]">
              {editingCategory ? `Đổi tên danh mục “${editingCategory.name}”` : 'Tên danh mục mới'}
            </label>
            <input
              id="admin-category-name"
              type="text"
              maxLength={120}
              value={categoryNameInput}
              onChange={(event) => setCategoryNameInput(event.target.value)}
              placeholder="Ví dụ: Thiết bị âm thanh"
              className="mt-1.5 w-full rounded-xl border border-[#cfdcf0] bg-white px-3.5 py-2 text-sm text-[#0f2547] outline-none focus:border-[#1859bd]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={savingCategory}
              onClick={() => {
                setAdminFormOpen(false)
                setEditingCategory(null)
              }}
              className="rounded-xl border border-[#cfdcf0] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-[#f1f5fb]"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={savingCategory}
              className="rounded-xl bg-[#1859bd] px-4 py-2 text-sm font-semibold text-white hover:bg-[#13489b] disabled:opacity-60"
            >
              {savingCategory ? 'Đang lưu...' : editingCategory ? 'Cập nhật' : 'Tạo danh mục'}
            </button>
          </div>
        </form>
      )}

      {categoryError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
        >
          <span>{categoryError}</span>
          <button
            type="button"
            onClick={() => setReloadTick((tick) => tick + 1)}
            className="rounded-lg bg-red-600 px-3.5 py-1.5 font-semibold text-white hover:bg-red-700"
          >
            Thử lại
          </button>
        </div>
      )}

      {loadingCategories ? (
        <CategoriesSkeleton />
      ) : !categoryError && categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c9daf1] bg-[#f8fbff] px-6 py-14 text-center">
          <p className="text-base font-bold text-[#0f2547]">Chưa có danh mục nào</p>
          <p className="mt-1.5 text-sm text-[#64748b]">Danh mục sản phẩm sẽ hiển thị tại đây.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {categories.map((category, index) => {
            const isSelected = String(category.id) === String(selectedCategoryId)
            const spanClass =
              categories.length === 5
                ? index < 2
                  ? 'lg:col-span-3'
                  : 'lg:col-span-2'
                : 'lg:col-span-2'

            return (
              <div
                key={category.id}
                className={`group flex flex-col rounded-2xl border bg-white p-3.5 transition-all duration-150 ${spanClass} ${
                  isSelected
                    ? 'border-[#1859bd] ring-2 ring-[#1859bd]/15'
                    : 'border-[#dbe6f5] hover:-translate-y-0.5 hover:border-[#9ec0ef] hover:shadow-[0_10px_24px_rgb(16_42_79_/_8%)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectCategory(category.id)}
                  className="w-full text-left"
                >
                  <ProductVisual
                    categoryName={category.name}
                    name={category.name}
                    size="wide"
                  />
                  <div className="mt-3.5 flex items-center justify-between gap-2 px-1">
                    <span className="text-lg font-extrabold text-[#0f2547] group-hover:text-[#1859bd]">
                      {category.name}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5b6b82]">
                      <span>{category.productCount} sản phẩm</span>
                      <span className="text-[#1859bd] transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                        →
                      </span>
                    </span>
                  </div>
                </button>

                {isAdmin && (
                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-[#eef3fb] pt-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => openEditCategoryForm(category)}
                      className="rounded-lg px-2.5 py-1 font-semibold text-[#1859bd] hover:bg-[#eff6ff]"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === category.id}
                      onClick={() => handleDeleteCategory(category)}
                      className="rounded-lg px-2.5 py-1 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === category.id ? 'Đang xóa...' : 'Xóa'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {selectedCategoryId && (
        <div className="space-y-4 border-t border-[#e4edf9] pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#0f2547]">
                {selectedCategory ? `Sản phẩm thuộc “${selectedCategory.name}”` : 'Sản phẩm theo danh mục'}
              </h2>
              <p className="mt-0.5 text-sm text-[#64748b]">
                {loadingProducts ? 'Đang tải sản phẩm...' : `${products.length} sản phẩm đang hiển thị`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedSort}
                onChange={(event) => handleSortChange(event.target.value)}
                aria-label="Sắp xếp sản phẩm trong danh mục"
                className="h-9 rounded-full border border-[#d6e2f2] bg-white px-3.5 text-sm font-medium text-[#0f2547] outline-none focus:border-[#1859bd]"
              >
                {PRODUCT_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <Link
                to={`/products?categoryId=${selectedCategoryId}`}
                className="text-sm font-semibold text-[#1859bd] no-underline hover:underline"
              >
                Mở trang Sản phẩm →
              </Link>
            </div>
          </div>

          {productsError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {productsError}
            </div>
          )}

          {loadingProducts ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4" aria-busy="true">
              {Array.from({ length: 4 }, (_, idx) => (
                <div key={idx} className="animate-pulse rounded-2xl border border-[#e2ebf7] bg-white p-3">
                  <div className="aspect-[4/3] rounded-xl bg-[#edf3fb]" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-[#dfe9f8]" />
                  <div className="mt-2 h-4 w-24 rounded bg-[#d5e4fb]" />
                </div>
              ))}
            </div>
          ) : !productsError && products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#c9daf1] bg-[#f8fbff] px-6 py-10 text-center text-sm text-[#64748b]">
              Danh mục này hiện chưa có sản phẩm nào đang hiển thị.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
