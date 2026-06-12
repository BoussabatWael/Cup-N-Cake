-- ============================================================
--  Cup N Cake — RESET test data (fresh start)
--  Wipes all orders, order lines and daily closings.
--  KEEPS the menu (menu_items) and settings.
--  Run in Supabase dashboard → SQL Editor → New query → Run.
-- ============================================================
truncate table public.order_items, public.orders, public.day_closings restart identity cascade;
