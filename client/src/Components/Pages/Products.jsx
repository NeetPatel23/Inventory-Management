import { useState, useEffect } from "react";
import { FiPlus, FiX, FiEdit, FiTrash2, FiPackage, FiInfo } from "react-icons/fi";
import {
  fetchMaterials,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchProducts,
} from "../../api";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Product = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    materials: [],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const getAvailableMaterials = (currentIndex) => {
    return materials.filter(
      (material) =>
        !formData.materials.some(
          (m, idx) => idx !== currentIndex && m.materialId === material._id
        )
    );
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [materialsRes, productsRes] = await Promise.all([
          fetchMaterials(),
          fetchProducts(),
        ]);
        setMaterials(materialsRes.data);
        setProducts(productsRes.data);
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const calculateTotalCost = (product) => {
    return product.materials.reduce((total, mat) => {
      const material = materials.find(m => m._id === mat.materialId._id);
      return total + (mat.quantity * (material?.price || 0));
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        name: formData.name,
        materials: formData.materials.map(m => ({
          materialId: m.materialId,
          quantity: Number(m.quantity)
        }))
      };
  
      if (editingId) {
        await deleteProduct(editingId);
        const { data: newProduct } = await createProduct(productData);
        setProducts(prev => prev.map(p => p._id === editingId ? newProduct : p));
        toast.success('Product updated successfully!');
      } else {
        const { data } = await createProduct(productData);
        setProducts(prev => [...prev, data]);
        toast.success('Product Created successfully!');
      }
      resetForm();
    } catch (err) {
      console.error('Submission error:', err);
      setErrors({ general: err.response?.data?.message || 'Operation failed' });
    }
  };

  const handleAddMaterial = () => {
    setFormData((prev) => ({
      ...prev,
      materials: [...prev.materials, { materialId: "", quantity: "" }],
    }));
  };

  const handleMaterialChange = (index, field, value) => {
    const newMaterials = [...formData.materials];
    newMaterials[index][field] = value;
    setFormData((prev) => ({ ...prev, materials: newMaterials }));
  };

  const removeMaterial = (index) => {
    setFormData((prev) => ({
      ...prev,
      materials: prev.materials.filter((_, i) => i !== index),
    }));
  };

  const handleEdit = async (product) => {
    try {
      const materials = product.materials.map(m => ({
        materialId: m.materialId._id,
        quantity: m.quantity.toString()
      }));
      setFormData({
        name: product.name,
        materials
      });
      setEditingId(product._id);
      setShowForm(true);
    } catch (err) {
      console.error('Edit initialization failed:', err);
    }
  };

  const handleDelete = async (productId) => {
    try {
      if (!window.confirm('Delete this product permanently?')) return;
      await deleteProduct(productId);
      setProducts(prev => prev.filter(p => p._id !== productId));
      toast.success('Product deleted successfully!');
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete product. Check console for details.');
    }
  };

  const resetForm = () => {
    setFormData({ name: "", materials: [] });
    setEditingId(null);
    setShowForm(false);
    setErrors({});
  };

  const ProductDetailsModal = ({ product, onClose }) => {
    if (!product) return null;

    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-20">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b">
            <h2 className="text-2xl font-semibold">{product.name} Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl cursor-pointer"
            >
              <FiX />
            </button>
          </div>

          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left pb-3">Material</th>
                    <th className="text-left pb-3">Quantity</th>
                    <th className="text-left pb-3">Unit Cost</th>
                    <th className="text-left pb-3">Total Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {product.materials.map((mat, index) => {
                    const material = materials.find(m => m._id === mat.materialId._id);
                    return (
                      <tr key={index} className="border-b">
                        <td className="py-3">{material?.name || 'N/A'}</td>
                        <td className="py-3">{mat.quantity} {material?.unit}</td>
                        <td className="py-3">₹{material?.price?.toFixed(2) || '0.00'}</td>
                        <td className="py-3">₹{(mat.quantity * (material?.price || 0)).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="text-xl font-semibold pt-4 border-t">
              Total Manufacturing Cost: ₹{calculateTotalCost(product).toFixed(2)}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t">
            <button
              onClick={onClose}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) return <div className="text-center p-8">Loading...</div>;

  return (
    <div className="p-6">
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Product Management</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 cursor-pointer"
        >
          <FiPlus /> Add Product
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-20">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6">
            <div className="flex justify-between items-center mb-6 pb-4 border-b">
              <h2 className="text-2xl font-semibold">
                {editingId ? "Edit Product" : "Create Product"}
              </h2>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700 text-2xl cursor-pointer"
              >
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Product Name
                  </label>
                  <input
                    type="text"
                    className={`w-full p-2 border rounded-lg ${
                      errors.name
                        ? "border-red-500"
                        : "focus:ring-2 focus:ring-blue-500"
                    }`}
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Required Materials</h3>
                    <button
                      type="button"
                      onClick={handleAddMaterial}
                      className="text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                    >
                      <FiPlus /> Add Material
                    </button>
                  </div>

                  {formData.materials.map((material, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div className="flex-1">
                        <select
                          className={`w-full p-2 border rounded-lg cursor-pointer ${
                            errors[`material-${index}`]
                              ? "border-red-500"
                              : "focus:ring-2 focus:ring-blue-500"
                          }`}
                          value={material.materialId}
                          onChange={(e) =>
                            handleMaterialChange(
                              index,
                              "materialId",
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select Material</option>
                          {getAvailableMaterials(index).map((mat) => (
                            <option key={mat._id} value={mat._id}>
                              {mat.name} (Stock: {mat.quantity} {mat.unit})
                            </option>
                          ))}
                        </select>
                        {errors[`material-${index}`] && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors[`material-${index}`]}
                          </p>
                        )}
                      </div>

                      <div className="flex-1">
                        <input
                          type="number"
                          className={`w-full p-2 border rounded-lg ${
                            errors[`quantity-${index}`]
                              ? "border-red-500"
                              : "focus:ring-2 focus:ring-blue-500"
                          }`}
                          placeholder="Quantity"
                          value={material.quantity}
                          onChange={(e) =>
                            handleMaterialChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                          min="1"
                        />
                        {errors[`quantity-${index}`] && (
                          <p className="text-red-500 text-sm mt-1">
                            {errors[`quantity-${index}`]}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeMaterial(index)}
                        className="text-red-500 hover:text-red-700 p-2 cursor-pointer"
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium cursor-pointer"
                >
                  {editingId ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Products List</h3>
        </div>

        <div className="overflow-auto max-h-[60vh]">
          {products.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <FiPackage className="w-12 h-12 mx-auto mb-4" />
              No products found
            </div>
          ) : (
            <div className="divide-y">
              {products.map((product) => (
                <div key={product._id} className="p-4 hover:bg-gray-50 group relative">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-3">
                      <h4 className="text-lg font-medium">{product.name}</h4>
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="text-gray-400 hover:text-blue-600 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                        title="View details"
                      >
                        <FiInfo className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-1 text-blue-600 hover:bg-blue-100 rounded cursor-pointer"
                      >
                        <FiEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="p-1 text-red-600 hover:bg-red-100 rounded cursor-pointer"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Product;

