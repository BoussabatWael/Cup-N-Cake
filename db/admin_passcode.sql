-- ============================================================
--  Cup N Cake — admin section-lock code
--  Adds settings.admin_passcode, which gates the sensitive
--  sections (Commandes du jour, Clôture, Historique, Paramètres).
--  The Caisse stays open so a waiter can keep taking orders.
--
--  Run once in Supabase dashboard → SQL Editor.
-- ============================================================

-- 1) Add the column (safe to re-run).
alter table public.settings
  add column if not exists admin_passcode text;

-- 2) (Optional) Set / change the code directly from the database.
--    The app stores an unsalted SHA-256 hex, so the DB must store the same.
--    pgcrypto provides digest(); enable it once:
create extension if not exists pgcrypto;

--    Then set the code (replace 1234 with the desired code):
-- update public.settings
--   set admin_passcode = encode(digest('1234', 'sha256'), 'hex')
--   where id = 1;

-- 3) (Optional) Remove protection entirely — sections become open again:
-- update public.settings set admin_passcode = null where id = 1;

-- Note: the admin can also set/change this code in-app under Paramètres.
