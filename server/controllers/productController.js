import { mongoose } from "mongoose";
import Product from "../models/Product.js";
import Material from "../models/Material.js";

// Create Product
export const createProduct = async (req, res) => {
  try {
    const { name, materials } = req.body;

    // Validate input
    if (!name || !Array.isArray(materials) || materials.length === 0) {
      return res.status(400).json({ message: "Invalid product data" });
    }

    // Validate materials
    const validMaterials = [];
    for (const item of materials) {
      const material = await Material.findById(item.materialId);
      if (!material) {
        return res.status(400).json({ 
          message: `Material ${item.materialId} not found` 
        });
      }
      validMaterials.push(item);
    }

    // Create product
    const product = await Product.create({ name, materials: validMaterials });
    const populatedProduct = await Product.findById(product._id)
      .populate('materials.materialId');

    res.status(201).json(populatedProduct);

  } catch (error) {
    res.status(400).json({ 
      message: 'Creation failed',
      error: error.message
    });
  }
};

// Get All Products
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate({
        path: "materials.materialId",
        select: "name materialId quantity unit"
      });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Product (No Transactions)
export const deleteProduct = async (req, res) => {
  try {
    // Validate ID format
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    // Direct deletion
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });

  } catch (error) {
    console.error('[Product Delete Error]', error);
    res.status(500).json({
      message: "Delete failed",
      error: error.message
    });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("materials.materialId");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({
      message: "Update failed",
      error: error.message
    });
  }
};

// Sell Product
export const sellProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    // Validate input
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Invalid quantity" });
    }

    // Get product with materials
    const product = await Product.findById(id)
      .populate("materials.materialId");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check material availability
    const insufficientMaterials = [];
    for (const item of product.materials) {
      const required = item.quantity * quantity;
      if (item.materialId.quantity < required) {
        insufficientMaterials.push({
          material: item.materialId.name,
          required,
          available: item.materialId.quantity
        });
      }
    }

    if (insufficientMaterials.length > 0) {
      return res.status(400).json({
        message: "Insufficient materials",
        details: insufficientMaterials
      });
    }

    // Update materials without transaction
    for (const item of product.materials) {
      await Material.findByIdAndUpdate(
        item.materialId._id,
        { $inc: { quantity: -item.quantity * quantity } }
      );
    }

    res.json({ message: `Sold ${quantity} units successfully` });

  } catch (error) {
    res.status(500).json({ 
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};