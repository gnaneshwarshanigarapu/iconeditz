-- Extend the existing CMS table in place. `content` remains JSONB so all
-- legacy section payloads continue to work without a data rewrite.
alter table public.page_content
  add column if not exists content_key text,
  add column if not exists content_type text not null default 'json',
  add column if not exists is_visible boolean not null default true;

-- Legacy records are retained exactly as-is; these metadata values make their
-- canonical identity explicit for new clients and admin tooling.
update public.page_content
set content_key = lower(regexp_replace(section, '[^a-zA-Z0-9]+', '-', 'g'))
where content_key is null;

update public.page_content
set is_visible = coalesce((content ->> 'visible')::boolean, true)
where content ? 'visible';

alter table public.page_content alter column content_key set not null;
alter table public.page_content drop constraint if exists page_content_content_type_check;
alter table public.page_content add constraint page_content_content_type_check check (content_type in ('text','textarea','rich_text','image','video','url','number','boolean','json'));
create index if not exists page_content_page_visible_order_idx on public.page_content(page, is_visible, sort_order) where deleted_at is null;

comment on column public.page_content.content_key is 'Canonical lowercase section identifier; legacy section remains the compatibility key.';
