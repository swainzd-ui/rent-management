# RentManager Web App

A lightweight, modular rent tracking system built with React, Tailwind CSS, and Supabase.

## 🚀 Features
- **Multi-House Management:** Manage multiple properties and houses.
- **Authentication:** Secure Login/Signup via Supabase.
- **Tenant Management:** Assign tenants to specific rooms within a house.
- **Rent Tracking:** Record monthly payments and track specific payment dates.
- **Dark Mode:** Seamlessly switch between light and dark themes.
- **Dashboard:** Overview of key metrics grouped by house.

## 🛠️ Tech Stack
- **Frontend:** React (Vite, TypeScript)
- **Styling:** Tailwind CSS 4
- **Database/Auth:** Supabase
- **Icons:** Heroicons

## 📦 Setup Instructions

### 1. Prerequisites
- Node.js installed.
- A Supabase account and project.

### 2. Database Setup (Full Schema Reset)
Run the following consolidated SQL script in your Supabase SQL Editor. This will enable necessary extensions, drop existing tables to clear old data, recreate the schema, and set up security policies in one go.

```sql
-- ENABLE EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CLEANUP: Drop existing tables if they exist
DROP TABLE IF EXISTS rents CASCADE;
DROP TABLE IF EXISTS tenants CASCADE;
DROP TABLE IF EXISTS houses CASCADE;

-- 1. HOUSES TABLE
CREATE TABLE houses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TENANTS TABLE
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  house_id UUID REFERENCES houses(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  room_number TEXT,
  rent_amount NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. RENTS TABLE
CREATE TABLE rents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  month TEXT NOT NULL, -- UI maps this to 'paid_for_month'
  amount_paid NUMERIC DEFAULT 0,
  payment_date DATE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('paid', 'pending')),
  type TEXT DEFAULT 'rent' CHECK (type IN ('rent', 'advance')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. SECURITY (RLS)
ALTER TABLE houses ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE rents ENABLE ROW LEVEL SECURITY;

-- 5. POLICIES
CREATE POLICY "Users can manage their own houses" ON houses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own tenants" ON tenants FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own rents" ON rents FOR ALL USING (auth.uid() = user_id);
```

### 4. Optional: Manual Data Import (Seed)
If you want to manually load your existing records into the database in one go, you can use the following script in the Supabase SQL Editor. **Note:** Ensure you have signed up in the app at least once so a user exists in the system.

```sql
DO $$
DECLARE
  v_user_id UUID;
  v_house_id UUID;
  v_suresh_id UUID;
  v_surya_id UUID;
  v_bimal_id UUID;
BEGIN
  -- 1. Get the first user ID
  SELECT id INTO v_user_id FROM auth.users LIMIT 1;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No user found. Please sign up in the app first.';
  END IF;

  -- 2. Create House
  INSERT INTO houses (user_id, name, address, created_at)
  VALUES (v_user_id, 'HOUSE BBR', 'Bhubaneswar', now())
  RETURNING id INTO v_house_id;

  -- 3. Create Tenants
  INSERT INTO tenants (user_id, house_id, name, room_number, rent_amount, created_at)
  VALUES (v_user_id, v_house_id, 'Suresh Dash', 'Ground Floor', 14000, now())
  RETURNING id INTO v_suresh_id;

  INSERT INTO tenants (user_id, house_id, name, room_number, rent_amount, created_at)
  VALUES (v_user_id, v_house_id, 'Surya Narayana', '1st Floor', 6000, now())
  RETURNING id INTO v_surya_id;

  INSERT INTO tenants (user_id, house_id, name, room_number, rent_amount, created_at)
  VALUES (v_user_id, v_house_id, 'Bimal Kumar', 'Shop', 4300, now())
  RETURNING id INTO v_bimal_id;

  -- 4. Create Rent Records
  -- Suresh Dash
  INSERT INTO rents (user_id, tenant_id, month, payment_date, amount_paid, status, type) VALUES
  (v_user_id, v_suresh_id, '2026-04', '2026-04-02', 14000, 'paid', 'rent'),
  (v_user_id, v_suresh_id, '2026-02', '2026-02-21', 5000, 'paid', 'rent');

  -- Surya Narayana
  INSERT INTO rents (user_id, tenant_id, month, payment_date, amount_paid, status, type) VALUES
  (v_user_id, v_surya_id, '2026-04', '2026-04-20', 6000, 'paid', 'rent'),
  (v_user_id, v_surya_id, '2026-03', '2026-03-08', 3000, 'paid', 'rent'),
  (v_user_id, v_surya_id, '2026-01', '2026-01-23', 3000, 'paid', 'rent');

  -- Bimal Kumar
  INSERT INTO rents (user_id, tenant_id, month, payment_date, amount_paid, status, type) VALUES
  (v_user_id, v_bimal_id, '2026-04', '2026-04-20', 4300, 'paid', 'rent'),
  (v_user_id, v_bimal_id, '2026-03', '2026-03-20', 4300, 'paid', 'rent'),
  (v_user_id, v_bimal_id, '2026-02', '2026-02-19', 4300, 'paid', 'rent'),
  (v_user_id, v_bimal_id, '2026-01', '2026-01-18', 4300, 'paid', 'rent'),
  (v_user_id, v_bimal_id, '2025-12', '2025-12-19', 4300, 'paid', 'rent'),
  (v_user_id, v_bimal_id, '2025-11', '2025-11-18', 4300, 'paid', 'rent');

END $$;
```
