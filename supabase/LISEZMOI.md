# Classement partagé (Supabase) — mise en service

Tout est prêt dans l'app ; le classement reste **invisible** tant que l'URL et la clé ne sont pas renseignées.

1. Créer un projet gratuit sur https://supabase.com (région Europe).
2. Menu **SQL Editor** → coller le contenu de `supabase/schema.sql` → **Run**.
3. Menu **Project Settings → API** : copier **Project URL** et la clé **anon / public** (jamais la clé `service_role`).
4. Dans `cogito.js`, renseigner la ligne `const SB = { url: '', key: '' };`.
5. Changer le numéro de version du cache dans `sw.js`, puis pousser sur `main` et `gh-pages`.

## Ce qui est classé
- **Du jour** : meilleur temps par jeu et par difficulté, le jour même, sans indice (score pour Blocs).
- **Records** : meilleur temps (ou score) en mode Libre par jeu et difficulté, sans indice.
- **Étoiles** : total des étoiles du mode Niveaux, tous jeux confondus.

Chaque joueur choisit un pseudo (Accueil → Classement). Les résultats obtenus hors ligne sont envoyés à la prochaine ouverture.
La clé « anon » est publique par nature : la table n'est pas accessible directement, seulement via les deux fonctions du schéma.
