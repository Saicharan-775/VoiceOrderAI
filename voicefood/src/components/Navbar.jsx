import React, { useState } from 'react';
import useStore from '../store/useStore';
import { ShoppingBag, Search, User, MapPin, LogOut, Package } from 'lucide-react';
import CartDrawer from './CartDrawer';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../utils/cn';
import { Button } from './ui/Button';

const Navbar = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartItemCount = useStore((state) => state.getTotalItems());
  const user = useStore((state) => state.user);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    useStore.getState().setUser(null);
    navigate('/');
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 py-5 lg:px-24">
        <div className="flex items-center gap-12">
          <Link to="/" className="group">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-3 transition-transform active:scale-95"
            >
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-orange-200 group-hover:rotate-6 transition-transform">
                <ShoppingBag className="text-white w-6 h-6" />
              </div>
              <span className="text-3xl font-black tracking-tighter text-secondary">
                Voice<span className="text-primary italic">Food</span>
              </span>
            </motion.div>
          </Link>

          <div className="hidden lg:flex items-center gap-3 text-gray-400 hover:text-primary transition-all cursor-pointer group px-4 py-2 bg-gray-50 rounded-2xl border border-transparent hover:border-primary/20">
            <MapPin className="w-5 h-5 text-primary" />
            <span className="text-sm font-bold truncate max-w-[150px] tracking-tight">Mumbai, Maharashtra</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-4 border-r border-gray-100 pr-6 mr-2">
            {user ? (
              <>
                <Link to="/orders">
                  <Button variant="ghost" icon={Package} className="text-gray-500 hover:text-secondary group">
                    Orders
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  icon={LogOut} 
                  onClick={handleLogout}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                  Logout
                </Button>
              </>
            ) : (
              <Link to="/auth">
                <Button variant="ghost" icon={User} className="text-gray-500 hover:text-secondary group">
                   Sign In
                </Button>
              </Link>
            )}
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-4 bg-secondary rounded-[1.25rem] hover:bg-black transition-all shadow-xl shadow-gray-200 active:scale-90 group"
          >
            <ShoppingBag className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
            {cartItemCount > 0 && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                key={cartItemCount}
                className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-4 border-white shadow-lg"
              >
                {cartItemCount}
              </motion.span>
            )}
          </button>
        </div>
      </nav>

      <div className="h-24"></div> {/* Spacer for fixed navbar */}

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default Navbar;
