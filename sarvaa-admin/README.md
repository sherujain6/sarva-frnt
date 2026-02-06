# Sarvaa Admin (Backend + Portal)

This is the standalone backend and admin portal for Sarvaa. It lets a non-technical user manage categories, products, stock, and pricing.

## Features
- Categories CRUD
- Products CRUD
- Stock status (in stock / sold out)
- Two pricing modes per product:
  - Direct MRP
  - Weight + Making % (auto recalculated with silver price)
- Global silver price per gram
- Image upload support

## Run
```bash
cd /home/khushjain/website/sarvaa-admin
npm install
npm run dev
```

Open:
- Admin portal: `http://localhost:4000`
- API base: `http://localhost:4000/api`

## Pricing Logic
- Direct MRP: uses the entered MRP as final price.
- Weight + Making %:
  - `price = weight_g * silver_price_per_gram * (1 + making_charge_pct/100)`

Updating silver price automatically changes the computed price for all weight-based products.

## API (for frontend integration)
- `GET /api/settings`
- `GET /api/categories`
- `GET /api/products?category=CategoryName&in_stock=1`
- `GET /api/products/:slug`

## Data Storage
### Supabase (recommended)
1. Create a Supabase project.
2. Run the SQL in `sarvaa-admin/supabase/schema.sql` inside Supabase SQL editor.
3. Create a public Storage bucket (default: `sarvaa-images`).
4. Create `.env` in `sarvaa-admin`:
```
SUPABASE_URL=your-project-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_BUCKET=sarvaa-images
```
When these env vars exist, the backend uses Supabase for both database and image uploads.

### Local fallback (no Supabase env set)
- JSON DB stored in: `sarvaa-admin/data/sarvaa.json`
- Uploaded images stored in: `sarvaa-admin/public/uploads`

## Import Existing Assets
Visit `http://localhost:4000/import` and click **Run Import** to auto-create products from your local folders:
- Bracelet
- Kada
- Necklace
- Pendant
- Pendants with tops
- Tops

### Import Limit
By default, import uploads **5 images per category**. You can change this with:
```
IMPORT_LIMIT=5
```

### Supabase Import Note
If Supabase env vars are set, the import will upload images to Supabase Storage and
store the public URLs in the database. If not set, it uses `/media/library/...` paths.
