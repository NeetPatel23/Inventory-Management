import './App.css'
import Dashboard from './Components/Pages/Dashboard'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './Components/Sidebar/Sidebar';
import Inventory from './Components/Pages/Inventory';
import Products from './Components/Pages/Products';
import SalesReport from './Components/Pages/SalesReport';
import Sales from './Components/Pages/sales';


const App = () => {
  return (
    <Router>
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
         
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path='/sales' element={<Sales/>} />
            <Route path='/salesReport' element={<SalesReport/>} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;