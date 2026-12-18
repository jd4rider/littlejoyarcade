-- Anonymous visitors never get a direct read or write grant. The Edge Function
-- records a single increment using its server-side role.
create table public.site_pageview_daily (
  day date not null,
  area text not null check (area in ('arcade', 'game', 'devlog')),
  views bigint not null check (views > 0),
  primary key (day, area)
);

alter table public.site_pageview_daily enable row level security;
revoke all on public.site_pageview_daily from public, anon, authenticated;
grant select on public.site_pageview_daily to authenticated;
grant select, insert, update on public.site_pageview_daily to service_role;

create policy "Arcade admins read pageview totals"
  on public.site_pageview_daily for select to authenticated
  using ((select public.is_admin()));

create function public.increment_site_pageview(view_area text)
returns void language sql security invoker set search_path = ''
as $$
  insert into public.site_pageview_daily (day, area, views)
  values ((pg_catalog.now() at time zone 'UTC')::date, view_area, 1)
  on conflict (day, area)
  do update set views = public.site_pageview_daily.views + 1
  where public.site_pageview_daily.views < 1000000;
$$;
revoke all on function public.increment_site_pageview(text) from public, anon, authenticated;
grant execute on function public.increment_site_pageview(text) to service_role;

create function public.site_pageview_summary()
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select case when (select public.is_admin()) then
    pg_catalog.jsonb_build_object(
      'total', coalesce(pg_catalog.sum(views), 0),
      'devlog', coalesce(pg_catalog.sum(views) filter (where area = 'devlog'), 0),
      'game', coalesce(pg_catalog.sum(views) filter (where area = 'game'), 0)
    )
  else null end
  from public.site_pageview_daily
  where day >= (pg_catalog.now() at time zone 'UTC')::date - 29;
$$;
revoke all on function public.site_pageview_summary() from public, anon, authenticated;
grant execute on function public.site_pageview_summary() to authenticated;
