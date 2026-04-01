import React, { useState, useEffect } from 'react';
import { useFoodData } from '../hooks/useFoodData';
import useStore from '../store/useStore';
import { Search, Filter, AlertCircle, ShoppingBag, ChevronRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FoodItemCard } from '../components/ui/FoodItemCard';
import { Button } from '../components/ui/Button';

const Home = () => {
  const { items, categories, loading, error, fetchItems } = useFoodData();
  const { searchQuery, setSearchQuery, activeCategory, setActiveCategory, minPrice, maxPrice } = useStore();
  const [isVeg, setIsVeg] = useState(false);
  const [sortBy, setSortBy] = useState('rating');

  // Fetch items when activeCategory or searchQuery changes (e.g. via Voice)
  useEffect(() => {
    fetchItems(activeCategory, searchQuery);
  }, [activeCategory, searchQuery, fetchItems]);

  const getSortedItems = () => {
    let result = [...items].filter(item => 
      item.strMeal.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (minPrice !== null) {
      result = result.filter(item => item.price >= minPrice);
    }
    if (maxPrice !== null) {
      result = result.filter(item => item.price <= maxPrice);
    }

    if (isVeg) {
      // Mocking veg filter since API doesn't provide it
      result = result.filter((_, idx) => idx % 2 === 0);
    }

    return result.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'time') return a.deliveryTime - b.deliveryTime;
      if (sortBy === 'price') return a.price - b.price;
      return 0;
    });
  };

  const filteredItems = getSortedItems();

  return (
    <div className="min-h-screen bg-white selection:bg-primary selection:text-white pb-24">
      {/* Search Header - Swiggy Style */}
      <section className="bg-white border-b border-gray-100 sticky top-[72px] z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <h1 className="text-3xl font-black text-secondary tracking-tight">
                Meals in <span className="text-primary italic">Mumbai</span>
              </h1>
              <p className="text-sm text-gray-500 font-medium">Order from the best kitchens at your doorstep.</p>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
               <div className="relative w-full md:w-96 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                  <input
                    type="text"
                    placeholder="Search for food..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border-2 border-transparent rounded-[1.25rem] outline-none focus:bg-white focus:border-primary/20 transition-all font-bold text-sm shadow-sm"
                  />
               </div>
               
               <div className="flex items-center gap-1.5 p-1.5 bg-gray-50 rounded-[1.25rem] border border-gray-100 shadow-sm">
                  <button 
                    onClick={() => setIsVeg(true)}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isVeg ? 'bg-white text-green-600 shadow-sm border border-green-100' : 'text-gray-400 hover:text-secondary'}`}
                  >
                    Veg
                  </button>
                  <button 
                    onClick={() => setIsVeg(false)}
                    className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isVeg ? 'bg-white text-red-600 shadow-sm border border-red-100' : 'text-gray-400 hover:text-secondary'}`}
                  >
                    Non-Veg
                  </button>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Discovery Content Area */}
      <main className="max-w-7xl mx-auto px-6 pt-12">
        {/* Category Icons Row - Corrected Scroll */}
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar pb-8 mb-4 border-b border-gray-50">
           {categories.map((cat) => (
             <button
               key={cat.idCategory}
               onClick={() => setActiveCategory(cat.strCategory)}
               className="flex flex-col items-center gap-3 group shrink-0 transition-transform active:scale-95 pb-4"
             >
                <div className={`w-20 h-20 rounded-full overflow-hidden border-2 transition-all p-2 ${activeCategory === cat.strCategory ? 'border-primary bg-primary/5 shadow-md shadow-orange-100' : 'border-transparent bg-gray-50 group-hover:bg-white group-hover:border-gray-200'}`}>
                   <img src={cat.strCategoryThumb} alt={cat.strCategory} className="w-full h-full object-contain mix-blend-multiply" />
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${activeCategory === cat.strCategory ? 'text-primary' : 'text-gray-400 group-hover:text-secondary'}`}>{cat.strCategory}</span>
             </button>
           ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 border-b border-gray-100 pb-8 gap-6 pt-4">
           <div className="space-y-1">
              <h2 className="text-2xl font-black text-secondary tracking-tight uppercase italic underline decoration-primary/20 underline-offset-8 decoration-4">{activeCategory} Collections</h2>
              <p className="text-sm text-gray-400 font-medium">Verified kitchens serving the finest local flavors</p>
           </div>
           
           <div className="flex items-center gap-3">
              <div className="relative group">
                 <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-primary group-focus-within:text-primary transition-colors pointer-events-none" />
                 <select 
                   value={sortBy}
                   onChange={(e) => setSortBy(e.target.value)}
                   className="appearance-none bg-white border border-gray-100 pl-10 pr-10 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-secondary focus:border-primary outline-none cursor-pointer shadow-sm hover:shadow-md transition-all sm:w-56"
                 >
                   <option value="rating">Sort: Top Rated</option>
                   <option value="time">Sort: Fastest Delivery</option>
                   <option value="price">Sort: Price (Low to High)</option>
                 </select>
                 <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none rotate-90" />
              </div>
           </div>
        </div>

        {/* Intelligence Filters Logic */}
        {(searchQuery || minPrice || maxPrice) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-wrap items-center gap-3 bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm mb-12 relative overflow-hidden group"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <Sparkles className="text-primary w-5 h-5 animate-pulse" />
               </div>
               <div>
                  <h4 className="text-xs font-black text-secondary leading-none uppercase tracking-widest">Active Assistant Filters</h4>
                  <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-[0.1em]">Targeting specific flavors & budgets</p>
               </div>
            </div>
            
            <div className="flex flex-wrap gap-2 sm:ml-auto">
              {searchQuery && (
                <div className="flex items-center gap-2 bg-secondary text-white px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-secondary/10 hover:translate-y-[-2px] transition-transform">
                  <Search className="w-3.5 h-3.5" />
                  <span>Keyword: {searchQuery}</span>
                  <button onClick={() => setSearchQuery('')} className="ml-2 bg-white/10 hover:bg-white/20 p-1 rounded-lg transition-colors">×</button>
                </div>
              )}
              {(minPrice !== null || maxPrice !== null) && (
                <div className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary/10 hover:translate-y-[-2px] transition-transform">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Price: ₹{minPrice || 0} - ₹{maxPrice || '∞'}</span>
                  <button onClick={() => setPriceRange(null, null)} className="ml-2 bg-black/10 hover:bg-black/20 p-1 rounded-lg transition-colors">×</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
        {error ? (
          <div className="py-20 text-center bg-red-50/50 rounded-[2rem] border border-red-100 px-4">
             <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-4" />
             <p className="text-red-700 font-bold mb-6">{error}</p>
             <Button variant="outline" onClick={() => window.location.reload()} className="mx-auto border-red-200 text-red-600 hover:bg-red-50">Retry Connection</Button>
          </div>
        ) : (loading && items.length === 0) ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="bg-white rounded-[2rem] p-4 h-[380px] animate-pulse-slow border border-gray-50 flex flex-col gap-4 shadow-sm">
                 <div className="w-full h-52 bg-gray-50 rounded-2xl" />
                 <div className="space-y-3 px-1 mt-2">
                    <div className="h-5 w-3/4 bg-gray-50 rounded-lg" />
                    <div className="h-4 w-1/2 bg-gray-50 rounded-lg" />
                 </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 && !loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-center px-4 bg-white rounded-[2rem] border border-dashed border-gray-200">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <ShoppingBag className="w-8 h-8 text-gray-300" />
             </div>
             <h3 className="text-xl font-bold text-secondary mb-2">No results for "{searchQuery}"</h3>
             <p className="text-gray-400 font-medium mb-6 text-sm">Try exploring other categories or clearing filters.</p>
             <Button variant="ghost" onClick={() => setSearchQuery('')} className="text-primary hover:bg-primary/5">Clear Search</Button>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12"
          >
            <AnimatePresence>
              {filteredItems.map((item) => (
                <FoodItemCard 
                  key={item.idMeal} 
                  item={item} 
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Home;
