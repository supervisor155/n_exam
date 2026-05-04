import axios from 'axios'

// Base URL for all API calls
const BASE_URL = 'http://localhost:3001/api'

// Create axios instance with default settings
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to every request automatically
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle response errors automatically
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ===== let's  authenticate by here =====

// Login user
export const loginUser = async (username, password) => {
  try {
    const response = await apiClient.post('/auth/login', { username, password })
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Login failed' 
    }
  }
}

// Register user
export const registerUser = async (userData) => {
  try {
    const response = await apiClient.post('/auth/register', userData)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Registration failed' 
    }
  }
}

// ===== DASHBOARD FUNCTIONS =====

// Get dashboard statistics
export const getDashboardStats = async () => {
  try {
    const response = await apiClient.get('/reports/dashboard')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch dashboard stats' 
    }
  }
}

// ===== SPARE PARTS FUNCTIONS =====

// Get all spare parts
export const getAllSpareParts = async () => {
  try {
    const response = await apiClient.get('/spare-parts')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch spare parts' 
    }
  }
}

// Create new spare part
export const createSparePart = async (partData) => {
  try {
    const response = await apiClient.post('/spare-parts', partData)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to create spare part' 
    }
  }
}

// Update spare part
export const updateSparePart = async (id, partData) => {
  try {
    const response = await apiClient.put(`/spare-parts/${id}`, partData)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to update spare part' 
    }
  }
}

// Delete spare part
export const deleteSparePart = async (id) => {
  try {
    const response = await apiClient.delete(`/spare-parts/${id}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to delete spare part' 
    }
  }
}

// ===== STOCK IN FUNCTIONS =====

// Get all stock in records
export const getAllStockIn = async () => {
  try {
    const response = await apiClient.get('/stock-in')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch stock in records' 
    }
  }
}

// Create stock in record
export const createStockIn = async (stockData) => {
  try {
    const response = await apiClient.post('/stock-in', stockData)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to create stock in record' 
    }
  }
}

// ===== STOCK OUT FUNCTIONS =====

// Get all stock out records
export const getAllStockOut = async () => {
  try {
    const response = await apiClient.get('/stock-out')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch stock out records' 
    }
  }
}

// Create stock out record
export const createStockOut = async (stockData) => {
  try {
    const response = await apiClient.post('/stock-out', stockData)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to create stock out record' 
    }
  }
}

// ===== REPORTS FUNCTIONS =====

// Get inventory report
export const getInventoryReport = async () => {
  try {
    const response = await apiClient.get('/reports/inventory')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch inventory report' 
    }
  }
}

// Get inventory summary report
export const getInventorySummary = async () => {
  try {
    const response = await apiClient.get('/reports/inventory-summary')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch inventory summary' 
    }
  }
}

// Get stock movement report
export const getStockMovementReport = async () => {
  try {
    const response = await apiClient.get('/reports/stock-movements')
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch stock movement report' 
    }
  }
}

// Get low stock report
export const getLowStockReport = async (threshold = 10) => {
  try {
    const response = await apiClient.get(`/reports/low-stock?threshold=${threshold}`)
    return { success: true, data: response.data }
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || 'Failed to fetch low stock report' 
    }
  }
}