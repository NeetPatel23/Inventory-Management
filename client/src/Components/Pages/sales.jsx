import React, { useEffect, useState } from 'react';
import { fetchSales, updateSale, deleteSale } from '../../api';
import { FiEdit, FiTrash2, FiPlus, FiX } from "react-icons/fi";
import { formatDate } from '../../utils/helpers';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editSale, setEditSale] = useState(null);
  const [deleteSaleId, setDeleteSaleId] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    quantity: '',
    sellingDate: ''
  });

  // Fetch sales data
  useEffect(() => {
    const loadSales = async () => {
      try {
        const response = await fetchSales();
        setSales(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load sales');
        toast.error('Failed to load sales');
        setLoading(false);
      }
    };
    loadSales();
  }, [refreshTrigger]); // Add refreshTrigger as dependency

  // Handle edit click
  const handleEditClick = (sale) => {
    setEditSale(sale);
    setFormData({
      customerName: sale.customerName,
      quantity: sale.quantity.toString(),
      sellingDate: formatDate(sale.sellingDate, 'input')
    });
  };

  // Handle form input change
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const { data: updatedSale } = await updateSale(editSale._id, {
        ...formData,
        quantity: parseInt(formData.quantity)
      });

      setSales(sales.map(sale =>
        sale._id === updatedSale._id ? {
          ...updatedSale,
          // Ensure nested product data exists
          product: updatedSale.product || sale.product
        } : sale
      ));

      setEditSale(null);
      setError('');
      toast.success('Sale updated successfully!');
    } catch (err) {
      setError('Failed to update sale');
      toast.error('Failed to update sale');
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteSale(deleteSaleId);
      setRefreshTrigger(prev => !prev);
      setSales(sales.filter(sale => sale._id !== deleteSaleId));
      setDeleteSaleId(null);
      setError('');
      toast.success('Sale deleted successfully!');
    } catch (err) {
      setError('Failed to delete sale');
      toast.error('Failed to delete sale');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading sales...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6 overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />

        <h1 className="text-2xl font-bold mb-6">Sales Management</h1>

        {/* Sales Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sales.map((sale) => (
                  <tr key={sale._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatDate(sale.sellingDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {sale.product?.name || 'Product Deleted'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{sale.customerName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{sale.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap">₹{sale.totalPrice}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-green-600">₹{sale.profit}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleEditClick(sale)}
                        className="text-indigo-600 hover:text-indigo-900 mr-4 cursor-pointer"
                      >
                        <FiEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setDeleteSaleId(sale._id)}
                        className="text-red-600 hover:text-red-900 cursor-pointer"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit Modal */}
        {editSale && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Edit Sale</h2>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Customer Name</label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                      required
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <input
                      type="date"
                      name="sellingDate"
                      value={formData.sellingDate}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                      required
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditSale(null)}
                    className="px-4 py-2 border rounded-md cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                    disabled={isUpdating}
                  >
                    {isUpdating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteSaleId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
              <p className="mb-6">Are you sure you want to delete this sale record? This action cannot be undone.</p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeleteSaleId(null)}
                  className="px-4 py-2 border rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sales;