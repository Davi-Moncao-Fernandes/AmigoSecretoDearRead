-- ============================================================================
-- Amigo Secreto (Clube do Livro Online) — Schema PostgreSQL + RLS + RPCs
-- Cole este arquivo inteiro no SQL Editor do Supabase e clique em "Run".
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tabelas
-- ----------------------------------------------------------------------------

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null check (char_length(trim(name)) > 0),
  reveal_date date not null,
  reveal_time text not null default '',
  suggested_value text not null default '',
  rules text not null default '',
  organizer_id uuid not null references auth.users(id) on delete cascade,
  drawn_at timestamptz null,
  created_at timestamptz not null default now()
);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) > 0),
  gift_hints text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table public.restrictions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  giver_id uuid not null references public.participants(id) on delete cascade,
  blocked_receiver_id uuid not null references public.participants(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (group_id, giver_id, blocked_receiver_id),
  check (giver_id <> blocked_receiver_id)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  giver_id uuid not null references public.participants(id) on delete cascade,
  giver_user_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references public.participants(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (group_id, giver_id),
  unique (group_id, receiver_id),
  check (giver_id <> receiver_id)
);

-- Índices para consultas rápidas
create index idx_groups_organizer_id on public.groups(organizer_id);
create index idx_participants_group_id on public.participants(group_id);
create index idx_participants_user_id on public.participants(user_id);
create index idx_restrictions_group_id on public.restrictions(group_id);
create index idx_matches_group_id on public.matches(group_id);
create index idx_matches_giver_user_id on public.matches(giver_user_id);

-- Trigger para atualizar updated_at em participants
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_participants_updated_at
  before update on public.participants
  for each row
  execute function public.handle_updated_at();

-- Trigger para impedir alteração de group_id ou user_id em participants
create or replace function public.prevent_participant_immutable_changes()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.group_id <> old.group_id or new.user_id <> old.user_id then
    raise exception 'IMMUTABLE_PARTICIPANT_FIELDS';
  end if;
  return new;
end;
$$;

create trigger trg_participants_immutable_fields
  before update on public.participants
  for each row
  execute function public.prevent_participant_immutable_changes();

-- ----------------------------------------------------------------------------
-- 2. Funções auxiliares de autorização (SECURITY DEFINER sem recursão de RLS)
-- ----------------------------------------------------------------------------

create or replace function public.is_group_organizer(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.groups g
    where g.id = p_group_id
      and g.organizer_id = auth.uid()
  );
$$;

create or replace function public.is_group_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.participants p
    where p.group_id = p_group_id
      and p.user_id = auth.uid()
  );
$$;

create or replace function public.is_group_open(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.groups g
    where g.id = p_group_id
      and g.drawn_at is null
  );
$$;

create or replace function public.participant_belongs_to_group(
  p_participant_id uuid,
  p_group_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.participants p
    where p.id = p_participant_id
      and p.group_id = p_group_id
  );
$$;

revoke all on function public.is_group_organizer(uuid) from public, anon;
grant execute on function public.is_group_organizer(uuid) to authenticated, service_role;

revoke all on function public.is_group_member(uuid) from public, anon;
grant execute on function public.is_group_member(uuid) to authenticated, service_role;

revoke all on function public.is_group_open(uuid) from public, anon;
grant execute on function public.is_group_open(uuid) to authenticated, service_role;

revoke all on function public.participant_belongs_to_group(uuid, uuid) from public, anon;
grant execute on function public.participant_belongs_to_group(uuid, uuid) to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. RPC pública segura para página de convite (/entrar/[codigo])
--    Expõe apenas os metadados do convite, nunca a lista de participantes.
-- ----------------------------------------------------------------------------

create or replace function public.get_group_invite_info(p_code text)
returns table (
  id uuid,
  code text,
  name text,
  reveal_date date,
  reveal_time text,
  suggested_value text,
  rules text,
  is_drawn boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    g.id,
    g.code,
    g.name,
    g.reveal_date,
    g.reveal_time,
    g.suggested_value,
    g.rules,
    (g.drawn_at is not null) as is_drawn
  from public.groups g
  where upper(g.code) = upper(trim(p_code))
  limit 1;
$$;

grant execute on function public.get_group_invite_info(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.groups enable row level security;
alter table public.participants enable row level security;
alter table public.restrictions enable row level security;
alter table public.matches enable row level security;

-- ---- groups ----
create policy "groups_select_organizer_or_member"
  on public.groups
  for select
  to authenticated
  using (
    organizer_id = auth.uid()
    or public.is_group_member(id)
  );

create policy "groups_insert_organizer"
  on public.groups
  for insert
  to authenticated
  with check (organizer_id = auth.uid());

create policy "groups_update_organizer_before_draw"
  on public.groups
  for update
  to authenticated
  using (organizer_id = auth.uid() and drawn_at is null)
  with check (organizer_id = auth.uid() and drawn_at is null);

create policy "groups_delete_organizer"
  on public.groups
  for delete
  to authenticated
  using (organizer_id = auth.uid());

-- ---- participants ----
create policy "participants_select_group_members_or_organizer"
  on public.participants
  for select
  to authenticated
  using (
    public.is_group_organizer(group_id)
    or public.is_group_member(group_id)
  );

create policy "participants_insert_self_when_open"
  on public.participants
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.is_group_open(group_id)
  );

create policy "participants_update_own_hints_before_draw"
  on public.participants
  for update
  to authenticated
  using (
    user_id = auth.uid()
    and public.is_group_open(group_id)
  )
  with check (
    user_id = auth.uid()
    and public.is_group_open(group_id)
  );

create policy "participants_delete_organizer_before_draw"
  on public.participants
  for delete
  to authenticated
  using (
    public.is_group_organizer(group_id)
    and public.is_group_open(group_id)
    and user_id <> auth.uid()
  );

-- ---- restrictions (visível e gerenciável apenas pelo organizador) ----
create policy "restrictions_select_organizer"
  on public.restrictions
  for select
  to authenticated
  using (public.is_group_organizer(group_id));

create policy "restrictions_insert_organizer_before_draw"
  on public.restrictions
  for insert
  to authenticated
  with check (
    public.is_group_organizer(group_id)
    and public.is_group_open(group_id)
    and public.participant_belongs_to_group(giver_id, group_id)
    and public.participant_belongs_to_group(blocked_receiver_id, group_id)
  );

create policy "restrictions_delete_organizer_before_draw"
  on public.restrictions
  for delete
  to authenticated
  using (
    public.is_group_organizer(group_id)
    and public.is_group_open(group_id)
  );

-- ---- matches (SIGILO ABSOLUTO) ----
-- Apenas o próprio sorteador lê quem tirou.
-- INSERT, UPDATE e DELETE são bloqueados para todos os clientes (nenhuma política).
create policy "matches_select_only_own_giver"
  on public.matches
  for select
  to authenticated
  using (auth.uid() = giver_user_id);

-- ----------------------------------------------------------------------------
-- 5. RPC atômica do sorteio (executável APENAS por service_role no servidor)
-- ----------------------------------------------------------------------------

create or replace function public.commit_draw(
  p_group_id uuid,
  p_pairs jsonb
)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_drawn_at timestamptz;
  v_participant_count integer;
  v_pair_count integer;
  v_now timestamptz := now();
begin
  -- Trava a linha do grupo para impedir sorteios simultâneos ou clique duplo
  select drawn_at
    into v_drawn_at
    from public.groups
   where id = p_group_id
   for update;

  if not found then
    raise exception 'GROUP_NOT_FOUND';
  end if;

  if v_drawn_at is not null then
    raise exception 'ALREADY_DRAWN';
  end if;

  select count(*)
    into v_participant_count
    from public.participants
   where group_id = p_group_id;

  if v_participant_count < 3 then
    raise exception 'MIN_PARTICIPANTS';
  end if;

  if jsonb_typeof(p_pairs) <> 'array' then
    raise exception 'INVALID_PAIRS';
  end if;

  v_pair_count := jsonb_array_length(p_pairs);

  if v_pair_count <> v_participant_count then
    raise exception 'PAIR_COUNT_MISMATCH';
  end if;

  -- Insere todos os pares em uma única operação protegida pelas constraints UNIQUE/CHECK
  insert into public.matches (group_id, giver_id, giver_user_id, receiver_id)
  select
    p_group_id,
    (elem->>'giver_id')::uuid,
    (elem->>'giver_user_id')::uuid,
    (elem->>'receiver_id')::uuid
  from jsonb_array_elements(p_pairs) as elem;

  update public.groups
     set drawn_at = v_now
   where id = p_group_id;

  return v_now;
end;
$$;

revoke all on function public.commit_draw(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.commit_draw(uuid, jsonb) to service_role;
