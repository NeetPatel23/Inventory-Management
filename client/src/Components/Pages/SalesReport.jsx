import React, { useEffect, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { fetchSales } from '../../api';


Chart.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const SalesReport = () => {
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [filters, setFilters] = useState({
    year: '',
    month: '',
    date: ''
  });

  // Fetch sales data
  useEffect(() => {
    const loadSales = async () => {
      try {
        const response = await fetchSales();
        setSales(response.data);
        setFilteredSales(response.data);
      } catch (error) {
        console.error('Failed to load sales:', error);
      }
    };
    loadSales();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...sales];

    if (filters.year) {
      filtered = filtered.filter(sale =>
        new Date(sale.sellingDate).getFullYear() === parseInt(filters.year));
    }

    if (filters.month) {
      filtered = filtered.filter(sale =>
        new Date(sale.sellingDate).getMonth() + 1 === parseInt(filters.month)
      );
    }

    if (filters.date) {
      filtered = filtered.filter(sale =>
        new Date(sale.sellingDate).toISOString().split('T')[0] === filters.date
      );
    }

    setFilteredSales(filtered);
  }, [filters, sales]);

  // Calculate statistics
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalPrice, 0);
  const totalProfit = filteredSales.reduce((sum, sale) => sum + sale.profit, 0);
  const totalUnitsSold = filteredSales.reduce((sum, sale) => sum + sale.quantity, 0);
  const averageSaleValue = filteredSales.length ? totalRevenue / filteredSales.length : 0;

  // Product-wise sales data
  const productSales = filteredSales.reduce((acc, sale) => {
    const productId = sale.product?._id || 'deleted';
    if (!acc[productId]) {
      acc[productId] = {
        name: sale.product?.name || 'Product Deleted',
        quantity: 0,
        totalPrice: 0,
        profit: 0
      };
    }
    acc[productId].quantity += sale.quantity;
    acc[productId].totalPrice += sale.totalPrice;
    acc[productId].profit += sale.profit;
    return acc;
  }, {});

  const productSalesArray = Object.values(productSales);

  // Chart data
  const salesTrendData = {
    labels: filteredSales.map(sale => new Date(sale.sellingDate).toLocaleDateString()),
    datasets: [
      {
        label: 'Sales Amount',
        data: filteredSales.map(sale => sale.totalPrice),
        borderColor: 'rgb(79, 70, 229)',
        tension: 0.1
      },
      {
        label: 'Profit',
        data: filteredSales.map(sale => sale.profit),
        borderColor: 'rgb(16, 185, 129)',
        tension: 0.1
      }
    ]
  };

  const productPerformanceData = {
    labels: productSalesArray.map(product => product.name),
    datasets: [{
      label: 'Revenue by Product',
      data: productSalesArray.map(product => product.totalPrice),
      backgroundColor: 'rgba(79, 70, 229, 0.8)'
    }]
  };

  // Get unique years
  const years = [...new Set(sales.map(sale =>
    new Date(sale.sellingDate).getFullYear()
  ))].sort();

  return (
    <div className="p-6 space-y-6 overflow-y-auto">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
          <p className="text-2xl font-semibold mt-2">₹{totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Profit</h3>
          <p className="text-2xl font-semibold mt-2 text-green-600">₹{totalProfit.toFixed(2)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Units Sold</h3>
          <p className="text-2xl font-semibold mt-2">{totalUnitsSold}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Avg. Sale Value</h3>
          <p className="text-2xl font-semibold mt-2">₹{averageSaleValue.toFixed(2)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-lg shadow">
        <select
          className="p-2 border rounded-lg"
          value={filters.year}
          onChange={(e) => setFilters({ ...filters, year: e.target.value })}
        >
          <option value="">All Years</option>
          {years.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>

        <select
          className="p-2 border rounded-lg"
          value={filters.month}
          onChange={(e) => setFilters({ ...filters, month: e.target.value })}
        >
          <option value="">All Months</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {new Date(0, i).toLocaleString('default', { month: 'long' })}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="p-2 border rounded-lg"
          value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Sales Trend</h2>
          <div className="h-96">
            <Line data={salesTrendData} options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: { y: { beginAtZero: true } }
            }} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Product Performance</h2>
          <div className="h-96">
            <Bar data={productPerformanceData} options={{
              responsive: true,
              maintainAspectRatio: false,
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } }
            }} />
          </div>
        </div>
      </div>

      {/* Product-wise Sales Table */}
      <div className="bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold p-4">Product-wise Sales Summary</h2>
        <div className="overflow-y-auto max-h-[400px]">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left">Product</th>
                <th className="px-6 py-3 text-left">Units Sold</th>
                <th className="px-6 py-3 text-left">Total Revenue</th>
                <th className="px-6 py-3 text-left">Total Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {productSalesArray.map((product, index) => (
                <tr key={index}>
                  <td className="px-6 py-4">{product.name}</td>
                  <td className="px-6 py-4">{product.quantity}</td>
                  <td className="px-6 py-4">₹{product.totalPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 text-green-600">₹{product.profit.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Sales Table */}
      {/* Sales Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-y-auto max-h-[400px]">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSales.map((sale) => (
                <tr key={sale._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(sale.sellingDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {sale.product?.name || 'Product Deleted'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{sale.customerName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{sale.quantity}</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹{sale.totalPrice}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-green-600 font-medium">
                    ₹{sale.profit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredSales.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No sales found for selected filters
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default SalesReport;