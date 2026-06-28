import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, User, LogOut, LayoutDashboard, Search } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-panel sticky top-0 z-50 px-6 py-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-2 text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          <BookOpen className="w-6 h-6 text-blue-500" />
          <span>Skill Bridge</span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="hover:text-blue-400 transition">Home</Link>
          <Link to="/search" className="flex items-center space-x-1 hover:text-blue-400 transition">
            <Search className="w-4 h-4" />
            <span>Search Tutors</span>
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-4">
              <Link to={`/dashboard/${user.role}`} className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 transition text-sm">
                <LayoutDashboard className="w-4 h-4" />
                <span className="capitalize">{user.role} Panel</span>
              </Link>
              <div className="flex items-center space-x-2">
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-purple-500/50 object-cover" />
                <span className="text-sm font-medium hidden sm:inline">{user.name.split(' ')[0]}</span>
              </div>
              <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-400 transition" title="Logout">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link to="/login" className="px-4 py-2 text-sm text-gray-300 hover:text-white transition">Login</Link>
              <Link to="/register" className="px-5 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg transition">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
