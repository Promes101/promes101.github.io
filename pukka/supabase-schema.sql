-- PUKKA - schema para Supabase
-- Execute este ficheiro no SQL Editor do seu projeto.
--
-- Estrategia do prototipo: uma linha por utilizador com todos os dados
-- (JSON). Simples de migrar do localStorage; sem merges por registo.
-- A seguranca fica a cargo do Row Level Security (RLS): cada conta so
-- consegue ler e escrever a propria linha.

create table if not exists public.pukka_dados (
    user_id uuid primary key references auth.users (id) on delete cascade,
    dados jsonb not null default '{}'::jsonb,
    atualizado_em timestamptz not null default now()
);

alter table public.pukka_dados enable row level security;

drop policy if exists "pukka_ler_proprio" on public.pukka_dados;
create policy "pukka_ler_proprio" on public.pukka_dados
    for select
    using (auth.uid() = user_id);

drop policy if exists "pukka_inserir_proprio" on public.pukka_dados;
create policy "pukka_inserir_proprio" on public.pukka_dados
    for insert
    with check (auth.uid() = user_id);

drop policy if exists "pukka_atualizar_proprio" on public.pukka_dados;
create policy "pukka_atualizar_proprio" on public.pukka_dados
    for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

drop policy if exists "pukka_apagar_proprio" on public.pukka_dados;
create policy "pukka_apagar_proprio" on public.pukka_dados
    for delete
    using (auth.uid() = user_id);

-- Opcional: manter "atualizado_em" sempre correto no servidor.
create or replace function public.pukka_tocar_atualizado_em()
returns trigger
language plpgsql
as $$
begin
    new.atualizado_em = now();
    return new;
end;
$$;

drop trigger if exists pukka_atualizado_em on public.pukka_dados;
create trigger pukka_atualizado_em
    before insert or update on public.pukka_dados
    for each row
    execute function public.pukka_tocar_atualizado_em();
