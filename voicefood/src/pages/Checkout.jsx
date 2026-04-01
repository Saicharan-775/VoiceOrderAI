import React, { useState, useEffect } from 'react';
import useStore from '../store/useStore';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, CreditCard, ChevronRight, Loader2, ArrowLeft, CheckCircle2, ShieldCheck, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';

const Checkout = () => {
  const { cart, getTotalPrice, user, clearCart } = useStore();
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'upi'
  const navigate = useNavigate();

  // Scroll to top on mount for premium feel
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to place an order.');
      navigate('/auth');
      return;
    }
    
    if (cart.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    if (!address.trim()) {
      toast.error('Please provide a delivery address.');
      return;
    }

    setLoading(true);

    try {
      const totalPrice = getTotalPrice();
      
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{ user_id: user.id, total_price: totalPrice, delivery_address: address }])
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = cart.map((item) => ({
        order_id: orderData.id,
        item_name: item.strMeal,
        item_id: item.idMeal,
        quantity: item.quantity,
        price: item.price,
        image_url: item.strMealThumb
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate('/orders');
      
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to process payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-32 px-6 flex flex-col items-center bg-[#f9fafb]">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 mb-6">
           <Smartphone className="w-10 h-10 text-gray-300" />
        </div>
        <h2 className="text-2xl font-black text-secondary mb-2 text-center tracking-tight">
          Your cart is feeling light
        </h2>
        <p className="text-gray-500 font-medium mb-8 text-center max-w-sm">
          Let's add some delicious meals before heading to checkout.
        </p>
        <Link 
          to="/"
          className="flex items-center gap-2 bg-primary text-white font-bold px-8 py-4 rounded-2xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200"
        >
           Explore Menu <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 bg-[#fcfcfc] selection:bg-primary selection:text-white">
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-10">
        
        {/* Left Column: Flow */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex-1 w-full max-w-2xl mx-auto lg:mx-0 flex flex-col gap-8"
        >
          {/* Breadcrumb / Progress Component */}
          <motion.div variants={itemVariants} className="flex items-center gap-3 text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">
             <Link to="/" className="hover:text-secondary transition-colors">Cart</Link>
             <ChevronRight className="w-4 h-4" />
             <span className="text-primary">Checkout</span>
             <ChevronRight className="w-4 h-4" />
             <span>Confirm</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-3xl sm:text-4xl font-black text-secondary tracking-tight">
            Secure Checkout
          </motion.h1>

          {/* Express Checkout (Apple/Google Pay Mock) */}
          <motion.div variants={itemVariants} className="bg-white p-6 sm:p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/80">
             <div className="flex flex-col sm:flex-row items-center gap-4">
                <button type="button" onClick={() => toast("Apple Pay coming soon!")} className="w-full flex items-center justify-center gap-2 bg-black text-white hover:bg-gray-800 transition-colors py-3.5 rounded-xl font-medium shadow-md">
                   <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.253 3.513 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.17 2.24-.87 3.56-.96 2.03-.04 3.32.8 4.09 1.95-3.328 1.905-2.73 5.925.358 7.218-.622 1.574-1.636 2.924-3.046 3.962zm-3.72-13.6c.15-2.13 1.63-3.8 3.52-4.11.45 2.15-1.12 4.02-3.4 4.35-.06-.08-.12-.16-.12-.24z"/></svg>
                   Pay
                </button>
                <button type="button" onClick={() => toast("Google Pay coming soon!")} className="w-full flex items-center justify-center gap-2 bg-white border-2 border-gray-200 hover:bg-gray-50 transition-colors py-3.5 rounded-xl font-bold text-gray-700 shadow-sm">
                   <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                   Pay
                </button>
             </div>
             
             <div className="flex items-center gap-4 mt-8">
               <div className="flex-1 border-t border-gray-100"></div>
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Or Pay with Card</span>
               <div className="flex-1 border-t border-gray-100"></div>
             </div>
          </motion.div>

          {/* Delivery Form */}
          <motion.div variants={itemVariants} className="bg-white p-6 sm:p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/80">
            <h2 className="text-xl font-black text-secondary mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
               <div className="p-2 bg-primary/10 rounded-xl"><MapPin className="text-primary w-5 h-5" /></div>
               Delivery Information
            </h2>
            
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5">
               <div className="space-y-1.5 focus-within:text-primary transition-colors">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Complete Delivery Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    rows="2"
                    placeholder="E.g., 401, Sapphire Apartments, Linking Road..."
                    className="w-full mt-1 p-4 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/30 focus:shadow-[0_0_0_4px_rgba(255,82,0,0.05)] transition-all text-sm font-bold resize-none text-secondary placeholder:font-medium placeholder:text-gray-300"
                  ></textarea>
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                     <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">City</label>
                     <input type="text" required placeholder="Mumbai" className="w-full mt-1 px-4 py-3.5 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/30 focus:shadow-[0_0_0_4px_rgba(255,82,0,0.05)] transition-all text-sm font-bold text-secondary placeholder:font-medium placeholder:text-gray-300" />
                  </div>
                  <div className="space-y-1.5">
                     <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">Pincode</label>
                     <input type="text" required placeholder="400050" className="w-full mt-1 px-4 py-3.5 bg-gray-50 border-2 border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/30 focus:shadow-[0_0_0_4px_rgba(255,82,0,0.05)] transition-all text-sm font-bold text-secondary placeholder:font-medium placeholder:text-gray-300" />
                  </div>
               </div>
            </form>
          </motion.div>

          {/* Payment Method Selector */}
          <motion.div variants={itemVariants} className="bg-white p-6 sm:p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100/80">
            <h2 className="text-xl font-black text-secondary mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
               <div className="p-2 bg-blue-500/10 rounded-xl"><CreditCard className="text-blue-500 w-5 h-5" /></div>
               Select Payment
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div 
                 onClick={() => setPaymentMethod('card')}
                 className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between group ${
                   paymentMethod === 'card' 
                     ? 'border-primary bg-primary/5 shadow-sm' 
                     : 'border-gray-100 bg-white hover:border-gray-300 hover:bg-gray-50'
                 }`}
               >
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-7 bg-secondary rounded flex items-center justify-center text-white text-[9px] font-black tracking-widest shadow-sm group-hover:scale-105 transition-transform">VISA</div>
                     <span className="font-bold text-sm text-secondary">Credit / Debit Card</span>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentMethod === 'card' ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                     {paymentMethod === 'card' && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
               </div>

               <div 
                 onClick={() => setPaymentMethod('upi')}
                 className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between group ${
                   paymentMethod === 'upi' 
                     ? 'border-primary bg-primary/5 shadow-sm' 
                     : 'border-gray-100 bg-white hover:border-gray-300 hover:bg-gray-50'
                 }`}
               >
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-7 bg-green-500 rounded flex items-center justify-center text-white text-[12px] font-black italic shadow-sm group-hover:scale-105 transition-transform">UPI</div>
                     <span className="font-bold text-sm text-secondary">UPI / GPay</span>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${paymentMethod === 'upi' ? 'border-primary bg-primary' : 'border-gray-300'}`}>
                     {paymentMethod === 'upi' && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
               </div>
            </div>
          </motion.div>

        </motion.div>

        {/* Right Column: Order Summary (Sticky) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 24 }} 
          className="w-full lg:w-[380px] xl:w-[420px] shrink-0"
        >
           <div className="bg-secondary p-8 rounded-[2rem] shadow-2xl sticky top-28 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              
              <h2 className="text-2xl font-black mb-8 relative z-10 tracking-tight">Order Summary</h2>
              
              <div className="space-y-5 mb-8 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar-dark relative z-10">
                 {cart.map((item) => (
                   <div key={item.idMeal} className="flex justify-between items-center text-sm group">
                      <div className="flex items-center gap-3 truncate pr-4">
                         <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/10 shrink-0">
                            <img src={item.strMealThumb} alt={item.strMeal} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                         </div>
                         <div className="flex flex-col min-w-0">
                            <span className="font-bold text-white truncate text-base">{item.strMeal}</span>
                            <span className="text-gray-400 font-medium text-xs tracking-wider uppercase">Qty: {item.quantity}</span>
                         </div>
                      </div>
                      <span className="font-black text-white tracking-tight shrink-0 text-base">₹{(item.price * item.quantity).toFixed(2)}</span>
                   </div>
                 ))}
              </div>

              <div className="pt-6 border-t border-white/10 space-y-4 mb-8 relative z-10">
                 <div className="flex justify-between text-sm text-gray-300 font-bold tracking-wide">
                    <span>Subtotal</span>
                    <span className="text-white text-base">₹{getTotalPrice().toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-sm text-gray-300 font-bold tracking-wide">
                    <span>Delivery Fee</span>
                    <span className="text-white text-base">₹49.00</span>
                 </div>
                 <div className="flex justify-between text-2xl font-black text-white pt-4 mt-2 border-t border-white/10">
                    <span>Total</span>
                    <span className="text-primary drop-shadow-[0_0_10px_rgba(255,82,0,0.5)]">₹{(getTotalPrice() + 49).toFixed(2)}</span>
                 </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                disabled={loading}
                className="relative z-10 w-full bg-primary text-white py-4 sm:py-5 rounded-2xl text-lg font-black flex items-center justify-center gap-2 hover:bg-orange-600 hover:shadow-lg hover:shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100 disabled:hover:shadow-none group"
              >
                {loading ? (
                  <span className="flex items-center gap-3"><Loader2 className="w-6 h-6 animate-spin" /> Processing Payment...</span>
                ) : (
                  <>
                    Confirm Payment 
                    <ShieldCheck className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  </>
                )}
              </button>
              <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-4 relative z-10 w-full inline-block">🔒 Encrypted and Secure 256-bit SSL</p>
           </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Checkout;
