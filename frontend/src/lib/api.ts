import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

/**
 * Shared HTTP client for the e-commerce API.
 *
 * The bearer token is read from localStorage on every request so that the
 * storefront, the cart and the admin screens all stay authenticated.
 */
export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

export interface ProductQuery {
  search?: string
  category_id?: number | null
  min_price?: number | null
  max_price?: number | null
  page?: number
  limit?: number
}

export const productsAPI = {
  getProducts: (params: ProductQuery = {}) => api.get('/products/', { params }),
  getProduct: (id: number) => api.get(`/products/${id}`),
  getCategories: () => api.get('/products/categories/'),
  getProductReviews: (id: number) => api.get(`/products/${id}/reviews`),
}

export const authAPI = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (userData: Record<string, unknown>) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateMe: (userData: Record<string, unknown>) => api.put('/auth/me', userData),
}

export const cartAPI = {
  getCart: () => api.get('/cart/'),
  addToCart: (productId: number, quantity: number) =>
    api.post('/cart/add', { product_id: productId, quantity }),
  updateCartItem: (itemId: number, quantity: number) =>
    api.put(`/cart/${itemId}`, { quantity }),
  removeFromCart: (itemId: number) => api.delete(`/cart/${itemId}`),
  clearCart: () => api.delete('/cart/'),
}

export const ordersAPI = {
  getOrders: () => api.get('/orders/'),
  createOrder: (orderData: Record<string, unknown>) => api.post('/orders/', orderData),
}

export const adminAPI = {
  getAllProducts: () => api.get('/admin/products'),
  createProduct: (productData: Record<string, unknown>) =>
    api.post('/admin/products', productData),
  updateProduct: (id: number, productData: Record<string, unknown>) =>
    api.put(`/admin/products/${id}`, productData),
  deleteProduct: (id: number) => api.delete(`/admin/products/${id}`),
}

export default api
