import express from 'express';
import Sale from '../models/sales.js';
import Product from '../models/Product.js';

const router = express.Router();

// Create new sale
router.post('/', async (req, res) => {
  try {
    const { product, quantity, customerName, sellingDate, sellPrice, remarks } = req.body;

    // Validation
    if (!product || !quantity || !sellPrice || !customerName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    // Get product with populated materials
    const existingProduct = await Product.findById(product)
      .populate('materials.materialId');

    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Calculate total manufacturing cost
    const costPerUnit = existingProduct.materials.reduce((total, mat) => {
      const materialPrice = mat.materialId?.price || 0;
      return total + (mat.quantity * materialPrice);
    }, 0);

    const totalCost = costPerUnit * quantity;
    const totalPrice = sellPrice * quantity;
    const profit = totalPrice - totalCost;

    const newSale = new Sale({
      product,
      customerName,
      quantity,
      sellPrice,
      totalPrice,
      costPrice: totalCost,
      profit,
      sellingDate: sellingDate || Date.now(),
      remarks
    });

    const savedSale = await newSale.save();

    res.status(201).json({
      message: 'Sale recorded successfully',
      sale: savedSale
    });

  } catch (error) {
    console.error("Sale creation error:", error);
    res.status(500).json({ 
      message: 'Failed to create sale',
      error: error.message 
    });
  }
});

// Update sale
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { customerName, quantity, sellingDate, remarks } = req.body;

    // Find existing sale
    const existingSale = await Sale.findById(id);
    if (!existingSale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    // Validate quantity
    if (quantity && quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    // Get product with populated materials
    const product = await Product.findById(existingSale.product)
      .populate('materials.materialId');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Recalculate costs
    const costPerUnit = product.materials.reduce((total, mat) => {
      const materialPrice = mat.materialId?.price || 0;
      return total + (mat.quantity * materialPrice);
    }, 0);

    const newQuantity = quantity || existingSale.quantity;
    const totalCost = costPerUnit * newQuantity;
    const totalPrice = existingSale.sellPrice * newQuantity;
    const profit = totalPrice - totalCost;

    // Update sale fields
    const updatedSale = await Sale.findByIdAndUpdate(id, {
      customerName: customerName || existingSale.customerName,
      quantity: newQuantity,
      sellingDate: sellingDate || existingSale.sellingDate,
      remarks: remarks || existingSale.remarks,
      costPrice: totalCost,
      totalPrice,
      profit
    }, { new: true }).populate({
      path: 'product',
      select: 'name description',
      populate: {
        path: 'materials.materialId',
        select: 'name price'
      }
    });

    res.json({
      message: 'Sale updated successfully',
      sale: updatedSale
    });

  } catch (error) {
    console.error("Sale update error:", error);
    res.status(500).json({ 
      message: 'Failed to update sale',
      error: error.message 
    });
  }
});

// Delete sale
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedSale = await Sale.findByIdAndDelete(id);
    
    if (!deletedSale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    res.json({ 
      message: 'Sale deleted successfully',
      deletedSale
    });

  } catch (error) {
    console.error("Sale deletion error:", error);
    res.status(500).json({ 
      message: 'Failed to delete sale',
      error: error.message 
    });
  }
});

// Get all sales
router.get('/', async (req, res) => {
  try {
    const sales = await Sale.find()
      .populate({
        path: 'product',
        select: 'name description',
        populate: {
          path: 'materials.materialId',
          select: 'name price'
        }
      })
      .sort({ sellingDate: -1 });
      
    res.json(sales);
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to fetch sales',
      error: error.message 
    });
  }
});

export default router;