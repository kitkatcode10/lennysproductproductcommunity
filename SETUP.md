# Supabase Setup Guide

## Step 1: Create a Free Supabase Project

1. **Go to Supabase**: Visit [https://supabase.com](https://supabase.com)

2. **Sign Up/Login**: 
   - Click "Start your project" or "Sign in"
   - Sign up with GitHub, Google, or email

3. **Create New Project**:
   - Click "New Project" button
   - Fill in the project details:
     - **Name**: `lennys-product-taste-community` (or your preferred name)
     - **Database Password**: Create a strong password (save this securely!)
     - **Region**: Choose the closest region to your users
     - **Pricing Plan**: Select "Free" tier
   - Click "Create new project"
   - Wait 2-3 minutes for the project to be provisioned

## Step 2: Run the Schema in Supabase SQL Editor

1. **Open SQL Editor**:
   - In your Supabase dashboard, click "SQL Editor" in the left sidebar
   - Click "New query"

2. **Copy and Paste Schema**:
   - Open `src/lib/supabase-schema.sql` in your project
   - Copy the entire contents (Ctrl+A, Ctrl+C)
   - Paste into the Supabase SQL Editor

3. **Run the Schema**:
   - Click "Run" button (or press Ctrl+Enter)
   - Wait for execution to complete
   - You should see "Success. No rows returned" or similar success message

4. **Verify Tables**:
   - Click "Table Editor" in the left sidebar
   - You should see all 9 tables created:
     - `guests`
     - `episodes`
     - `products`
     - `product_reviews`
     - `taste_signals`
     - `product_taste_signals`
     - `guest_taste_profiles`
     - `gift_guides`
     - `product_gift_guide_links`

## Step 3: Get Your Supabase Credentials

1. **Go to Project Settings**:
   - Click the gear icon (⚙️) in the left sidebar
   - Click "API" under "Project Settings"

2. **Copy Your Credentials**:
   - **Project URL**: Found under "Project URL" section
     - Looks like: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon/public key**: Found under "Project API keys" → "anon" → "public"
     - This is your `SUPABASE_ANON_KEY`
     - Click the eye icon to reveal it, then copy

3. **Save These Values**: You'll need them for the next step

## Step 4: Set Up Environment Variables in Next.js

1. **Create `.env.local` file**:
   - In your project root, create a file named `.env.local`
   - Add the following (replace with your actual values):

```env
# Next.js browser/client-side variables (required for Next.js)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Node.js script variables (for test scripts, MCP tools, etc.)
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

2. **Important Notes**:
   - The `NEXT_PUBLIC_` prefix is required for Next.js to expose these to the browser
   - The non-prefixed versions (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) are used by Node.js scripts
   - The code checks for both formats, so you can use either or both
   - Never commit `.env.local` to git (it should already be in `.gitignore`)
   - Restart your Next.js dev server after creating/updating `.env.local`

## Step 5: Install Supabase Client Package

Run this command in your terminal:

```bash
npm install @supabase/supabase-js
```

## Step 6: Verify Setup

1. **Restart your dev server**:
   ```bash
   npm run dev
   ```

2. **Test the connection** (optional):
   - You can test the connection by importing the client in a component
   - The client helper file is already created at `src/lib/supabase.ts`

## Troubleshooting

- **Schema errors**: Make sure you're running the entire schema file, not just parts
- **Connection errors**: Verify your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct
- **Missing tables**: Check the SQL Editor for any error messages
- **Environment variables not working**: Make sure to restart your Next.js dev server after creating `.env.local`

