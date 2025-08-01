import React, { useEffect, useState } from "react";
import {
  FiPackage,
  FiTool,
  FiAlertTriangle,
  FiShoppingCart,
} from "react-icons/fi";
import { fetchProducts, fetchMaterials, createSale, updateMaterial } from "../../api";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sellQuantity, setSellQuantity] = useState(1);
  const [sellPrice, setSellPrice] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [sellingDate, setSellingDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [remarks, setRemarks] = useState('');

  const DashboardCard = ({ icon, title, value, color }) => {
    const colorClasses = {
      blue: "bg-blue-100 text-blue-600",
      green: "bg-green-100 text-green-600",
      yellow: "bg-yellow-100 text-yellow-600",
      red: "bg-red-100 text-red-600",
    };

    return (
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>{icon}</div>
          <div>
            <div className="text-2xl font-bold text-gray-800">{value}</div>
            <div className="text-sm text-gray-600">{title}</div>
          </div>
        </div>
      </div>
    );
  };

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const productsRes = await fetchProducts();
        const materialsRes = await fetchMaterials();
        setProducts(productsRes.data);
        setMaterials(materialsRes.data);
      } catch (error) {
        console.error("Failed to load data:", error);
      }
    };
    loadData();
  }, []);

  // Calculate material statuses
  const materialStatus = materials.reduce(
    (acc, material) => {
      if (material.quantity <= 0) acc.outOfStock++;
      else if (material.quantity < material.threshold) acc.lowStock++;
      else acc.inStock++;
      return acc;
    },
    { outOfStock: 0, lowStock: 0, inStock: 0 }
  );

  const calculateTotalCost = (product) => {
    return product.materials.reduce((total, mat) => {
      const material = materials.find(m => m._id === mat.materialId._id);
      return total + (mat.quantity * (material?.price || 0));
    }, 0);
  };

  const handleSell = async () => {
    if (!selectedProduct || !sellQuantity || !customerName) {
      alert("Please fill all required fields");
      return;
    }

    // Check material availability
    let hasInsufficient = false;
    selectedProduct.materials.forEach((mat) => {
      const material = materials.find(m => m._id === mat.materialId._id);
      if (!material) {
        hasInsufficient = true;
        toast.error(`Material not found: ${mat.materialId.name}`);
        return;
      }
      const needed = mat.quantity * sellQuantity;
      if (material.quantity < needed) {
        hasInsufficient = true;
        toast.error(`Insufficient ${material.name}. Available: ${material.quantity}, Needed: ${needed}`);
      }
    });

    if (hasInsufficient) return;

    try {
      await createSale({
        product: selectedProduct._id,
        quantity: sellQuantity,
        customerName,
        sellingDate,
        sellPrice,
        remarks
      });

      // Update material quantities
      const updatePromises = selectedProduct.materials.map(async (mat) => {
        const material = materials.find(m => m._id === mat.materialId._id);
        const usedQuantity = mat.quantity * sellQuantity;
        const newQuantity = material.quantity - usedQuantity;

        return updateMaterial(material._id, { quantity: newQuantity });
      });

      await Promise.all(updatePromises);

      // Refresh data
      const [productsRes, materialsRes] = await Promise.all([
        fetchProducts(),
        fetchMaterials(),
      ]);
      setProducts(productsRes.data);
      setMaterials(materialsRes.data);

      // Reset form
      setSelectedProduct(null);
      setCustomerName('');
      setRemarks('');
      setSellPrice(1);
      setSellQuantity(1);
      setSellingDate(new Date().toISOString().split('T')[0]);

      toast.success(`Successfully sold ${sellQuantity} units!`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Sale failed. Check console for details.");
      console.error("Sale error:", error.response);
    }
  };


  return (
    <div className="p-6 space-y-8">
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
      {/* Status Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <DashboardCard
          icon={<FiPackage className="w-5 h-5" />}
          title="Total Products"
          value={products.length}
          color="blue"
        />
        <DashboardCard
          icon={<FiTool className="w-5 h-5" />}
          title="Total Materials"
          value={
            materialStatus.inStock +
            materialStatus.lowStock +
            materialStatus.outOfStock
          }
          color="green"
        />
        <DashboardCard
          icon={<FiAlertTriangle className="w-5 h-5" />}
          title="Needs Restock"
          value={materialStatus.lowStock}
          color="yellow"
        />
        <DashboardCard
          icon={<FiAlertTriangle className="w-5 h-5" />}
          title="Out of Stock"
          value={materialStatus.outOfStock}
          color="red"
        />
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <FiPackage className="text-blue-600" />
          Recent Production Orders
        </h2>

        <div className="overflow-auto">
          {products.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FiPackage className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No production orders found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left border-b">
                  <th className="pb-3">Product Name</th>
                  <th className="pb-3">Material Composition</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products
                  .slice(-5)
                  .reverse()
                  .map((product) => (
                    <tr
                      key={product._id}
                      className="border-t hover:bg-gray-50 group"
                    >
                      <td className="py-3 font-medium text-gray-800">
                        {product.name}
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-2">
                          {product.materials.map((m, index) => {
                            const material = m.materialId; // Access populated material
                            return (
                              <div
                                key={index}
                                className="bg-gray-100 px-3 py-1 rounded-full text-sm"
                              >
                                {material ? (
                                  <>
                                    <span className="font-medium">
                                      {material.name}
                                    </span>
                                    <span className="ml-2 text-gray-600">
                                      {m.quantity}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-red-500">
                                    Material not found
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg 
                                  transition-all flex items-center gap-2 group-hover:scale-[1.02] cursor-pointer"
                        >
                          <FiShoppingCart className="inline-block" />
                          Sell Product
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Sell Product Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">
              Sell {selectedProduct.name}
            </h2>

            <div className="text-xl font-semibold pt-4 border-t">
              Total Manufacturing Cost: ₹{calculateTotalCost(selectedProduct).toFixed(2)}
            </div>

            <div className="space-y-4 mt-4">
              <label className="block font-medium">Customer Name</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full p-2 border rounded-lg"
                placeholder="Enter customer name"
              />

              <label className="block font-medium">Selling Date</label>
              <input
                type="date"
                value={sellingDate}
                onChange={(e) => setSellingDate(e.target.value)}
                className="w-full p-2 border rounded-lg"
              />

              <label className="block font-medium">Enter Quantity</label>
              <input
                type="number"
                value={sellQuantity}
                onChange={(e) => setSellQuantity(Number(e.target.value) || 1)}
                className="w-full p-2 border rounded-lg"
                placeholder="Enter quantity"
              />

              <label className="block font-medium">Selling Price (per unit)</label>
              <input
                type="number"
                value={sellPrice}
                onChange={(e) => setSellPrice(Number(e.target.value) || 1)}
                className="w-full p-2 border rounded-lg"
                placeholder="Enter Selling price for one"
              />

              <label className="block font-medium">Remarks (optional)</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-2 border rounded-lg"
                placeholder="Additional notes..."
              />

              <div className="font-semibold">Total Price: ₹{sellQuantity * sellPrice}</div>

              <div className="col-span-2 text-center text-lg font-bold">
                Profit: ₹{((sellQuantity * sellPrice) - (selectedProduct ? calculateTotalCost(selectedProduct) * sellQuantity : 0)).toFixed(2)}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleSell}
                  className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 cursor-pointer"
                >
                  Confirm Sale
                </button>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="bg-gray-100 py-2 rounded-lg hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;