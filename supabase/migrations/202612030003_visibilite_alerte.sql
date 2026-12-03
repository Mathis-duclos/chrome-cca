begin;

alter table public.alerte_site
    add column active boolean not null default true;

grant update (active) on public.alerte_site to authenticated;

commit;
