import React, { useEffect, useState } from 'react';
import useStore from '../store/useStore';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Package, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Orders = () => {
  const { user } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If we have no user and persistence hasn't loaded yet, wait.
    // Zustand persist is usually fast, but let's be safe.
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          total_price,
          status,
          created_at,
          delivery_address,
          order_items (
            item_name,
            quantity,
            price,
            image_url
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      // Small timeout to allow auth initialization before redirecting
      const timer = setTimeout(() => {
        if (!user) navigate('/auth');
      }, 1000);
      return () => clearTimeout(timer);
    }

    // Set up realtime subscription
    const subscription = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${user?.id}` }, payload => {
        setOrders(current => current.map(order => 
          order.id === payload.new.id ? { ...order, ...payload.new } : order
        ));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user, navigate]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'delivering': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
       <div className="min-h-screen pt-32 px-6 flex justify-center bg-[#f9fafb]">
         <div className="animate-pulse flex flex-col gap-6 w-full max-w-3xl">
           {[1,2,3].map(i => (
             <div key={i} className="h-40 bg-white rounded-3xl border border-gray-100 w-full" />
           ))}
         </div>
       </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 bg-[#f9fafb]">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-3xl font-black text-secondary flex items-center gap-3">
           <Package className="text-primary w-8 h-8" /> Order History
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-gray-100 text-center space-y-4">
             <AlertCircle className="w-12 h-12 text-gray-300 mx-auto" />
             <h2 className="text-xl font-bold text-secondary">No orders yet</h2>
             <p className="text-gray-500 max-w-sm mx-auto">Hungry? Check out our menu and place your first order today.</p>
             <button onClick={() => navigate('/')} className="px-6 py-3 bg-primary text-white font-bold rounded-2xl shadow-lg mt-4 active:scale-95 transition-all">
               Browse Menu
             </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div 
                key={order.id} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 pb-4 mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-gray-500 tracking-wider">ORDER #{order.id.slice(0, 8).toUpperCase()}</span>
                      <span className={`px-3 py-1 text-xs font-black uppercase tracking-widest rounded-full border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
                      <Clock className="w-4 h-4" />
                      {new Date(order.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-2xl font-black text-secondary tracking-tighter">
                     ₹{order.total_price.toFixed(2)}
                  </div>
                </div>

                <div className="space-y-4">
                  {order.order_items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.item_name} className="w-12 h-12 rounded-xl object-cover bg-gray-50" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200" />
                      )}
                      <div className="flex-1">
                        <h4 className="font-bold text-sm text-secondary line-clamp-1">{item.item_name}</h4>
                        <p className="text-xs text-gray-500 font-bold">Qty: {item.quantity}</p>
                      </div>
                      <div className="font-bold text-sm text-secondary">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-50 flex items-start gap-2 text-sm text-gray-500">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="font-medium line-clamp-2">{order.delivery_address}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
