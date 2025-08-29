import React from 'react';
import { Link } from 'react-router-dom';
import { Wifi } from 'lucide-react'; // Assuming a suitable icon like Wifi can be used as a placeholder

const Navbar = () => {
  return (
    <nav className="bg-[#1a1a1a] p-4 text-gray-300">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center text-white text-2xl font-bold">
          <Wifi className="text-red-500 mr-2" size={28} /> {/* Placeholder for logo icon */}
          status.io
        </Link>
        <div className="flex items-center space-x-6">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#infrastructure" className="hover:text-white">Infrastructure</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
          <Link to="/login" className="hover:text-white">Sign in</Link>
          <Link to="/register" className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-md transition duration-300 ease-in-out">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
