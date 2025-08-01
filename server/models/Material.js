import mongoose from 'mongoose';

const MaterialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Material name is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Material price is required'],
    min: [0, 'Price cannot be negative']
  },
  materialId: {
    type: String,
    required: [true, 'Material ID is required'],
    unique: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative']
  },
  threshold: {
    type: Number,
    required: [true, 'Threshold is required'],
    min: [1, 'Threshold must be at least 1']
  },

}, { timestamps: true });

export default mongoose.model('Material', MaterialSchema);