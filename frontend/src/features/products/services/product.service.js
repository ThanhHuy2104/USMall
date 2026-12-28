import api from '../../../services/api.js'

export const PRODUCT_SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'name_asc', label: 'Tên A – Z' },
  { value: 'name_desc', label: 'Tên Z – A' },
]

export const VISIBILITY_FILTER_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'visible', label: 'Đang hiển thị' },
  { value: 'hidden', label: 'Đã ẩn' },
]

const priceFormatter = new Intl.NumberFormat('vi-VN')

export function formatPrice(price) {
  const numeric = Number(price)
  if (!Number.isFinite(numeric)) return '0 đ'
  return `${priceFormatter.format(numeric)} đ`
}

export function getApiErrorMessage(error, fallbackMessage = 'Đã xảy ra lỗi, vui lòng thử lại.') {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend và thử lại.'
  }
  return error?.message || fallbackMessage
}

function cleanQueryParams(params = {}) {
  const cleaned = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value
    }
  }
  return cleaned
}

export async function getProducts(params = {}, config = {}) {
  const { data } = await api.get('/products', {
    ...config,
    params: cleanQueryParams(params),
  })
  return data
}

export async function getProductById(productId, config = {}) {
  const { data } = await api.get(`/products/${productId}`, config)
  return data.product
}

export async function getMyProducts(params = {}, config = {}) {
  const { data } = await api.get('/products/mine', {
    ...config,
    params: cleanQueryParams(params),
  })
  return data
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload)
  return data
}

export async function updateProduct(productId, payload) {
  const { data } = await api.patch(`/products/${productId}`, payload)
  return data
}

export async function setProductVisibility(productId, isVisible) {
  const { data } = await api.patch(`/products/${productId}/visibility`, { isVisible })
  return data
}

export async function getCategories(config = {}) {
  const { data } = await api.get('/products/categories', config)
  return data.categories ?? []
}

export async function createCategory(payload) {
  const { data } = await api.post('/products/categories', payload)
  return data
}

export async function updateCategory(categoryId, payload) {
  const { data } = await api.patch(`/products/categories/${categoryId}`, payload)
  return data
}

export async function deleteCategory(categoryId) {
  const { data } = await api.delete(`/products/categories/${categoryId}`)
  return data
}

export async function addProductToCart({ productId, quantity }) {
  const { data } = await api.post('/cart/items', {
    productId: Number(productId),
    quantity: Number(quantity),
  })
  return data
}
