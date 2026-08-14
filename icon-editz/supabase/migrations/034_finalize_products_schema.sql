-- Final products cleanup.  The canonical paid-download field is the existing
-- `zip_path`; it contains all production private-download URLs.  Do not add a
-- second download_url column.
--
-- payment_link_url/payment_link_id are canonical.  Legacy fields are read only
-- when they already exist, then copied into canonical fields without creating
-- more duplicate columns or overwriting a non-empty canonical value.

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS main_image text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS benefits jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS gallery_layout text NOT NULL DEFAULT 'three-card-grid';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS video_type text NOT NULL DEFAULT 'none';
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS video_thumbnail_url text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS before_image text;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS after_image text;

DO $$
DECLARE
  url_sources text[] := ARRAY[]::text[];
  id_sources text[] := ARRAY[]::text[];
  download_sources text[] := ARRAY[]::text[];
  candidate text;
BEGIN
  FOREACH candidate IN ARRAY ARRAY['payment_link', 'razorpay_payment_link_url', 'razorpay_payment_url', 'payment_url'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'products' AND column_name = candidate) THEN
      url_sources := array_append(url_sources, format('nullif(btrim(%I), '''')', candidate));
    END IF;
  END LOOP;
  IF array_length(url_sources, 1) IS NOT NULL THEN
    EXECUTE format('UPDATE public.products SET payment_link_url = COALESCE(NULLIF(btrim(payment_link_url), ''''), %s) WHERE NULLIF(btrim(payment_link_url), '''') IS NULL', array_to_string(url_sources, ', '));
  END IF;

  FOREACH candidate IN ARRAY ARRAY['razorpay_payment_link_id'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'products' AND column_name = candidate) THEN
      id_sources := array_append(id_sources, format('nullif(btrim(%I), '''')', candidate));
    END IF;
  END LOOP;
  IF array_length(id_sources, 1) IS NOT NULL THEN
    EXECUTE format('UPDATE public.products SET payment_link_id = COALESCE(NULLIF(btrim(payment_link_id), ''''), %s) WHERE NULLIF(btrim(payment_link_id), '''') IS NULL', array_to_string(id_sources, ', '));
  END IF;

  FOREACH candidate IN ARRAY ARRAY['download_url', 'drive_url', 'google_drive_url', 'google_drive_link'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'products' AND column_name = candidate) THEN
      download_sources := array_append(download_sources, format('nullif(btrim(%I), '''')', candidate));
    END IF;
  END LOOP;
  IF array_length(download_sources, 1) IS NOT NULL THEN
    EXECUTE format('UPDATE public.products SET zip_path = COALESCE(NULLIF(btrim(zip_path), ''''), %s) WHERE NULLIF(btrim(zip_path), '''') IS NULL', array_to_string(download_sources, ', '));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS products_slug_active_idx ON public.products (slug) WHERE deleted_at IS NULL;
NOTIFY pgrst, 'reload schema';
