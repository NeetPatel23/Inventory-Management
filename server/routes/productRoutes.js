import express from 'express';
import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  sellProduct
} from '../controllers/productController.js';

const router = express.Router();

router.post('/', createProduct);
router.get('/', getProducts);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);
router.post('/:id/sell', sellProduct);

export default router;