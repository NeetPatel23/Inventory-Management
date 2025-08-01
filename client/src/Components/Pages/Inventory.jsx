import { useState, useEffect } from "react";
import { FiEdit, FiTrash2, FiPlus, FiX } from "react-icons/fi";
import {
  fetchProducts,
  deleteProduct,
  fetchMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from "../../api";
;

const Inventory = () => {
  const [materials, setMaterials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [stockFilter, setStockFilter] = useState("all");


  const [formData, setFormData] = useState({
    _id: null,
    name: "",
    price: "",
    materialId: "",
    quantity: "",
    threshold: "",
  });

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        setIsLoading(true);
        const { data } = await fetchMaterials();
        setMaterials(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load materials');
      } finally {
        setIsLoading(false);
      }
    };

    loadMaterials();
  }, []);

  // Add this function for stock addition
  const handleAddStock = async (materialId, currentQuantity) => {
    const addAmount = prompt("Enter quantity to add:");
    if (!addAmount || isNaN(addAmount) || parseInt(addAmount) <= 0) {
      alert("Please enter a valid positive number");
      return;
    }

    try {
      const newQuantity = currentQuantity + parseInt(addAmount);
      const { data } = await updateMaterial(materialId, {
        quantity: newQuantity
      });

      setMaterials(materials.map(m =>
        m._id === materialId ? { ...m, quantity: newQuantity } : m
      ));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add stock");
    }
  };

  // In your Inventory component
  const handleDelete = async (materialId) => {
    try {
      // 1. Confirm deletion
      const confirmDelete = window.confirm(
        "This will delete the material and all associated products. Continue?"
      );
      if (!confirmDelete) return;

      // 2. Get current products
      const { data: currentProducts } = await fetchProducts();

      // 3. Find products using this material
      const dependentProducts = currentProducts.filter(product =>
        product.materials.some(m => m.materialId._id === materialId)
      );

      // 4. Delete products first using deleteProduct API
      await Promise.all(
        dependentProducts.map(product =>
          deleteProduct(product._id)
        )
      );

      // 5. Delete the material
      await deleteMaterial(materialId);

      // 6. Update state
      setMaterials(prev => prev.filter(m => m._id !== materialId));


    } catch (err) {
      console.error('Delete Error:', err);
      setError(err.response?.data?.message || "Deletion failed. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {


      const materialData = {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        threshold: parseInt(formData.threshold)
      };


      if (formData._id) {
        const { data } = await updateMaterial(formData._id, materialData);
        setMaterials(materials.map((m) => (m._id === formData._id ? data : m)));
      } else {
        const { data } = await createMaterial(materialData);
        setMaterials([...materials, data]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const resetForm = () => {
    setFormData({
      _id: null,
      name: "",
      price: "",
      materialId: "",
      quantity: "",
      threshold: "",
    });
    setShowForm(false);
  };

  const filteredMaterials = materials.filter((material) => {
    if (stockFilter === "low") return material.quantity < material.threshold;
    if (stockFilter === "out") return material.quantity <= 0;
    if (stockFilter === "in") return material.quantity >= material.threshold;
    return true;
  });

  if (isLoading)
    return <div className="text-center py-8">Loading materials...</div>;
  if (error)
    return <div className="text-red-500 text-center py-8">Error: {error}</div>;

  return (
    <div className="p-6 max-w-7xl mx-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Inventory Management
        </h1>
        <div className="flex gap-4 w-full sm:w-auto">
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg cursor-pointer"
          >
            <option value="all">All Materials</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>

          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 cursor-pointer"
          >
            <FiPlus /> Add Material
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <div className="text-2xl font-bold text-blue-600">
            {materials.length}
          </div>
          <div className="text-sm text-gray-600">Total Materials</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <div className="text-2xl font-bold text-yellow-600">
            {
              materials.filter(
                (m) => m.quantity > 0 && m.quantity < m.threshold
              ).length
            }
          </div>
          <div className="text-sm text-gray-600">Low Stock Items</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <div className="text-2xl font-bold text-red-600">
            {materials.filter((m) => m.quantity <= 0).length}
          </div>
          <div className="text-sm text-gray-600">Out of Stock</div>
        </div>
      </div>

      {/* Material Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                {formData._id ? "Edit Material" : "New Material"}
              </h2>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Material Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Material ID
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.materialId}
                    onChange={(e) =>
                      setFormData({ ...formData, materialId: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.threshold}
                    onChange={(e) =>
                      setFormData({ ...formData, threshold: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({ ...formData, quantity: e.target.value })
                    }
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
              >
                {formData._id ? "Update Material" : "Add Material"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Materials Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="w-full border border-gray-200 shadow-sm rounded-lg overflow-hidden">
          {/* Table Header */}
          <table className="w-full table-fixed">
            <thead className="bg-gray-100">
              <tr>
                {[
                  "Name",
                  "ID",
                  "Price",
                  "Stock",
                  "Threshold",
                  "Status",
                  "Actions",
                  "Total Stock Price",
                ].map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-center text-sm font-semibold text-gray-700"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
          </table>

          {/* Scrollable Table Body */}
          <div className="max-h-96 overflow-y-auto">
            <table className="w-full table-fixed">
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredMaterials.map((material) => (
                  <tr key={material._id} className="hover:bg-gray-50 text-center">
                    <td className="px-4 py-3">{material.name}</td>
                    <td className="px-4 py-3 font-mono text-gray-600">{material.materialId}</td>
                    <td className="px-4 py-3">${material.price.toFixed(2)}</td>
                    <td className="px-4 py-3">{material.quantity}</td>
                    <td className="px-4 py-3">{material.threshold}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${material.quantity <= 0
                          ? "bg-red-100 text-red-800"
                          : material.quantity < material.threshold
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                          }`}
                      >
                        {material.quantity <= 0
                          ? "Out of Stock"
                          : material.quantity < material.threshold
                            ? "Low Stock"
                            : "In Stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3 flex justify-center gap-2">
                      <button
                        onClick={() => {
                          setFormData({
                            _id: material._id,
                            name: material.name,
                            price: material.price.toString(),
                            materialId: material.materialId,
                            quantity: material.quantity.toString(),
                            threshold: material.threshold.toString(),
                          });
                          setShowForm(true);
                        }}
                        className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                      >
                        <FiEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          if (!window.confirm("Are you sure you want to delete this material?")) return;
                          handleDelete(material._id);
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg cursor-pointer"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleAddStock(material._id, material.quantity)}
                        className="p-1.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg cursor-pointer"
                      >
                        <FiPlus className="w-5 h-5" />
                      </button>
                    </td>
                    <td className="px-4 py-3 font-medium">
                      ${(material.quantity * material.price).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div >
  );
};

export default Inventory;
