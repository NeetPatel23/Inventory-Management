import mongoose from 'mongoose';
import Material from '../models/Material.js';
import Product from '../models/Product.js'; // Add this import

// controllers/materialController.js
export const getMaterials = async (req, res) => {
  try {
    const materials = await Material.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(materials);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ 
      message: 'Server error occurred while fetching materials',
      error: error.message 
    });
  }
};

export const createMaterial = async (req, res) => {
  try {
    const { name,price, materialId, quantity, threshold } = req.body;
    
    const newMaterial = new Material({
      name,
      price,
      materialId,
      quantity,
      threshold,
    });

    const savedMaterial = await newMaterial.save();
    res.status(201).json(savedMaterial);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateMaterial = async (req, res) => {
  try {
    const material = await Material.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }
    
    res.status(200).json(material);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};



export const deleteMaterial = async (req, res) => {
  try {
    const materialId = req.params.id;

    // 1. Validate material ID
    if (!mongoose.Types.ObjectId.isValid(materialId)) {
      return res.status(400).json({ message: "Invalid material ID format" });
    }

    // 2. Find dependent products
    const dependentProducts = await Product.find({
      'materials.materialId': materialId
    });

    // 3. Delete associated products
    const productIds = dependentProducts.map(p => p._id);
    await Product.deleteMany({ _id: { $in: productIds } });

    // 4. Delete the material
    await Material.findByIdAndDelete(materialId);

    res.json({
      message: `Deleted material and ${dependentProducts.length} products`,
      deletedMaterial: materialId,
      deletedProducts: productIds
    });

  } catch (error) {
    console.error('[Material Delete Error]', error);
    res.status(500).json({
      message: "Delete operation failed",
      error: error.message
    });
  }
};