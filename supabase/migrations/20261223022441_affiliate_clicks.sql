-- Keep only daily totals. A campaign can be edited or paused without moving past clicks.
create table private.affiliate_clicks (
  click_day date not null,
  program text not null,
  place_id bigint not null references public.places(id),
  clicks bigint not null check (clicks > 0),
  primary key (click_day, program, place_id)
);
create index affiliate_clicks_place on private.affiliate_clicks(place_id);
alter table private.affiliate_clicks enable row level security;
revoke all on private.affiliate_clicks from public, anon, authenticated;
grant select on private.affiliate_clicks to authenticated;
create policy "active administrators read click totals" on private.affiliate_clicks
  for select to authenticated using ((select private.is_admin()));

-- Only the anonymous catalogue client increments counts. The caller cannot supply
-- a date, click count, private campaign identifier or arbitrary destination URL.
create function private.record_affiliate_click(p_slug text, p_program text)
returns void language sql volatile security definer set search_path = ''
as $$
  insert into private.affiliate_clicks as totals (click_day, program, place_id, clicks)
  select (now() at time zone 'Asia/Phnom_Penh')::date, p_program, p.id, 1
  from public.places p
  where auth.uid() is null and p.slug = p_slug
    and p.slug not in ('prasat-preah-vihear', 'ta-moan-thom')
    and exists (
      select from private.destination_credits(p_slug) c
      where c.kind = 'affiliate' and c.affiliate_program = p_program
    )
  on conflict (click_day, program, place_id) do update set clicks = totals.clicks + 1;
$$;
revoke all on function private.record_affiliate_click(text, text) from public, anon, authenticated;
grant execute on function private.record_affiliate_click(text, text) to anon;

create function public.record_affiliate_click(p_slug text, p_program text)
returns void language sql volatile security invoker set search_path = ''
begin atomic
  select private.record_affiliate_click(p_slug, p_program);
end;
revoke all on function public.record_affiliate_click(text, text) from public, anon, authenticated;
grant execute on function public.record_affiliate_click(text, text) to anon;

-- Rank the full data set before applying a limit so the REST row cap never skews totals.
-- An optional partner filter narrows just the destination ranking.
create function public.affiliate_click_report(p_days integer, p_program text default null)
returns table (category text, label text, clicks bigint)
language sql stable security invoker set search_path = ''
begin atomic
  with period as (
    select a.program, a.place_id, sum(a.clicks)::bigint as clicks
    from private.affiliate_clicks a
    where p_days in (0, 1, 7, 30, 90)
      and a.click_day <= (now() at time zone 'Asia/Phnom_Penh')::date
      and (p_days = 0 or a.click_day > (now() at time zone 'Asia/Phnom_Penh')::date - p_days)
    group by a.program, a.place_id
  ), partners as (
    select s.program as label, sum(s.clicks)::bigint as clicks
    from period s group by s.program
  ), destinations as (
    select p.name_en as label, sum(s.clicks)::bigint as clicks
    from period s join public.places p on p.id = s.place_id
    where p_program is null or s.program = p_program
    group by s.place_id, p.name_en
    order by clicks desc, p.name_en, s.place_id
    limit 10
  )
  select 'partner'::text as category, a.label, a.clicks from partners a
  union all
  select 'destination'::text, d.label, d.clicks from destinations d
  order by category, clicks desc, label;
end;
revoke all on function public.affiliate_click_report(integer, text) from public, anon, authenticated;
grant execute on function public.affiliate_click_report(integer, text) to authenticated;
