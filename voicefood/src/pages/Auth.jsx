import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import useStore from '../store/useStore';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2, ArrowRight, ShoppingBag, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const navigate = useNavigate();
  const { setUser } = useStore();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setUser(data.user);
        toast.success('Welcome back!');
        navigate('/');
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        toast.success('Account created successfully!');
        if (data.session) {
           setUser(data.user);
           navigate('/');
        }
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemAnim = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-white flex selection:bg-primary selection:text-white">
      {/* Left Column (Form) */}
      <div className="w-full lg:w-[480px] xl:w-[560px] flex flex-col pt-8 pb-12 px-6 sm:px-12 md:px-16 xl:px-24 justify-center sm:justify-start overflow-y-auto no-scrollbar relative z-10">
        
        {/* Mobile Mock Navbar / Logo */}
        <div className="flex items-center gap-3 mb-12 sm:mb-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-[1rem] flex items-center justify-center shadow-lg shadow-primary/20">
               <ShoppingBag className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-black tracking-tight text-secondary">
               Voice<span className="text-primary italic">Food</span>
            </span>
          </Link>
        </div>

        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="w-full max-w-[400px] mx-auto sm:mx-0 flex flex-col"
        >
          <motion.div variants={itemAnim} className="mb-8">
            <h1 className="text-4xl font-black text-secondary mb-3 tracking-tight">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-gray-500 font-medium">
              {isLogin 
                ? 'Sign in to sync your cart and past order history.' 
                : 'Join millions of happy diners getting faster deliveries.'}
            </p>
          </motion.div>

          <form onSubmit={handleAuth} className="flex flex-col gap-5">
            <motion.div variants={itemAnim} className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold text-secondary placeholder:text-gray-300 placeholder:font-medium"
                />
              </div>
            </motion.div>

            <motion.div variants={itemAnim} className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-primary transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:border-primary/20 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-bold text-secondary placeholder:text-gray-300"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-secondary focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </motion.div>

            {isLogin && (
              <motion.div variants={itemAnim} className="flex justify-end pt-1">
                 <button type="button" className="text-xs font-bold text-primary hover:text-orange-600">Forgot password?</button>
              </motion.div>
            )}

            <motion.div variants={itemAnim} className="mt-2 text-center">
              <Button
                type="submit"
                loading={loading}
                variant="primary"
                className="w-full py-4 rounded-2xl text-base shadow-xl shadow-orange-100 group"
              >
                {!loading && (
                   <span className="flex items-center gap-2">
                     {isLogin ? 'Sign In' : 'Create Account'}
                     <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                   </span>
                )}
              </Button>
            </motion.div>
          </form>

          <motion.div variants={itemAnim} className="mt-8 flex flex-col gap-6">
            <div className="relative flex items-center">
              <div className="flex-1 border-t border-gray-100"></div>
              <span className="px-4 text-xs font-bold text-gray-300 uppercase tracking-widest">Or continue with</span>
              <div className="flex-1 border-t border-gray-100"></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button type="button" onClick={() => toast('Google OAuth coming soon')} className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border border-gray-100 bg-white hover:bg-gray-50 transition-colors shadow-sm cursor-pointer">
                 <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                 </svg>
                 <span className="text-sm font-bold text-secondary">Google</span>
              </button>
              <button type="button" onClick={() => toast('Github OAuth coming soon')} className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border border-gray-100 bg-white hover:bg-gray-50 transition-colors shadow-sm cursor-pointer">
                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                 </svg>
                 <span className="text-sm font-bold text-secondary">Github</span>
              </button>
            </div>
          </motion.div>

          <motion.div variants={itemAnim} className="mt-8 text-center sm:text-left">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-bold text-gray-500 hover:text-secondary group transition-colors"
            >
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <span className="text-primary group-hover:underline underline-offset-4 decoration-2">
                {isLogin ? "Sign up" : "Sign in"}
              </span>
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Right Column (Visual) - Hidden on Mobile */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-primary/10 via-orange-50 to-white overflow-hidden items-center justify-center">
        {/* Abstract decorative elements */}
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,82,0,0.1),transparent_50%)]" />
        <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(circle_at_bottom_left,rgba(255,82,0,0.05),transparent_50%)]" />
        
        <div className="relative z-10 w-full max-w-lg p-12 flex flex-col items-center">
           <motion.div 
             initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
             animate={{ opacity: 1, scale: 1, rotate: 0 }}
             transition={{ duration: 1, type: "spring" }}
             className="relative aspect-square w-full rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white bg-white"
           >
              <img 
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop" 
                alt="Delicious food display" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-transparent to-transparent" />
              
              <div className="absolute bottom-10 left-10 right-10 flex flex-col gap-2">
                 <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-full self-start border border-white/20">
                    <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-bold text-white uppercase tracking-widest">Premium Selection</span>
                 </div>
                 <h3 className="text-3xl font-black text-white leading-tight">Fastest delivery <br/><span className="text-primary italic">in your city.</span></h3>
              </div>
           </motion.div>
        </div>
      </div>
    </div>
  );
};
  
// Mock star icon for the visual since we didn't import it at the top 
const Star = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
)

export default Auth;
