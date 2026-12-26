import { useEffect, useState } from 'react'
import ProductVisual from './ProductVisual.jsx'

function validateFormValues(values) {
  const errors = {}
  const trimmedName = values.name.trim()
  if (!trimmedName) {
    errors.name = 'Vui lòng nhập tên sản phẩm.'
  } else if (trimmedName.length > 200) {
    errors.name = 'Tên sản phẩm tối đa 200 ký tự.'
  }

  const categoryId = Number(values.categoryId)
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    errors.categoryId = 'Vui lòng chọn danh mục sản phẩm.'
  }

  const rawPrice = String(values.price).trim()
  const numericPrice = Number(rawPrice)
  if (rawPrice === '' || !Number.isFinite(numericPrice) || numericPrice < 0) {
    errors.price = 'Giá bán phải là số không âm.'
  } else if (numericPrice > 999999999999.99) {
    errors.price = 'Giá bán vượt quá giới hạn cho phép.'
  } else if (!/^\d+(\.\d{1,2})?$/.test(rawPrice)) {
    errors.price = 'Giá bán tối đa 2 chữ số thập phân.'
  }

  const rawStock = String(values.stock).trim()
  const numericStock = Number(rawStock)
  if (rawStock === '' || !Number.isInteger(numericStock) || numericStock < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm.'
  }

  const trimmedImage = values.imageUrl.trim()
  if (trimmedImage) {
    const isRelative = trimmedImage.startsWith('/') && !trimmedImage.startsWith('//')
    let isHttp = false
    if (!isRelative) {
      try {
        const parsed = new URL(trimmedImage)
        isHttp = parsed.protocol === 'http:' || parsed.protocol === 'https:'
      } catch {
        isHttp = false
      }
    }
    if (!isRelative && !isHttp) {
      errors.imageUrl = 'URL hình ảnh phải bắt đầu bằng http://, https:// hoặc /.'
    } else if (trimmedImage.length > 2048) {
      errors.imageUrl = 'URL hình ảnh tối đa 2048 ký tự.'
    }
  }

  return errors
}

function buildInitialValues(initialProduct, categories) {
  if (initialProduct) {
    return {
      name: initialProduct.name ?? '',
      categoryId: String(initialProduct.categoryId ?? ''),
      price: String(initialProduct.price ?? ''),
      stock: String(initialProduct.stock ?? 0),
      imageUrl: initialProduct.imageUrl ?? '',
      description: initialProduct.description ?? '',
    }
  }

  return {
    name: '',
    categoryId: categories[0] ? String(categories[0].id) : '',
    price: '',
    stock: '1',
    imageUrl: '',
    description: '',
  }
}

export default function ProductFormModal({
  isOpen,
  initialProduct,
  categories,
  isSubmitting,
  serverError,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(() => buildInitialValues(initialProduct, categories))
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen) return null

  const isEditing = Boolean(initialProduct)
  const selectedCategory = categories.find((cat) => String(cat.id) === String(values.categoryId))

  function handleFieldChange(field, nextValue) {
    setValues((prev) => ({ ...prev, [field]: nextValue }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault()
    const validationErrors = validateFormValues(values)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    onSubmit({
      name: values.name.trim(),
      categoryId: Number(values.categoryId),
      price: Number(values.price),
      stock: Number(values.stock),
      imageUrl: values.imageUrl.trim(),
      description: values.description.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2547]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={() => {
        if (!isSubmitting) onClose()
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dbe6f5] bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e8eff9] pb-4">
          <div>
            <h2 id="product-modal-title" className="text-xl font-bold text-[#0f2547]">
              {isEditing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">
              {isEditing
                ? 'Cập nhật thông tin sản phẩm đang bán của bạn.'
                : 'Điền thông tin để đăng bán sản phẩm lên USMall.'}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-lg p-1.5 text-[#64748b] transition-colors hover:bg-[#f1f5fb] hover:text-[#0f2547] disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleFormSubmit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="product-name" className="block text-sm font-semibold text-[#0f2547]">
                Tên sản phẩm <span className="text-red-500">*</span>
              </label>
              <input
                id="product-name"
                type="text"
                value={values.name}
                onChange={(event) => handleFieldChange('name', event.target.value)}
                placeholder="Ví dụ: Bình giữ nhiệt 500 ml"
                maxLength={200}
                className="mt-1.5 w-full rounded-xl border border-[#cfdcf0] px-3.5 py-2.5 text-sm text-[#0f2547] outline-none transition-colors focus:border-[#1859bd] focus:ring-2 focus:ring-[#1859bd]/15"
              />
              {fieldErrors.name && <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.name}</p>}
            </div>

            <div>
              <label htmlFor="product-category" className="block text-sm font-semibold text-[#0f2547]">
                Danh mục <span className="text-red-500">*</span>
              </label>
              <select
                id="product-category"
                value={values.categoryId}
                onChange={(event) => handleFieldChange('categoryId', event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#cfdcf0] bg-white px-3.5 py-2.5 text-sm text-[#0f2547] outline-none transition-colors focus:border-[#1859bd] focus:ring-2 focus:ring-[#1859bd]/15"
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.categoryId}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="product-price" className="block text-sm font-semibold text-[#0f2547]">
                  Giá bán (đ) <span className="text-red-500">*</span>
                </label>
                <input
                  id="product-price"
                  type="number"
                  min="0"
                  step="1000"
                  value={values.price}
                  onChange={(event) => handleFieldChange('price', event.target.value)}
                  placeholder="169000"
                  className="mt-1.5 w-full rounded-xl border border-[#cfdcf0] px-3.5 py-2.5 text-sm text-[#0f2547] outline-none transition-colors focus:border-[#1859bd] focus:ring-2 focus:ring-[#1859bd]/15"
                />
                {fieldErrors.price && <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.price}</p>}
              </div>

              <div>
                <label htmlFor="product-stock" className="block text-sm font-semibold text-[#0f2547]">
                  Tồn kho <span className="text-red-500">*</span>
                </label>
                <input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={values.stock}
                  onChange={(event) => handleFieldChange('stock', event.target.value)}
                  placeholder="10"
                  className="mt-1.5 w-full rounded-xl border border-[#cfdcf0] px-3.5 py-2.5 text-sm text-[#0f2547] outline-none transition-colors focus:border-[#1859bd] focus:ring-2 focus:ring-[#1859bd]/15"
                />
                {fieldErrors.stock && <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.stock}</p>}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="product-image-url" className="block text-sm font-semibold text-[#0f2547]">
                Đường dẫn hình ảnh <span className="font-normal text-[#64748b]">(tùy chọn)</span>
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <ProductVisual
                  imageUrl={values.imageUrl}
                  name={values.name}
                  categoryName={selectedCategory?.name}
                  size="sm"
                />
                <input
                  id="product-image-url"
                  type="url"
                  value={values.imageUrl}
                  onChange={(event) => handleFieldChange('imageUrl', event.target.value)}
                  placeholder="https://example.com/anh-san-pham.jpg"
                  className="w-full rounded-xl border border-[#cfdcf0] px-3.5 py-2.5 text-sm text-[#0f2547] outline-none transition-colors focus:border-[#1859bd] focus:ring-2 focus:ring-[#1859bd]/15"
                />
              </div>
              {fieldErrors.imageUrl && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.imageUrl}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="product-description" className="block text-sm font-semibold text-[#0f2547]">
                Mô tả sản phẩm
              </label>
              <textarea
                id="product-description"
                rows={4}
                value={values.description}
                onChange={(event) => handleFieldChange('description', event.target.value)}
                placeholder="Mô tả chất liệu, kích thước, tình trạng hoặc hướng dẫn sử dụng..."
                className="mt-1.5 w-full resize-y rounded-xl border border-[#cfdcf0] px-3.5 py-2.5 text-sm text-[#0f2547] outline-none transition-colors focus:border-[#1859bd] focus:ring-2 focus:ring-[#1859bd]/15"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e8eff9] pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-[#cfdcf0] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] transition-colors hover:bg-[#f4f8ff] disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting || categories.length === 0}
              className="rounded-xl bg-[#1859bd] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#13489b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : 'Đăng bán sản phẩm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
