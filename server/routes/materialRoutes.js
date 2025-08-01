import express from 'express';
import {
  createMaterial,
  getMaterials,
  deleteMaterial,
  updateMaterial
} from '../controllers/materialControllers.js';

const router = express.Router();

router.get('/', getMaterials); // Should respond to /api/materials
router.post('/', createMaterial);
router.delete('/:id', deleteMaterial);
router.put('/:id', updateMaterial);

export default router;