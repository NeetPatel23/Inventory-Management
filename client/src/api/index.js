import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Match your backend port
  withCredentials: true
});

// Materials API
export const fetchMaterials = () => api.get('/materials');
export const createMaterial = (material) => api.post('/materials', material);
export const updateMaterial = (id, material) => api.put(`/materials/${id}`, material);

// Products API

// Products API
export const fetchProducts = () => api.get('/products');
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Materials API
export const deleteMaterial = (id) => api.delete(`/materials/${id}`);
export const createProduct = (product) => api.post("/products", product);
export const updateProduct = (id, product) => api.put(`/products/${id}`, product);

// api/index.js
export const createSale = (saleData) => api.post("/sales", saleData);
export const fetchSales = () => api.get("/sales");
export const updateSale = async (id, data) => {
  return await api.put(`/sales/${id}`, data);
};
export const deleteSale = async (id) => {
  return await api.delete(`/sales/${id}`);
};

export default api;
