-- ============================================================
-- Darts Growth — Grouping training image uploads (DGC / β)
-- Creates the storage bucket + metadata table required by
-- submitGroupingTrainingImage() in the grouping practice flow.
-- ============================================================

-- ---------- Metadata table ----------
create table if not exists public.grouping_training_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  image_url text not null,
  consent boolean not null default true,
  device_info text,
  analysis_status text not null default 'pending',
  capture_phase text check (capture_phase in ('start', 'end')),
  source text not null default 'dgc',
  check_date date,
  created_at timestamptz not null default now()
);

create index if not exists grouping_training_images_user_id_idx
  on public.grouping_training_images (user_id);

create index if not exists grouping_training_images_check_date_idx
  on public.grouping_training_images (check_date desc);

alter table public.grouping_training_images enable row level security;

do $$ begin
  create policy "grouping_training_images_select_own"
    on public.grouping_training_images
    for select
    using (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "grouping_training_images_insert_own"
    on public.grouping_training_images
    for insert
    with check (auth.uid() = user_id);
exception when duplicate_object then null; end $$;

-- ---------- Storage bucket (private; served via signed/public URL from app) ----------
insert into storage.buckets (id, name, public)
values ('grouping-training-images', 'grouping-training-images', true)
on conflict (id) do nothing;

-- Authenticated users may upload only under their own user_id prefix.
do $$ begin
  create policy "grouping_training_images_storage_read"
    on storage.objects
    for select
    using (bucket_id = 'grouping-training-images');
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "grouping_training_images_storage_insert"
    on storage.objects
    for insert
    with check (
      bucket_id = 'grouping-training-images'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = auth.uid()::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "grouping_training_images_storage_update_own"
    on storage.objects
    for update
    using (
      bucket_id = 'grouping-training-images'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = auth.uid()::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "grouping_training_images_storage_delete_own"
    on storage.objects
    for delete
    using (
      bucket_id = 'grouping-training-images'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = auth.uid()::text
    );
exception when duplicate_object then null; end $$;
