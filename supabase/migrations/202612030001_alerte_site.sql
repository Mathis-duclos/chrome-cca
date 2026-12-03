begin;

create table public.alerte_site (
    id smallint primary key check (id = 1),
    titre text not null check (char_length(btrim(titre)) between 1 and 100),
    message text not null check (char_length(btrim(message)) between 1 and 500)
);

insert into public.alerte_site (id, titre, message)
values (1, 'Signal anormal détecté', 'L’équipe au sol analyse le signal.');

alter table public.alerte_site enable row level security;

revoke all on public.alerte_site from public, anon, authenticated;
grant select on public.alerte_site to anon, authenticated;
grant update (titre, message) on public.alerte_site to authenticated;

create policy "Lire le signal affiché sur le site"
on public.alerte_site for select
to anon, authenticated
using (true);

create policy "Modifier le signal depuis l’administration"
on public.alerte_site for update
to authenticated
using ((select auth.uid()) = 'c1efb660-f798-4273-9304-c72e9321aa92'::uuid)
with check ((select auth.uid()) = 'c1efb660-f798-4273-9304-c72e9321aa92'::uuid);

commit;
