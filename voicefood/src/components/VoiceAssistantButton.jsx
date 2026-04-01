import React, { useEffect, useRef, useState } from 'react';
import VapiClient from '@vapi-ai/web';
import useStore from '../store/useStore';
import { Mic, MicOff, Waves, Volume2, Loader2, Sparkles, MessageSquare, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const VoiceAssistantButton = () => {
  const { 
    isListening, setListening, 
    isSpeaking, setSpeaking,
    messages, addMessage, clearMessages, 
    addToCart, items, categories, cart, getTotalPrice, clearCart,
    setSearchQuery, setActiveCategory, setPriceRange, placeOrder
  } = useStore();
  
  const [connecting, setConnecting] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;
  const navigate = useNavigate();
  
  const vapiRef = useRef(null);

  // Auto-scroll chat history for UX
  const chatEndRef = useRef(null);
  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isHistoryOpen]);

  useEffect(() => {
    try {
      const Constructor = VapiClient.default || VapiClient;
      if (typeof Constructor !== 'function') return;
      
      const vapi = new Constructor(import.meta.env.VITE_VAPI_PUBLIC_KEY || 'your_public_key');
      vapiRef.current = vapi;

      vapi.on('call-start', () => {
        setListening(true);
        setConnecting(false);
        addMessage({ role: 'assistant', content: "VoiceFood active. I can find meals by price and book orders for you." });
      });

      vapi.on('call-end', () => {
        setListening(false);
        setSpeaking(false);
        setConnecting(false);
      });

      vapi.on('speech-start', () => setSpeaking(true));
      vapi.on('speech-end', () => setSpeaking(false));

      vapi.on('message', (message) => {
        // Handle Final Transcripts for History
        if (message.type === 'transcript' && message.transcriptType === 'final') {
          addMessage({ role: message.role, content: message.transcript });
        }

        if (message.type === 'tool-calls') {
          const toolCall = message.toolCalls[0];
          const { name, arguments: args } = toolCall.function;
          const parsedArgs = JSON.parse(args);

          if (name === 'searchFood') {
            const query = parsedArgs.query || '';
            const category = parsedArgs.category || activeCategory;
            
            if (parsedArgs.category) setActiveCategory(parsedArgs.category);
            if (parsedArgs.query) setSearchQuery(parsedArgs.query);
            
            // Handle Price Range
            if (parsedArgs.minPrice !== undefined || parsedArgs.maxPrice !== undefined) {
              setPriceRange(parsedArgs.minPrice || null, parsedArgs.maxPrice || null);
            }
            
            // Perform diagnostic fetch to tell the AI how many items were found and if they fit the budget
            fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
              .then(r => r.json())
              .then(data => {
                const meals = data.meals || [];
                const count = meals.length;
                
                // Check if any of these meals would actually pass our local price filters (Sync with useFoodData)
                const priceFiltered = meals.filter(m => {
                   const mPrice = (parseInt(m.idMeal) % 600) + 180;
                   return (minPrice === null || mPrice >= minPrice) && (maxPrice === null || mPrice <= maxPrice);
                });

                if (count > 0 && priceFiltered.length === 0) {
                   const samplePrice = (parseInt(meals[0].idMeal) % 600) + 180;
                   vapi.send({
                      type: 'tool-call-result',
                      toolCallId: toolCall.id,
                      result: `NOTICE: Found ${count} items for "${query}", but they are priced around ₹${samplePrice}, which is over the ₹${maxPrice} limit. Ask user if they want to clear the price filter to see them.`
                   });
                } else {
                   vapi.send({
                      type: 'tool-call-result',
                      toolCallId: toolCall.id,
                      result: `SUCCESS: UI updated. Found ${priceFiltered.length} items within budget. Describe at least one item specifically.`
                   });
                }
              })
              .catch(err => {
                console.error('Vapi search tool error:', err);
                vapi.send({
                  type: 'tool-call-result',
                  toolCallId: toolCall.id,
                  result: "Error: Kitchen API is slow. Just suggest the user try again in a second."
                });
              });
          }

          if (name === 'addToCart') {
            const item = items.find(i => 
              i.strMeal.toLowerCase().includes(parsedArgs.itemName.toLowerCase())
            );
            if (item) {
              addToCart(item, parsedArgs.quantity || 1);
              vapi.send({
                type: 'tool-call-result',
                toolCallId: toolCall.id,
                result: `Success: Added ${parsedArgs.quantity || 1} ${item.strMeal} to cart.`
              });
            } else {
              vapi.send({
                type: 'tool-call-result',
                toolCallId: toolCall.id,
                result: `Error: Item ${parsedArgs.itemName} not found.`
              });
            }
          }

          if (name === 'bookOrder') {
             const defaultAddress = "Mumbai Central, Main Road, House No. 402";
             const address = parsedArgs.address || defaultAddress;
             
             placeOrder(address).then(res => {
                if (res.success) {
                   vapi.send({
                      type: 'tool-call-result',
                      toolCallId: toolCall.id,
                      result: "Success: Order placed successfully. Congratulate the user and tell them it's on the way!"
                   });
                   toast.success("Order Booked via Voice! 🎉", { icon: '🎤' });
                } else {
                   vapi.send({
                      type: 'tool-call-result',
                      toolCallId: toolCall.id,
                      result: `Error: ${res.error}`
                   });
                }
             });
          }
          
          if (name === 'quickOrder') {
             const itemName = parsedArgs.itemName;
             const quantity = parsedArgs.quantity || 1;
             
             // First, find the item
             fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${itemName}`)
                .then(r => r.json())
                .then(data => {
                   const meal = data.meals?.[0];
                   if (meal) {
                      // Reset UI first for better sync
                      setSearchQuery('');
                      setPriceRange(null, null);
                      
                      // Enrich, add to cart, then book
                      const fullItem = {
                        ...meal,
                        price: Math.floor(Math.random() * (850 - 150) + 150),
                        rating: (Math.random() * (5 - 3.8) + 3.8).toFixed(1),
                        deliveryTime: Math.floor(Math.random() * (45 - 20) + 20),
                        quantity: quantity
                      };
                      
                      addToCart(fullItem, quantity);
                      
                      const address = parsedArgs.address || "Mumbai Central, House No. 402";
                      placeOrder(address).then(res => {
                         if (res.success) {
                            vapi.send({
                               type: 'tool-call-result',
                               toolCallId: toolCall.id,
                               result: `SUCCESS: Instantly booked ${quantity} ${meal.strMeal} for you! It's fresh out of the kitchen.`
                            });
                            toast.success(`Booked ${meal.strMeal} instantly! 🚀`, { icon: '🔥' });
                         } else {
                            vapi.send({
                               type: 'tool-call-result',
                               toolCallId: toolCall.id,
                               result: `FAIL: ${res.error}. Tell user they need to log in to place an order.`
                            });
                         }
                      });
                   } else {
                      vapi.send({
                         type: 'tool-call-result',
                         toolCallId: toolCall.id,
                         result: `Error: Sorry, I couldn't find "${itemName}" in our kitchen today.`
                      });
                   }
                })
                .catch(err => {
                   console.error('Vapi quickOrder tool error:', err);
                   vapi.send({
                      type: 'tool-call-result',
                      toolCallId: toolCall.id,
                      result: "Error: Order connection failed. Ask user to retry."
                   });
                });
          }
          
          if (name === 'clearCart') {
            clearCart();
            vapi.send({
              type: 'tool-call-result',
              toolCallId: toolCall.id,
              result: "Success: Cart cleared."
            });
          }
          
          if (name === 'clearFilters') {
             setSearchQuery('');
             setPriceRange(null, null);
             setActiveCategory('Seafood');
             vapi.send({
                type: 'tool-call-result',
                toolCallId: toolCall.id,
                result: "SUCCESS: All filters cleared. UI reset to default viewing."
             });
          }

          if (name === 'getCart') {
             const cartText = cart.length > 0 
                ? cart.map(i => `${i.quantity}x ${i.strMeal} (₹${i.price * i.quantity})`).join(', ')
                : "Your cart is currently empty.";
             vapi.send({
               type: 'tool-call-result',
               toolCallId: toolCall.id,
               result: `SUCCESS: Current Cart items: ${cartText}. Total: ₹${getTotalPrice()}.`
             });
          }
          
          if (name === 'getCategories') {
             const names = categories.map(c => c.strCategory).join(', ');
             vapi.send({
                type: 'tool-call-result',
                toolCallId: toolCall.id,
                result: `SUCCESS: Available categories are: ${names}. Recommend one of these to the user.`
             });
          }
          
          if (name === 'checkout') {
            vapi.send({
              type: 'tool-call-result',
              toolCallId: toolCall.id,
              result: "Success: Navigating to checkout."
            });
            setTimeout(() => {
               vapi.stop();
               navigate('/checkout');
            }, 1000);
          }
        }
      });

      return () => {
        if (vapiRef.current) vapiRef.current.stop();
      };
    } catch (e) {
      console.error('Vapi initialization failed:', e);
    }
  }, [items, setListening, setSpeaking, addToCart, clearCart, setSearchQuery, setActiveCategory, setPriceRange, navigate, addMessage, placeOrder]);

  const toggleCall = async () => {
    const vapi = vapiRef.current;
    if (!vapi) return;

    if (isListening) {
      vapi.stop();
    } else {
      setConnecting(true);
      clearMessages(); // Reset history for new session
      try {
        if (assistantId && assistantId !== 'your_vapi_assistant_id_here') {
          await vapi.start(assistantId);
        } else {
          await vapi.start({
            name: 'VoiceFood Assistant',
            firstMessage: "Hi! I'm your VoiceFood assistant. I can search by price range and book your order instantly. What are you craving?",
            transcriber: { provider: 'deepgram', model: 'nova-2', language: 'en' },
            voice: { provider: '11labs', voiceId: 'sarah' },
            model: {
              provider: 'openai',
              model: 'gpt-4o',
              messages: [{ 
                role: 'system', 
                content: `You are the VoiceFood UNIVERSAL CONTROLLER. 
                - **FULL ACCESS**: You have total control over the Search, Filters, Cart, and Booking. 
                - **ACTION FIRST**: When a user asks for anything (food, price, cart status), you MUST call the relevant tool BEFORE responding.
                - **Manage UI**: Use 'searchFood' or 'clearFilters' to update the user's screen automatically.
                - **Confirm Orders**: Use 'getCart' to review items before finalizing a booking.
                - Never say you are searching—just do it.` 
              }],
              functions: [
                {
                  name: 'searchFood',
                  description: 'Search for food items by name, category, or price range',
                  parameters: {
                    type: 'object',
                    properties: {
                      query: { type: 'string', description: 'Item name to find (e.g. sushi, burger, pasta)' },
                      category: { type: 'string', description: 'Category' },
                      minPrice: { type: 'number' },
                      maxPrice: { type: 'number' }
                    }
                  }
                },
                {
                   name: 'clearFilters',
                   description: 'Reset all search filters, price ranges, and categories to default'
                },
                {
                   name: 'getCart',
                   description: 'Review all items currently in the shopping cart'
                },
                {
                  name: 'getCategories',
                  description: 'Get the list of available food categories'
                },
                {
                  name: 'quickOrder',
                  description: 'Search, add, and book a specific item instantly in one step',
                  parameters: {
                    type: 'object',
                    properties: {
                      itemName: { type: 'string', description: 'The specific food to order' },
                      quantity: { type: 'number' },
                      address: { type: 'string' }
                    },
                    required: ['itemName']
                  }
                },
                {
                  name: 'bookOrder',
                  description: 'Place the order for items already in the cart',
                  parameters: {
                    type: 'object',
                    properties: {
                      address: { type: 'string' }
                    }
                  }
                },
                {
                  name: 'addToCart',
                  description: 'Add a food item to the shopping cart',
                  parameters: {
                    type: 'object',
                    properties: {
                      itemName: { type: 'string' },
                      quantity: { type: 'number' }
                    },
                    required: ['itemName']
                  }
                }
              ]
            }
          });
        }
      } catch (err) {
        console.error('Vapi start error:', err);
        setConnecting(false);
      }
    }
  };

  const lastAssistantMsg = messages.filter(m => m.role === 'assistant').slice(-1)[0];
  const lastUserMsg = messages.filter(m => m.role === 'user').slice(-1)[0];

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4">
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="flex flex-col items-end gap-3"
          >
            {/* Assistant Bubble */}
            <div className="bg-white/95 backdrop-blur-2xl border border-primary/20 p-6 rounded-[2.5rem] shadow-3xl max-w-sm flex flex-col gap-4 overflow-hidden relative group">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/5 via-primary to-primary/5" />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse shadow-[0_0_10px_rgba(255,82,0,0.5)]" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Voice Commerce Active</span>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar flex flex-col gap-3">
                 {messages.length === 0 && (
                    <div className="py-8 text-center space-y-2 opacity-40">
                       <Waves className="w-8 h-8 mx-auto text-primary animate-pulse" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-primary">System Ready</p>
                    </div>
                 )}
                 {messages.filter(m => m.role !== 'system').slice(-5).map((m, i) => (
                    <motion.div 
                      initial={{ opacity: 0, x: m.role === 'user' ? 10 : -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={i} 
                      className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                       <span className={`text-[8px] font-black uppercase tracking-widest mb-1 px-1 ${m.role === 'user' ? 'text-primary' : 'text-gray-400'}`}>
                          {m.role === 'user' ? 'You' : 'Assistant'}
                       </span>
                       <div className={`p-4 rounded-3xl text-[13px] font-bold leading-relaxed ${
                          m.role === 'user' 
                            ? 'bg-primary text-white rounded-tr-lg' 
                            : 'bg-gray-100/80 text-secondary border border-gray-50 rounded-tl-lg'
                       }`}>
                          {m.content}
                       </div>
                    </motion.div>
                 ))}
                 <div ref={chatEndRef} />
              </div>

              {/* Order Preview Module */}
              {cart.length > 0 && !isSpeaking && (
                 <motion.div 
                   initial={{ height: 0, opacity: 0 }}
                   animate={{ height: 'auto', opacity: 1 }}
                   className="bg-gray-50 border border-gray-100 rounded-3xl p-4 mt-2 space-y-3"
                 >
                    <div className="flex justify-between items-center text-[10px] font-black uppercase text-gray-400 tracking-widest px-1">
                       <span>Current Order</span>
                       <span className="text-primary">{cart.length} ITEMS</span>
                    </div>
                    <div className="space-y-2">
                       {cart.slice(-2).map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs font-bold text-secondary">
                             <span>{item.quantity}x {item.strMeal}</span>
                             <span>₹{item.price * item.quantity}</span>
                          </div>
                       ))}
                    </div>
                    <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-secondary">
                       <span className="text-xs font-black uppercase tracking-widest">Total</span>
                       <span className="text-base font-black">₹{getTotalPrice()}</span>
                    </div>
                 </motion.div>
              )}
            </div>

            <div className="flex items-center gap-2 px-4 py-2 bg-secondary/10 backdrop-blur-md rounded-full border border-secondary/5">
              <Sparkles className="w-3 h-3 text-secondary" />
              <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">Premium GPT-4O AI</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-3">
        {/* History Modal Trigger */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsHistoryOpen(true)}
          className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-xl border border-gray-100/50 hover:bg-gray-50 transition-all text-secondary"
        >
           <MessageSquare className="w-6 h-6" />
        </motion.button>

        <button
          onClick={toggleCall}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 active:scale-90 group overflow-hidden ${
            isListening 
              ? 'bg-red-500 shadow-red-200' 
              : 'bg-primary shadow-orange-300 hover:shadow-orange-400 hover:-translate-y-1'
          }`}
        >
          <div className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
          
          {connecting ? (
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          ) : isListening ? (
            <MicOff className="w-8 h-8 text-white z-10" />
          ) : (
            <Mic className="w-8 h-8 text-white z-10" />
          )}

          {isListening && isSpeaking && (
            <motion.div
              layoutId="ripple"
              className="absolute inset-0 bg-white/30 rounded-full"
              animate={{ scale: [1, 2], opacity: [1, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
          )}
        </button>
      </div>

      {/* History Modal Backdrop */}
      <AnimatePresence>
        {isHistoryOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="absolute inset-0 bg-secondary/80 backdrop-blur-lg"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg h-[80vh] bg-white rounded-[3rem] shadow-3xl overflow-hidden flex flex-col"
            >
               {/* Modal Header */}
               <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white relative z-10">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                        <MessageSquare className="text-primary w-6 h-6" />
                     </div>
                     <div>
                        <h2 className="text-xl font-black text-secondary">Chat History</h2>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Real-time Transcription</p>
                     </div>
                  </div>
                  <button onClick={() => setIsHistoryOpen(false)} className="p-3 hover:bg-gray-50 rounded-2xl transition-colors">
                     <MicOff className="w-6 h-6 text-gray-400" />
                  </button>
               </div>

               {/* Chat Body */}
               <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                       <Sparkles className="w-12 h-12 mb-4" />
                       <p className="font-bold">No messages yet. Start a conversation!</p>
                    </div>
                  ) : (
                    messages.filter(m => m.role !== 'system').map((m, i) => (
                       <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i} 
                        className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                       >
                          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 px-2">
                             {m.role === 'user' ? 'You' : 'Voice Assistant'}
                          </span>
                          <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm font-bold leading-relaxed ${
                             m.role === 'user' 
                               ? 'bg-secondary text-white rounded-tr-lg' 
                               : 'bg-gray-50 text-secondary border border-gray-100 rounded-tl-lg'
                          }`}>
                             {m.content}
                          </div>
                       </motion.div>
                    ))
                  )}
                  <div ref={chatEndRef} />
               </div>

               {/* Modal Footer */}
               <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex items-center justify-center">
                  <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                     <ShieldCheck className="w-4 h-4 text-primary" /> Active Session Securely Encrypted
                  </p>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoiceAssistantButton;
