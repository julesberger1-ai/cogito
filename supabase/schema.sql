-- Cogito : classement partagé (Supabase / PostgreSQL)
-- À exécuter une seule fois : Supabase → SQL Editor → coller ce fichier → Run.
-- Principe de sécurité : la table n'est PAS accessible directement (RLS activé, aucune règle).
-- L'app passe uniquement par deux fonctions : submit_score (écriture, garde le meilleur résultat)
-- et top_scores (lecture du classement, sans jamais exposer les identifiants des appareils).

create table if not exists public.scores (
  player  uuid        not null,                 -- identifiant aléatoire de l'appareil (jamais renvoyé aux autres)
  name    text        not null check (char_length(name) between 1 and 16),
  game    text        not null check (game ~ '^[a-z0-9]{2,12}$'),
  kind    text        not null check (kind in ('day','rec','score','stars')),
  key     text        not null default '' check (char_length(key) <= 40),  -- difficulté (« Expert 9×9 »)
  day     integer     not null default 0,       -- AAAAMMJJ pour kind = 'day', sinon 0
  t       integer     check (t is null or t between 1 and 86400),          -- temps en secondes (plus petit = mieux)
  s       integer     check (s is null or s between 0 and 100000000),      -- score ou étoiles (plus grand = mieux)
  at      timestamptz not null default now(),
  primary key (player, game, kind, key, day)
);
create index if not exists scores_board on public.scores (game, kind, day, key);
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

-- Enregistre un résultat ; ne remplace l'ancien que s'il est meilleur. Le pseudo est mis à jour partout.
create or replace function public.submit_score(p_player uuid, p_name text, p_game text, p_kind text, p_key text, p_day integer, p_t integer, p_s integer)
returns void language plpgsql security definer set search_path = public as $$
declare v_name text := left(btrim(regexp_replace(coalesce(p_name,''), '[[:cntrl:]<>]', '', 'g')), 16);
begin
  if v_name = '' or p_player is null then raise exception 'pseudo manquant'; end if;
  if p_kind = 'day' and (p_day is null or p_day <> to_char(now() at time zone 'Europe/Paris', 'YYYYMMDD')::int) then
    raise exception 'grille du jour périmée';   -- seule la grille du jour même compte
  end if;
  insert into scores (player, name, game, kind, key, day, t, s)
  values (p_player, v_name, p_game, p_kind, coalesce(p_key,''), case when p_kind = 'day' then p_day else 0 end, p_t, p_s)
  on conflict (player, game, kind, key, day) do update
    set t = least(scores.t, excluded.t), s = greatest(scores.s, excluded.s), name = excluded.name,
        at = case when excluded.t < scores.t or excluded.s > scores.s then now() else scores.at end;
  update scores set name = v_name where player = p_player and name <> v_name;
end $$;

-- Classement : les 20 premiers par difficulté, plus la ligne du joueur s'il est au-delà.
create or replace function public.top_scores(p_game text, p_kind text, p_day integer, p_player uuid)
returns table (key text, name text, t integer, s integer, rk bigint, me boolean)
language sql stable security definer set search_path = public as $$
  select key, name, t, s, rk, me from (
    select sc.key, sc.name, sc.t, sc.s, sc.player = p_player as me,
           rank() over (partition by sc.key order by sc.s desc nulls last, sc.t asc nulls last, sc.at asc) as rk
    from scores sc
    where sc.game = p_game and sc.kind = p_kind and sc.day = case when p_kind = 'day' then coalesce(p_day, 0) else 0 end
  ) x where rk <= 20 or me order by key, rk
$$;

grant execute on function public.submit_score(uuid, text, text, text, text, integer, integer, integer) to anon;
grant execute on function public.top_scores(text, text, integer, uuid) to anon;
