# Test Scripts

## test-scraper.ts

Comprehensive test script that:
1. ✅ Runs the product scraper MCP tool
2. ✅ Logs all results
3. ✅ Saves exactly 10 products to Supabase
4. ✅ Verifies they were saved correctly

## How to Run

### Using ts-node (as requested)

```bash
ts-node scripts/test-scraper.ts
```

Or with npm script:

```bash
npm run test:scraper:tsnode
```

### Using tsx (faster, already installed)

```bash
npx tsx scripts/test-scraper.ts
```

Or with npm script:

```bash
npm run test:scraper
```

## Prerequisites

1. **Environment Variables**: Make sure `.env.local` exists with:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

2. **Database Schema**: Run the schema in Supabase (see `SETUP.md`)

## What the Script Does

### Step 1: Scrape Products
- Fetches products from Lenny's Lightning Round
- Parses HTML table
- Logs scraping results

### Step 2: Select 10 Products
- Takes first 10 products from scraped results
- Logs which products will be saved

### Step 3: Save to Supabase
- Creates/updates guests
- Creates/updates products
- Creates product reviews
- Logs save results

### Step 4: Verify in Supabase
- Queries database for each saved product
- Verifies product exists
- Verifies guest exists
- Verifies review linking them exists
- Shows detailed verification results

## Expected Output

```
🚀 Starting product scraper test with Supabase verification...

📡 Step 1: Scraping products from Lenny's Lightning Round...
✅ Scraping completed!
   Total products scraped: 25
   Pages scraped: 1
   Errors: 0

📦 Step 2: Selected 10 products to save:
   1. Product Name (by Guest Name)
   ...

💾 Step 3: Saving products to Supabase...
✅ Save completed!
   Reviews created: 10
   Guests created: 3
   Errors: 0

🔍 Step 4: Verifying products in Supabase...
   Verifying: Product Name (by Guest Name)
   ✅ Verified - Product ID: xxx, Review ID: yyy
   ...

============================================================
📊 VERIFICATION SUMMARY
============================================================

   Total products tested: 10
   ✅ Verified successfully: 10
   ❌ Failed verification: 0

✅ ALL PRODUCTS VERIFIED SUCCESSFULLY!
============================================================
```

## Troubleshooting

### "Missing Supabase environment variables"
- Check `.env.local` exists
- Verify variables are set correctly
- Restart terminal after creating `.env.local`

### "Product not found" during verification
- Product may not have been saved correctly
- Check Supabase logs for errors
- Verify database schema is correct

### "Review not found" during verification
- Review creation may have failed
- Check for duplicate constraints
- Verify guest and product IDs are correct

## Exit Codes

- `0`: All products verified successfully
- `1`: Some or all verifications failed

Useful for CI/CD pipelines:

```bash
ts-node scripts/test-scraper.ts && echo "All tests passed!"
```


