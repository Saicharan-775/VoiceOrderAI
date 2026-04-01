import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import VoiceAssistantButton from './components/VoiceAssistantButton';
import { Toaster } from 'react-hot-toast';
import { supabase } from './lib/supabase';
import useStore from './store/useStore';
import './App.css';

function App() {
  const setUser = useStore((state) => state.setUser);

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [setUser]);

  return (
    <Router>
      <div className="bg-[#f9fafb] text-secondary selection:bg-primary selection:text-white">
        <Navbar />
        
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </main>

        {/* Global Voice Floating Action Button */}
        <VoiceAssistantButton />

        {/* Toast Notifications Overlay */}
        <Toaster 
          position="bottom-left" 
          toastOptions={{
            style: {
              background: '#02060c',
              color: '#fff',
              borderRadius: '24px',
              padding: '16px 24px',
              fontWeight: 'Bold',
              fontSize: '14px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }
          }} 
        />
      </div>
    </Router>
  );
}

export default App;
