-- Users table is handled by Supabase Auth (auth.users)
-- We can create a public.profiles table to sync with auth.users if needed, 
-- but for simplicity, we'll just link directly to auth.uid() in our tables.

-- Create Orders Table
CREATE TABLE orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'delivering', 'completed', 'cancelled')),
  total_price numeric(10, 2) NOT NULL,
  delivery_address text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Order Items Table (to link orders and items)
CREATE TABLE order_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  item_name text NOT NULL,
  item_id text NOT NULL, -- ID from TheMealDB/DummyJSON
  quantity integer NOT NULL DEFAULT 1,
  price numeric(10, 2) NOT NULL,
  image_url text
);

-- Row Level Security (RLS) Policies

-- Orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Order Items
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own order items"
  ON order_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
    AND orders.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert their own order items"
  ON order_items FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
    AND orders.user_id = auth.uid()
  ));

-- Enable realtime subscriptions for orders
alter publication supabase_realtime add table orders;
