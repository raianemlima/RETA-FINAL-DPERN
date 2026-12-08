-- Trilhas Inteligentes do cronograma: os passos de cada trilha ("PASSO 1 | Doutrina"…) que o aluno já fez.
-- "trilha" é o cronograma + o título da trilha no Word ("4h-direito-constitucional"): a ordem dos passos muda entre
-- os cronogramas de 3h, 4h e 6h, então cada um tem a sua marcação.
create table if not exists public.trilha_passos (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  trilha text not null check (trilha ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(trilha) <= 80),
  passo integer not null check (passo between 1 and 200),
  feito_em timestamptz not null default now(),
  primary key (user_id, trilha, passo)
);
alter table public.trilha_passos enable row level security;
create policy trilha_passos_own on public.trilha_passos for all
  using (user_id = (select auth.uid()) and (select public.is_active_student()))
  with check (user_id = (select auth.uid()) and (select public.is_active_student()));
