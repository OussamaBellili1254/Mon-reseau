# MON RÉSEAU — Plateforme immobilière

Site immobilier responsive conçu pour MON RÉSEAU avec un catalogue filtrable, des fiches de biens, des formulaires reliés à Supabase, un espace d’administration protégé, un mode de démonstration local et une identité visuelle navy/orange.

## Démarrer l’aperçu local

```bash
npm install
npm run dev
```

Le mode local est immédiatement utilisable : les annonces d’exemple, demandes, favoris, paramètres et changements du tableau de bord sont conservés dans `localStorage` sur ce navigateur. Visitez `/admin` puis choisissez **Ouvrir le tableau de bord démo**. Ce mode est limité au développement Vite; il ne permet pas d’accéder à l’administration en production. Sans Supabase, les formulaires de production signalent leur indisponibilité plutôt que de prétendre transmettre les demandes.

Vérifier la compilation de production :

```bash
npm run build
npm test
```

La suite Vitest vérifie le carrousel et les favoris, les filtres du catalogue, le changement français/anglais/arabe avec RTL, l’envoi des formulaires de contact et propriétaires, la création d’un bien dans l’administration locale et la couverture des clés de traduction.

## Connecter un projet Supabase dédié

Le code Supabase, les migrations PostgreSQL, les politiques RLS, les buckets de stockage et les opérations d’authentification sont prêts, mais **aucune base distante n’a été modifiée**. La création d’un nouveau projet gratuit a été bloquée par la limite de projets actifs du compte connecté; les projets déjà présents ont été laissés intacts pour ne pas écraser des données immobilières existantes. Pour activer le mode Supabase, libérez un emplacement de projet, autorisez un projet dédié, ou fournissez l’URL et la clé publique d’un projet Mon Réseau dédié.

1. Dans un projet Supabase dédié, exécutez `supabase/migrations/20261218000100_mon_reseau_schema.sql` depuis l’éditeur SQL.
2. Pour peupler le catalogue d’exemple (illustratif), exécutez ensuite `supabase/seed.sql`. Remplacez ces annonces et vérifiez les prix/détails avant une publication commerciale.
3. Copiez `.env.example` vers `.env.local`, puis renseignez :
   - `VITE_SUPABASE_URL` — URL du projet;
   - `VITE_SUPABASE_ANON_KEY` — clé **publishable/anon uniquement**.
4. Redémarrez Vite. Le site lira les annonces publiées et les paramètres depuis Supabase; les formulaires enregistreront leurs demandes à distance.
5. Dans Supabase Authentication, créez le compte administrateur par le moyen sécurisé de votre choix. Après création, attribuez le rôle avec l’éditeur SQL (remplacez l’adresse par celle du compte autorisé) :

```sql
insert into public.profiles (id, email, full_name, role)
select id, email, 'Administration MON RÉSEAU', 'admin'
from auth.users
where email = 'ADMIN_EMAIL'
on conflict (id) do update set role = 'admin';
```

L’inscription publique est volontairement absente. Les rôles `admin` et `super_admin` sont requis et les politiques RLS interdisent aux visiteurs de lire les demandes privées ou de modifier le catalogue. **Ne mettez jamais une clé `service_role` dans le navigateur, `.env.example` ou Git.**

### Stockage des images

Les nouvelles photos de biens sont redimensionnées, converties en WEBP et marquées MON RÉSEAU dans le navigateur **avant** l’envoi au bucket public `property-photos`; les originaux ne sont pas envoyés. Les photos reçues avec les demandes propriétaires restent dans le bucket privé `owner-submissions`, accessibles à un administrateur via des liens signés temporaires. Le filigrane d’interface décourage également la récupération directe, sans prétendre empêcher les captures d’écran.

## Administration

- Route : `/admin`.
- Authentification en production : Supabase Auth e-mail/mot de passe, récupération de mot de passe et vérification du rôle `profiles.role`.
- Sections : vue d’ensemble, gestion des biens (création, édition, publication, mise en avant, duplication, statut, photos), demandes et demandes propriétaires, clients/historique, témoignages et paramètres publics/SEO.
- L’espace local de démonstration n’est disponible que pendant `npm run dev`; il ne constitue pas un mécanisme d’authentification de production.

## Déploiement Vercel

Le dépôt inclut `vercel.json` pour les routes React Router, les en-têtes de sécurité, `public/robots.txt` et `public/sitemap.xml`. Connectez le dépôt à un projet Vercel et ajoutez les deux variables Supabase **publiques** mentionnées ci-dessus. Remplacez également les coordonnées provisoires (téléphone, adresse, e-mail), l’URL du sitemap/robots et les annonces d’illustration par les données vérifiées de l’agence avant publication. Aucun projet Vercel n’a été créé ni déployé dans ce dépôt.

## Références

- Palette : Navy `#022b60`, Orange `#f97d1b`.
- Slogan : « Votre projet immobilier, notre priorité. »
- Données de démonstration : biens illustratifs en Tunisie, persistés uniquement dans le navigateur jusqu’à la connexion de Supabase.
