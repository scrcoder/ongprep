create table if not exists public.courses (
  slug text primary key,
  title text not null,
  category text not null check (category in ('API', 'AMPP', 'NCCER')),
  stripe_price_id text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_slug text not null references public.courses (slug),
  stripe_checkout_session_id text not null unique,
  purchased_at timestamptz not null default now(),
  unique (user_id, course_slug)
);

create index if not exists course_enrollments_user_id_idx
  on public.course_enrollments (user_id);

alter table public.courses enable row level security;
alter table public.course_enrollments enable row level security;

revoke all on public.courses from anon, authenticated;
revoke all on public.course_enrollments from anon;
revoke insert, update, delete on public.course_enrollments from authenticated;
grant select on public.course_enrollments to authenticated;
grant all on public.courses, public.course_enrollments to service_role;

create policy "Learners can read their own enrollments"
  on public.course_enrollments
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

insert into public.courses (slug, title, category) values
  ('api-570', 'API 570 - Piping Inspector', 'API'),
  ('api-1169', 'API 1169 - Pipeline Construction Inspector', 'API'),
  ('api-510', 'API 510 - Pressure Vessel Inspector', 'API'),
  ('api-653', 'API 653 - Aboveground Storage Tank Inspector', 'API'),
  ('api-580', 'API 580 - Risk-Based Inspection', 'API'),
  ('api-571', 'API 571 - Damage Mechanisms', 'API'),
  ('api-577', 'API 577 - Welding Inspection and Metallurgy', 'API'),
  ('api-936', 'API 936 - Refractory Personnel', 'API'),
  ('api-1184', 'API 1184 - Pipeline Facility Construction Inspector', 'API'),
  ('ampp-cip1', 'AMPP CIP Level 1 - Coating Inspector', 'AMPP'),
  ('ampp-cip2', 'AMPP CIP Level 2 - Certified Coating Inspector', 'AMPP'),
  ('ampp-cip3', 'AMPP CIP Level 3 - Senior Certified Coating Inspector', 'AMPP'),
  ('ampp-cp1', 'AMPP CP 1 - Cathodic Protection Tester', 'AMPP'),
  ('ampp-cp2', 'AMPP CP 2 - Cathodic Protection Technician', 'AMPP'),
  ('ampp-cp3', 'AMPP CP 3 - Cathodic Protection Technologist', 'AMPP'),
  ('nccer-pipefitting', 'NCCER Pipefitting - Pipefitting Fundamentals', 'NCCER'),
  ('nccer-welding', 'NCCER Welding - Welding Fundamentals', 'NCCER'),
  ('nccer-electrical', 'NCCER Electrical - Electrical Fundamentals', 'NCCER'),
  ('nccer-millwright', 'NCCER Millwright - Industrial Maintenance', 'NCCER'),
  ('nccer-rigging', 'NCCER Rigging - Rigging Fundamentals', 'NCCER'),
  ('nccer-instrumentation', 'NCCER Instrumentation - Instrumentation Fundamentals', 'NCCER')
on conflict (slug) do update
set title = excluded.title,
    category = excluded.category;
