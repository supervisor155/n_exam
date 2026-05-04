import { useState, useEffect } from 'react'
import { getAllStockOut, getAllSpareParts, getAllStockIn, createStockOut } from '../services/api'

function StockOut() {
  const [stockOutRecords, setStockOutRecords] = useState([])
  const [spareParts, setSpareParts] = useState([])
  const [stockInRecords, setStockInRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    spare_part_id: '',
    stock_in_id: '',
    stock_out_quantity: '',
    stock_out_unit_price: ''
  })

  // Load data when component starts
  useEffect(() => {
    fetchStockOut()
    fetchSpareParts()
    fetchStockIn()
  }, [])

  const fetchStockOut = async () => {
    setLoading(true)
    
    // Use simple API function
    const result = await getAllStockOut()
    
    if (result.success) {
      setStockOutRecords(result.data)
    } else {
      console.error('Error fetching stock out records:', result.message)
    }
    
    setLoading(false)
  }

  const fetchSpareParts = async () => {
    // Use simple API function
    const result = await getAllSpareParts()
    
    if (result.success) {
      setSpareParts(result.data)
    } else {
      console.error('Error fetching spare parts:', result.message)
    }
  }

  const fetchStockIn = async () => {
    // Use simple API function
    const result = await getAllStockIn()
    
    if (result.success) {
      setStockInRecords(result.data)
    } else {
      console.error('Error fetching stock in records:', result.message)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const stockData = {
      spare_part_id: parseInt(formData.spare_part_id),
      stock_in_id: parseInt(formData.stock_in_id),
      stock_out_quantity: parseInt(formData.stock_out_quantity),
      stock_out_unit_price: parseFloat(formData.stock_out_unit_price)
    }
    
    const result = await createStockOut(stockData)
    
    if (result.success) {
      fetchStockOut() // Reload the list
      resetForm()
      alert('Stock out record added!')
    } else {
      alert(result.message)
    }
  }

  const resetForm = () => {
    setFormData({ 
      spare_part_id: '', 
      stock_in_id: '', 
      stock_out_quantity: '', 
      stock_out_unit_price: '' 
    })
    setShowForm(false)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Stock Out</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
        >
          Add Stock Out
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
          <h3 className="text-lg font-medium mb-4">Add Stock Out Record</h3>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Part</label>
              <select
                name="spare_part_id"
                value={formData.spare_part_id}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Choose a spare part...</option>
                {spareParts.map((part) => (
                  <option key={part.id} value={part.id}>
                    {part.name} - {part.category} (Available: {part.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock In Record</label>
              <select
                name="stock_in_id"
                value={formData.stock_in_id}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Choose a stock in record...</option>
                {stockInRecords.map((record) => (
                  <option key={record.id} value={record.id}>
                    {record.spare_part_name} - {new Date(record.stock_in_date).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Out</label>
              <input
                type="number"
                name="stock_out_quantity"
                value={formData.stock_out_quantity}
                onChange={handleInputChange}
                required
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price</label>
              <input
                type="number"
                name="stock_out_unit_price"
                value={formData.stock_out_unit_price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            
            <div className="md:col-span-2 flex space-x-3">
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Add Stock Out
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-md text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stock Out Records List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Part Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity Out</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stockOutRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No stock out records found. Add your first stock out record!
                  </td>
                </tr>
              ) : (
                stockOutRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(record.stock_out_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {record.spare_part_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.stock_out_quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${record.stock_out_unit_price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${record.total_price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.username}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default StockOut