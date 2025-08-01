import React from 'react'
import { NavLink } from 'react-router-dom';
import {BiHomeAlt, BiPackage } from 'react-icons/bi';
import {FiTool } from 'react-icons/fi';
import { FcSalesPerformance } from "react-icons/fc";
import { AiOutlineDeliveredProcedure } from "react-icons/ai";


const Sidebar = () => {
  const menuItems = [
    { name: 'Dashboard', icon: <BiHomeAlt />, path: '/' },
    { name: 'Products', icon: <BiPackage />, path: '/products' },
    { name: 'Inventory', icon: <FiTool />, path: '/inventory' },
    { name: 'Sales' , icon: <AiOutlineDeliveredProcedure />
      , path:'/sales'},
    { name: 'Sales Report' , icon: <FcSalesPerformance />, path:'/SalesReport'},
  ]

  return (
    <div className="w-64 bg-white p-4">
      <div className="text-2xl font-bold mb-8 flex items-center justify-center"> 
        <img className='h-25 ' src="public/img/Logo.png"  alt="" />
        </div>

      <nav className="space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => 
              `flex items-center p-2 rounded cursor-pointer hover:bg-gray-100 ${
                isActive ? 'bg-blue-100 text-blue-600' : 'text-gray-600'
              }`
            }
          >
            <span className="mr-3 text-xl">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;