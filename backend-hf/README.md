# Hugging Face backend for Foreververse

This folder is the backend portion to deploy on Hugging Face Spaces.

## Deploy steps
1. Create a new Hugging Face Space with the "Docker" or "Python" SDK template.
2. Upload the contents of this folder to the Space.
3. Add these secrets in the Space settings:
   - SUPABASE_URL
   - SUPABASE_ANON_KEY
   - SUPABASE_BUCKET (default: media)
4. Start the app with:
   - `uvicorn main:app --host 0.0.0.0 --port 7860`

## Supabase setup
Create a table named `app_settings` with these columns:
- key text primary key
- value jsonb

Then make sure the Space can read/write that table through the Supabase anon key.

This backend exposes the same API routes the frontend expects:
- GET /api/db
- POST /api/db/<section>
- POST /api/upload
