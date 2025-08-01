import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import materialRoutes from './routes/materialRoutes.js';
import productRoutes from './routes/productRoutes.js';
import saleRoutes from './routes/saleRoutes.js';


const app = express();
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
  }));


app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/materials', materialRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', saleRoutes);



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));