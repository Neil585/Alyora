# Alyora

Alyora est un MVP SaaS d’accompagnement psychologique : suivi émotionnel, matching praticien, préparation de séance et couche IA encadrée.

## Stack

- Frontend : Next.js 16, React 19, TypeScript
- Backend : NestJS 11, TypeScript
- Database : PostgreSQL via Prisma, Supabase-ready
- Package manager : pnpm 9
- Déploiement cible : Vercel pour le web, AWS pour l’API

## Structure

```text
apps/
  api/      API NestJS versionnée /v1
  web/      Application Next.js responsive
packages/
  shared/   Types et constantes partagés
```

## Lancement local

```bash
corepack enable pnpm
corepack prepare pnpm@9.15.0 --activate
pnpm install
cp .env.example .env
pnpm prisma:generate
pnpm dev
```

Services par défaut :

- Web : http://localhost:3000
- API : http://localhost:4000/v1
- Healthcheck : http://localhost:4000/v1/health

## Scripts

```bash
pnpm dev              # lance web + api
pnpm build            # build api puis web
pnpm lint             # lint tous les packages
pnpm typecheck        # typecheck tous les packages
pnpm prisma:generate  # génère le client Prisma
pnpm prisma:migrate   # lance une migration locale
```

## Variables d’environnement

Voir `.env.example`.

Pour un vrai environnement Supabase :

1. Créer un projet Supabase en région UE.
2. Renseigner `DATABASE_URL`.
3. Renseigner `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` et `SUPABASE_JWT_SECRET`.
4. Exécuter les migrations Prisma.

## Endpoints MVP

- `GET /v1/health`
- `POST /v1/auth/bootstrap`
- `GET /v1/auth/me`
- `POST /v1/auth/consents`
- `GET /v1/onboarding/questions`
- `POST /v1/onboarding/answers`
- `POST /v1/tracker/entries`
- `GET /v1/scoring/current`
- `POST /v1/matching/run`
- `POST /v1/ai/weekly-summary`
- `POST /v1/sessions`
- `GET /v1/dashboard/home`

## Blueprint

Le blueprint complet est dans `BLUEPRINT_TECHNIQUE.md` sur la PR de documentation initiale.