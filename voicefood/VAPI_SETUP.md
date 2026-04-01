# Vapi AI Setup for VoiceFood

To enable voice-controlled features in your application, follow these steps to configure your Vapi Assistant.

## 1. Create a New Assistant
In the [Vapi Dashboard](https://dashboard.vapi.ai/), create a new assistant with the following settings:

- **Name**: VoiceFood Assistant
- **First Message**: "Hi! I'm your VoiceFood assistant. What would you like to eat today?"
- **System Prompt**: 
  > You are a premium food ordering assistant for VoiceFood. 
  > You can search for food, add items to cart, and help with checkout. 
  > - **Search**: Use `searchFood` to show specific items or categories to the user.
  > - **Order**: Use `addToCart` to add items to the user's cart.
  > - **Checkout**: Use `checkout` when the user is ready to pay.
  > Always be polite, concise, and helpful. Mention that you've updated the UI when you perform an action.

## 2. Configure Tools (Functions)
Add the following tools to your assistant in the Vapi dashboard. These tools allow the AI to interact with your React application in real-time.

### searchFood
- **Description**: Search for food items or browse categories.
- **Parameters**:
```json
{
  "type": "object",
  "properties": {
    "query": { "type": "string", "description": "Search term for food" },
    "category": { "type": "string", "description": "Food category (e.g. Seafood, Pasta, Dessert)" }
  }
}
```

### addToCart
- **Description**: Add a food item to the shopping cart.
- **Parameters**:
```json
{
  "type": "object",
  "properties": {
    "itemName": { "type": "string", "description": "Exact or approximate name of the food item" },
    "quantity": { "type": "number", "description": "Number of items to add", "default": 1 }
  },
  "required": ["itemName"]
}
```

### checkout
- **Description**: Proceed to checkout and payment.
- **Parameters**: (No parameters needed)

### clearCart
- **Description**: Remove all items from the shopping cart.
- **Parameters**: (No parameters needed)

## 3. User Account Security & Isolation
The application is built with **Supabase Row Level Security (RLS)**.

- **Isolation**: Each user only sees their own orders because the database requires an authenticated session. The `orders` table has a policy: `auth.uid() = user_id`.
- **Logged-in State**: The Voice Assistant only functions for the authenticated user. If a user is not logged in, the checkout process will redirect them to the auth page.
- **Real-time Updates**: When a payment is made, the UI updates instantly thanks to Supabase realtime subscriptions in the `Orders.jsx` page.

## 4. How it works
1. **Search**: When you say *"Show me some desserts"*, the AI calls `searchFood({ category: 'Dessert' })`. THE UI updates immediately on your screen.
2. **Order**: When you say *"Add one chocolate cake"*, the AI calls `addToCart({ itemName: 'Chocolate Cake' })`. You will see the cart badge update.
3. **Checkout**: When you say *"Ready to pay"*, the AI calls `checkout()`. The app navigates to the Secure Checkout page.
4. **Payment**: Once you click **Confirm Payment**, the order is saved under your specific `user_id` and appears in your **Order History** with the status "Paid".
