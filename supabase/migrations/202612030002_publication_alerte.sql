begin;

alter table public.alerte_site
    add column publication text check (publication in ('confidentiel', 'public'));

grant update (publication) on public.alerte_site to authenticated;

commit;
