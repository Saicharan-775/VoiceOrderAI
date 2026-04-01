import React from 'react';
import { Star, Clock, Plus, Minus, IndianRupee, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';
import { Button } from './Button';
import useStore from '../../store/useStore';

export const FoodItemCard = ({ item, layoutId }) => {
  const { cart, addToCart, updateQuantity } = useStore();
  const inCart = cart.find(i => i.idMeal === item.idMeal);

  // Randomize some metadata for that premium realistic look
  const isBestseller = parseInt(item.idMeal) % 4 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="group bg-white rounded-[2rem] border border-transparent hover:border-gray-100 hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-all duration-500 overflow-hidden flex flex-col h-full active:scale-[0.98]"
    >
      {/* Image Container - Swiggy Style Vertical */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] m-2 shadow-sm border border-gray-50/50">
        <motion.img
          src={item.strMealThumb || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60'}
          alt={item.strMeal}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
          loading="lazy"
          onError={(e) => {
             e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=60';
             e.target.onerror = null;
          }}
        />
        
        {/* Swiggy/Zomato Style Tags */}
        {isBestseller && (
           <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1.25 rounded-lg border border-white/50 text-[10px] font-black uppercase text-pink-600 tracking-wider shadow-sm">
              Bestseller
           </div>
        )}

        {/* Rating Floating Tag */}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1.25 rounded-xl border border-white/50 flex items-center gap-1 shadow-sm">
           <Star className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
           <span className="text-[11px] font-black text-secondary tracking-tight">{item.rating}</span>
        </div>
      </div>

      <div className="p-5 pt-3 flex-1 flex flex-col">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
             <div className="w-3 h-3 border border-green-500 flex items-center justify-center rounded-[2px] p-[2px] shrink-0">
                <div className="w-full h-full bg-green-500 rounded-full" />
             </div>
             <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">{item.strCategory}</span>
          </div>
          
          <div className="flex flex-col gap-0.5">
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] opacity-60">From {item.restaurantName}</span>
             <h3 className="text-xl font-black text-secondary leading-tight tracking-tighter group-hover:text-primary transition-colors pr-4">
               {item.strMeal}
             </h3>
          </div>
          
          <div className="flex items-center gap-3 text-gray-400 font-bold text-[10px] uppercase tracking-wider pb-4 border-b border-gray-50 mt-2">
             <div className="flex items-center gap-1.5 grayscale opacity-70">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span>{item.deliveryTime} MINS</span>
             </div>
             <div className="w-1 h-1 bg-gray-200 rounded-full" />
             <div className="flex items-center gap-1.5 grayscale opacity-70">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                <span>{item.distance}</span>
             </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 h-12">
          <div className="flex flex-col">
             <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 opacity-60">Today's Price</span>
             <div className="flex items-center gap-0.5">
                <span className="text-secondary text-base font-black tracking-tighter">₹</span>
                <span className="text-xl font-black text-secondary tracking-tighter italic">
                   {item.price}
                </span>
             </div>
          </div>
          
          {inCart ? (
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="flex items-center gap-1 bg-white border border-gray-200 px-1 py-1 rounded-[1.25rem] text-secondary shadow-lg shadow-black/[0.03] min-w-[100px] justify-between h-full"
             >
                <button
                  onClick={() => updateQuantity(item.idMeal, inCart.quantity - 1)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 rounded-xl transition-colors active:scale-90"
                >
                  <Minus className="w-4 h-4 text-gray-400" />
                </button>
                <span className="text-sm font-black w-4 text-center">{inCart.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.idMeal, inCart.quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 rounded-xl transition-colors active:scale-90"
                >
                  <Plus className="w-4 h-4 text-primary" />
                </button>
             </motion.div>
          ) : (
            <button
              onClick={() => addToCart(item)}
              className="h-full px-8 bg-white text-secondary border border-gray-100 rounded-[1.25rem] font-black text-xs uppercase tracking-widest hover:border-primary hover:text-primary hover:bg-primary/5 transition-all shadow-sm active:scale-95 group/btn"
            >
              ADD <Plus className="w-4 h-4 inline-block ml-1 group-hover/btn:rotate-90 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
