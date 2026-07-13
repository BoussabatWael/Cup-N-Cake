-- ============================================================
--  Cup N Cake — database schema (run once in Supabase SQL Editor)
--  Supabase dashboard → SQL Editor → New query → paste → Run
-- ============================================================

-- ---------- Settings (single row) ----------
create table if not exists public.settings (
  id              int primary key default 1,
  shop_name       text not null default 'Cup N Cake',
  receipt_header  text not null default 'Cup N Cake — Café & Gourmandise',
  receipt_footer  text not null default 'Merci & à bientôt !',
  paper_width     text not null default '80mm',   -- '80mm' | '58mm' | 'a4'
  currency        text not null default 'DT',
  default_language text not null default 'fr',     -- 'fr' | 'ar'
  admin_passcode  text,                            -- SHA-256 hex of the section-lock code (null = sections unprotected)
  constraint settings_single_row check (id = 1)
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- ---------- Menu items ----------
create table if not exists public.menu_items (
  id          uuid primary key default gen_random_uuid(),
  category    text not null,                 -- chaud | the | froid | viennoiserie | offre
  name_fr     text not null,
  name_ar     text not null,
  price       integer not null,
  active      boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Orders ----------
create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  business_date date not null default (now() at time zone 'Africa/Tunis')::date,
  total         integer not null default 0,
  note          text,
  printed       boolean not null default false,
  created_by    uuid references auth.users (id)
);
create index if not exists orders_business_date_idx on public.orders (business_date);

-- ---------- Order line items (price/name snapshotted) ----------
create table if not exists public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  menu_item_id  uuid references public.menu_items (id),
  name_fr       text not null,
  name_ar       text not null,
  unit_price    integer not null,
  qty           integer not null default 1,
  line_total    integer not null
);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- ---------- Daily closings (cash reconciliation) ----------
create table if not exists public.day_closings (
  id            uuid primary key default gen_random_uuid(),
  business_date date not null unique,
  total_sales   integer not null,
  order_count   integer not null,
  counted_cash  integer not null,
  difference    integer not null,          -- counted_cash - total_sales
  note          text,
  closed_at     timestamptz not null default now(),
  closed_by     uuid references auth.users (id)
);

-- ============================================================
--  Row Level Security: only logged-in users (i.e. Amine) get access
-- ============================================================
alter table public.settings     enable row level security;
alter table public.menu_items   enable row level security;
alter table public.orders       enable row level security;
alter table public.order_items  enable row level security;
alter table public.day_closings enable row level security;

do $$
declare t text;
begin
  foreach t in array array['settings','menu_items','orders','order_items','day_closings']
  loop
    execute format(
      'drop policy if exists %1$s_authenticated on public.%1$s;', t);
    execute format(
      'create policy %1$s_authenticated on public.%1$s
         for all to authenticated using (true) with check (true);', t);
  end loop;
end $$;

-- ============================================================
--  Seed the menu (prices reflect the 4 confirmed corrections)
-- ============================================================
insert into public.menu_items (category, name_fr, name_ar, price, sort_order) values
  ('chaud',        'Express',              'إكسبريس',            2000, 1),
  ('chaud',        'Capucin',              'كابتشينو',           2500, 2),
  ('chaud',        'Café Crème',           'قهوة كريمة',         2500, 3),
  ('chaud',        'Américain',            'أمريكان',            2500, 4),
  ('chaud',        'Chocolat au Lait',     'شوكولا بالحليب',     2000, 5),
  ('the',          'Thé',                  'شاي',                1500, 1),
  ('the',          'Thé aux cacahouètes',  'شاي بالفول السوداني', 2500, 2),
  ('the',          'Thé aux amandes',      'شاي باللوز',         4000, 3),
  ('froid',        'Eau 1/2L',             'ماء 1/2 لتر',        1000, 1),
  ('froid',        'Eau 1L',               'ماء 1 لتر',          2000, 2),
  ('froid',        'Canette',              'علبة مشروب',         2000, 3),
  ('froid',        'Fraise',               'فراولة',             3000, 4),
  ('froid',        'Lait de Poule',        'حليب بالبيض',        4000, 5),
  ('froid',        'Mojito',               'موهيتو',             5000, 6),
  ('viennoiserie', 'Cake',                 'كيك',                2000, 1),
  ('viennoiserie', 'Croissant',            'كرواسون',            2000, 2),
  ('viennoiserie', 'Pâté',                 'باتيه',              2500, 3),
  ('offre',        'Offre Petit Déjeuner', 'عرض الفطور',         5000, 1)
on conflict do nothing;
