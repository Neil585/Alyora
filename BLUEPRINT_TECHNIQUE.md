# Blueprint technique — Alyora

## Hypothèses de cadrage

- Alyora est un SaaS web responsive d’accompagnement psychologique, orienté bien-être, suivi émotionnel, matching avec praticiens et préparation de séances.
- Alyora ne remplace pas un dispositif médical, ne pose pas de diagnostic, et doit éviter tout langage clinique automatisé.
- Stack cible MVP : Next.js, NestJS, PostgreSQL, Supabase, OpenAI/Claude, Vercel, AWS.
- Région de données cible : Union européenne, avec hébergement Supabase EU et AWS eu-west-3 ou eu-west-1.
- Lancement MVP : équipe de 2 à 3 ingénieurs, 8 sprints de 2 semaines.

---

## 1. Vue d’ensemble de l’architecture

### 1.1 Schéma textuel du système

```text
[Utilisateur web/mobile]
        |
        | HTTPS
        v
[Frontend Next.js - Vercel]
  - App Router
  - UI responsive
  - Auth pages
  - Onboarding émotionnel
  - Tracker quotidien
  - Dashboard utilisateur
  - Dashboard praticien
  - Server Actions limitées aux besoins UI
        |
        | REST API JSON + JWT Supabase
        v
[Backend NestJS - AWS ECS/Fargate ou AWS App Runner]
  Modules:
  - Auth facade
  - Users
  - Onboarding
  - Tracker
  - Scoring
  - Matching
  - Sessions
  - Suggestions
  - AI Orchestrator
  - Notifications
  - Audit/RGPD
        |
        | SQL via Prisma
        v
[PostgreSQL Supabase EU]
  - Données applicatives
  - Row Level Security côté Supabase
  - Tables de scoring, tracker, matching, séances, suggestions
        |
        | Supabase Auth / Storage / Realtime
        v
[Services Supabase]
  - Auth email/password + OAuth optionnel
  - Storage documents praticiens, consentements exportés
  - Realtime pour notifications légères

[Backend NestJS] ---> [OpenAI API / Anthropic Claude]
        |              - Résumés émotionnels
        |              - Préparation de séance
        |              - Suggestions bien-être non médicales
        |
        +-----------> [AWS EventBridge Scheduler]
        |              - Jobs hebdomadaires
        |              - Relances tracker
        |
        +-----------> [AWS SQS]
        |              - File d’attente IA
        |              - Génération asynchrone
        |
        +-----------> [AWS SES]
        |              - Emails transactionnels
        |              - Invitations praticiens
        |
        +-----------> [Stripe optionnel post-MVP]
                       - Abonnements
                       - Paiements séances
```

### 1.2 Responsabilités par couche

#### Frontend Next.js

- Affiche les parcours utilisateur : inscription, consentements, onboarding, tracker, matching, dashboard, gestion des séances.
- Ne contient aucune logique sensible de scoring ou de matching.
- Utilise Supabase Auth côté client pour la session, puis transmet le JWT au backend.
- Consomme uniquement le backend NestJS pour les données métier.
- Déployé sur Vercel avec environnements `preview`, `staging`, `production`.

#### Backend NestJS

- Source de vérité métier.
- Vérifie le JWT Supabase sur chaque endpoint protégé.
- Exécute scoring, matching, orchestration IA, audit RGPD, logique praticien.
- Utilise Prisma pour PostgreSQL.
- Expose une API REST versionnée `/v1`.
- Centralise les garde-fous IA avant stockage et retour frontend.

#### Base PostgreSQL Supabase

- Stockage relationnel principal.
- Données utilisateurs, scores, entrées de tracker, praticiens, séances, suggestions IA.
- Index par `user_id`, `practitioner_id`, dates, statuts et scores.
- RLS activée pour accès direct Supabase minimal, même si l’accès principal passe par NestJS.

#### Couche IA

- Appelée uniquement par le backend.
- Pas d’appel IA direct depuis le frontend.
- Fonctionne en mode asynchrone pour les résumés, suggestions et préparations de séance.
- Applique :
  - minimisation des données,
  - pseudonymisation,
  - prompts contraints,
  - modération/safety checks,
  - validation JSON stricte,
  - stockage de la version du prompt et du modèle.

#### Services tiers

- Supabase Auth : identité et gestion de session.
- Supabase Storage : documents praticiens, exports RGPD.
- AWS SES : emails.
- AWS SQS : jobs IA.
- AWS EventBridge : planification hebdomadaire.
- OpenAI/Claude : génération de contenus d’accompagnement.
- Sentry : erreurs frontend/backend.
- PostHog EU ou Plausible : analytics produit RGPD-friendly.

### 1.3 Flux de données principaux

#### Inscription et onboarding

```text
Next.js -> Supabase Auth -> Backend NestJS -> PostgreSQL
        1. Création compte
        2. Acceptation CGU/privacy/consentements
        3. Questionnaire onboarding
        4. Calcul score initial
        5. Préparation dashboard
```

#### Tracker émotionnel quotidien

```text
Next.js -> NestJS Tracker API -> PostgreSQL
                             -> ScoringService
                             -> suggestions éventuelles
```

#### Résumé émotionnel hebdomadaire

```text
EventBridge -> NestJS Job -> SQS -> AI Orchestrator
             -> PostgreSQL tracker_entries + emotional_scores
             -> OpenAI/Claude
             -> JSON validation
             -> suggestions table
             -> notification dashboard/email
```

#### Matching praticien

```text
Utilisateur -> NestJS Matching API
            -> PostgreSQL users + scores + preferences + practitioners
            -> MatchingService
            -> matches table
            -> Next.js affiche 3 à 5 recommandations
```

#### Préparation de séance

```text
Utilisateur demande préparation
  -> NestJS AI API
  -> Récupère séance à venir, derniers tracker_entries, objectifs, notes utilisateur
  -> Appel IA avec données minimisées
  -> Stockage suggestion type SESSION_PREP
  -> Restitution au dashboard utilisateur
```

---

## 2. Schéma de base de données

### 2.1 Principes généraux

- Identifiants UUID.
- Timestamps `created_at`, `updated_at` sur toutes les tables métier.
- Suppression logique via `deleted_at` pour les données à conserver légalement ou pour audit.
- Données très sensibles séparées si possible des données de profil public.
- Chiffrement applicatif recommandé pour notes libres utilisateur et contenus IA sensibles.
- Tous les accès utilisateur filtrés par `user_id`.

### 2.2 Extensions PostgreSQL

```sql
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";
create extension if not exists "btree_gin";
```

### 2.3 Types enum

```sql
create type user_role as enum ('USER', 'PRACTITIONER', 'ADMIN');
create type user_status as enum ('ACTIVE', 'PENDING_VERIFICATION', 'SUSPENDED', 'DELETED');
create type consent_type as enum ('TERMS', 'PRIVACY', 'AI_PROCESSING', 'HEALTH_DATA', 'MARKETING');
create type practitioner_status as enum ('PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED');
create type match_status as enum ('PROPOSED', 'VIEWED', 'ACCEPTED', 'DISMISSED', 'EXPIRED');
create type session_status as enum ('REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
create type session_mode as enum ('VIDEO', 'PHONE', 'IN_PERSON');
create type suggestion_type as enum ('WEEKLY_SUMMARY', 'SESSION_PREP', 'EXERCISE', 'REFLECTION', 'MATCHING_EXPLANATION');
create type suggestion_status as enum ('PENDING', 'GENERATED', 'DISMISSED', 'ARCHIVED', 'FAILED');
create type ai_provider as enum ('OPENAI', 'ANTHROPIC');
```

### 2.4 Table `users`

Profil applicatif lié à Supabase Auth.

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK, default uuid | Identifiant applicatif |
| `supabase_auth_id` | uuid | unique, not null | ID Supabase Auth |
| `email` | citext | unique, not null | Email principal |
| `role` | user_role | not null, default USER | Rôle |
| `status` | user_status | not null, default ACTIVE | Statut compte |
| `first_name` | text | nullable | Prénom |
| `last_name` | text | nullable | Nom |
| `birth_year` | int | nullable | Année de naissance, pas date complète pour minimisation |
| `timezone` | text | not null, default Europe/Paris | Fuseau horaire |
| `locale` | text | not null, default fr-FR | Langue |
| `onboarding_completed_at` | timestamptz | nullable | Fin onboarding |
| `risk_flag` | boolean | not null, default false | Flag interne si signaux nécessitent garde-fou |
| `last_active_at` | timestamptz | nullable | Activité |
| `created_at` | timestamptz | not null, default now() | Création |
| `updated_at` | timestamptz | not null, default now() | Mise à jour |
| `deleted_at` | timestamptz | nullable | Suppression logique |

Index :

```sql
create unique index users_supabase_auth_id_idx on users(supabase_auth_id);
create unique index users_email_idx on users(email);
create index users_role_status_idx on users(role, status);
create index users_deleted_at_idx on users(deleted_at);
```

### 2.5 Table `user_consents`

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Consentement |
| `user_id` | uuid | FK users(id), not null | Utilisateur |
| `type` | consent_type | not null | Type |
| `version` | text | not null | Version document |
| `accepted` | boolean | not null | Accepté/refusé |
| `accepted_at` | timestamptz | nullable | Date acceptation |
| `ip_address_hash` | text | nullable | IP hashée |
| `user_agent` | text | nullable | Navigateur |
| `created_at` | timestamptz | not null | Création |

Index :

```sql
create index user_consents_user_type_idx on user_consents(user_id, type);
create unique index user_consents_unique_version_idx on user_consents(user_id, type, version);
```

### 2.6 Table `practitioners`

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Identifiant praticien |
| `user_id` | uuid | FK users(id), unique, nullable | Compte lié si praticien connecté |
| `status` | practitioner_status | not null, default PENDING | Vérification |
| `display_name` | text | not null | Nom affiché |
| `title` | text | nullable | Titre professionnel |
| `bio` | text | nullable | Présentation |
| `specialties` | text[] | not null, default '{}' | Spécialités |
| `approaches` | text[] | not null, default '{}' | TCC, systémique, coaching, etc. |
| `languages` | text[] | not null, default '{fr}' | Langues |
| `country` | text | not null, default FR | Pays |
| `city` | text | nullable | Ville |
| `session_modes` | session_mode[] | not null | Modes supportés |
| `price_cents` | int | nullable | Prix indicatif |
| `currency` | text | not null, default EUR | Devise |
| `accepts_new_clients` | boolean | not null, default true | Disponibilité |
| `rating_avg` | numeric(3,2) | nullable | Moyenne avis si activé |
| `verification_document_url` | text | nullable | Document Storage |
| `created_at` | timestamptz | not null | Création |
| `updated_at` | timestamptz | not null | Mise à jour |
| `deleted_at` | timestamptz | nullable | Suppression logique |

Index :

```sql
create index practitioners_status_idx on practitioners(status);
create index practitioners_specialties_gin_idx on practitioners using gin(specialties);
create index practitioners_approaches_gin_idx on practitioners using gin(approaches);
create index practitioners_languages_gin_idx on practitioners using gin(languages);
create index practitioners_location_idx on practitioners(country, city);
create index practitioners_accepting_idx on practitioners(accepts_new_clients) where accepts_new_clients = true;
```

### 2.7 Table `emotional_scores`

Stocke les scores agrégés par jour ou après onboarding.

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Score |
| `user_id` | uuid | FK users(id), not null | Utilisateur |
| `score_date` | date | not null | Date du score |
| `source` | text | not null | ONBOARDING, TRACKER_DAILY, WEEKLY_AGGREGATE |
| `mood_score` | numeric(4,2) | not null | Humeur 0-10 |
| `stress_score` | numeric(4,2) | not null | Stress 0-10 |
| `energy_score` | numeric(4,2) | not null | Énergie 0-10 |
| `sleep_score` | numeric(4,2) | nullable | Sommeil 0-10 |
| `social_score` | numeric(4,2) | nullable | Connexion sociale 0-10 |
| `self_confidence_score` | numeric(4,2) | nullable | Confiance 0-10 |
| `overall_score` | numeric(4,2) | not null | Agrégat pondéré 0-10 |
| `variance_7d` | numeric(5,2) | nullable | Variabilité récente |
| `metadata` | jsonb | not null, default '{}' | Détails calcul |
| `created_at` | timestamptz | not null | Création |

Index :

```sql
create unique index emotional_scores_user_date_source_idx on emotional_scores(user_id, score_date, source);
create index emotional_scores_user_date_idx on emotional_scores(user_id, score_date desc);
create index emotional_scores_overall_idx on emotional_scores(overall_score);
```

### 2.8 Table `tracker_entries`

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Entrée tracker |
| `user_id` | uuid | FK users(id), not null | Utilisateur |
| `entry_date` | date | not null | Jour concerné |
| `mood` | smallint | not null, check 0-10 | Humeur |
| `stress` | smallint | not null, check 0-10 | Stress |
| `energy` | smallint | not null, check 0-10 | Énergie |
| `sleep_quality` | smallint | nullable, check 0-10 | Sommeil |
| `social_connection` | smallint | nullable, check 0-10 | Connexion |
| `self_confidence` | smallint | nullable, check 0-10 | Confiance |
| `emotions` | text[] | not null, default '{}' | Tags émotionnels |
| `context_tags` | text[] | not null, default '{}' | Travail, famille, santé, etc. |
| `note_encrypted` | text | nullable | Note libre chiffrée |
| `is_private` | boolean | not null, default true | Non visible praticien par défaut |
| `created_at` | timestamptz | not null | Création |
| `updated_at` | timestamptz | not null | Mise à jour |

Index :

```sql
create unique index tracker_entries_user_date_idx on tracker_entries(user_id, entry_date);
create index tracker_entries_user_created_idx on tracker_entries(user_id, created_at desc);
create index tracker_entries_emotions_gin_idx on tracker_entries using gin(emotions);
create index tracker_entries_context_gin_idx on tracker_entries using gin(context_tags);
```

### 2.9 Table `matches`

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Match |
| `user_id` | uuid | FK users(id), not null | Utilisateur |
| `practitioner_id` | uuid | FK practitioners(id), not null | Praticien |
| `status` | match_status | not null, default PROPOSED | Statut |
| `score` | numeric(5,2) | not null | Score matching 0-100 |
| `rank` | int | not null | Rang |
| `reasons` | jsonb | not null | Raisons affichables |
| `algorithm_version` | text | not null | Version |
| `expires_at` | timestamptz | nullable | Expiration |
| `created_at` | timestamptz | not null | Création |
| `updated_at` | timestamptz | not null | Mise à jour |

Index :

```sql
create index matches_user_status_idx on matches(user_id, status);
create index matches_practitioner_idx on matches(practitioner_id);
create unique index matches_user_practitioner_active_idx
  on matches(user_id, practitioner_id)
  where status in ('PROPOSED', 'VIEWED', 'ACCEPTED');
```

### 2.10 Table `sessions`

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Séance |
| `user_id` | uuid | FK users(id), not null | Utilisateur |
| `practitioner_id` | uuid | FK practitioners(id), not null | Praticien |
| `match_id` | uuid | FK matches(id), nullable | Match source |
| `status` | session_status | not null, default REQUESTED | Statut |
| `mode` | session_mode | not null | Mode |
| `starts_at` | timestamptz | not null | Début |
| `ends_at` | timestamptz | not null | Fin |
| `user_goal_encrypted` | text | nullable | Objectif utilisateur |
| `preparation_suggestion_id` | uuid | FK suggestions(id), nullable | Préparation IA |
| `external_calendar_event_id` | text | nullable | Calendrier post-MVP |
| `created_at` | timestamptz | not null | Création |
| `updated_at` | timestamptz | not null | Mise à jour |
| `cancelled_at` | timestamptz | nullable | Annulation |

Index :

```sql
create index sessions_user_starts_idx on sessions(user_id, starts_at desc);
create index sessions_practitioner_starts_idx on sessions(practitioner_id, starts_at desc);
create index sessions_status_idx on sessions(status);
```

### 2.11 Table `suggestions`

| Champ | Type | Contraintes | Description |
|---|---:|---|---|
| `id` | uuid | PK | Suggestion |
| `user_id` | uuid | FK users(id), not null | Utilisateur |
| `session_id` | uuid | FK sessions(id), nullable | Séance liée |
| `type` | suggestion_type | not null | Type |
| `status` | suggestion_status | not null, default PENDING | Statut |
| `title` | text | nullable | Titre |
| `content` | jsonb | not null, default '{}' | Résultat structuré |
| `input_snapshot` | jsonb | not null, default '{}' | Données minimisées envoyées |
| `ai_provider` | ai_provider | nullable | Provider |
| `ai_model` | text | nullable | Modèle |
| `prompt_version` | text | nullable | Version prompt |
| `safety_flags` | jsonb | not null, default '{}' | Flags sécurité |
| `generated_at` | timestamptz | nullable | Date génération |
| `created_at` | timestamptz | not null | Création |
| `updated_at` | timestamptz | not null | Mise à jour |

Index :

```sql
create index suggestions_user_type_status_idx on suggestions(user_id, type, status);
create index suggestions_session_idx on suggestions(session_id);
create index suggestions_generated_idx on suggestions(generated_at desc);
```

### 2.12 Tables complémentaires recommandées

#### `onboarding_answers`

Stocke les réponses initiales, en versionnées.

Champs principaux : `id`, `user_id`, `question_key`, `answer_value jsonb`, `questionnaire_version`, `created_at`.

Index : `(user_id, questionnaire_version)`.

#### `ai_requests`

Journal technique IA pour audit et debugging sans stocker de données sensibles brutes.

Champs principaux : `id`, `user_id`, `suggestion_id`, `provider`, `model`, `prompt_version`, `request_hash`, `response_hash`, `latency_ms`, `status`, `error_code`, `created_at`.

Index : `(user_id, created_at desc)`, `(status, created_at desc)`.

#### `audit_logs`

Traçabilité RGPD et sécurité.

Champs principaux : `id`, `actor_user_id`, `action`, `resource_type`, `resource_id`, `metadata jsonb`, `ip_address_hash`, `created_at`.

Index : `(actor_user_id, created_at desc)`, `(resource_type, resource_id)`.

---

## 3. Design des APIs

### 3.1 Conventions API

- Base URL : `/v1`.
- Auth : `Authorization: Bearer <supabase_jwt>`.
- Format succès :

```json
{
  "data": {},
  "meta": {}
}
```

- Format erreur :

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Payload invalide",
    "details": {}
  }
}
```

### 3.2 Auth

#### `POST /v1/auth/bootstrap`

Crée ou synchronise le profil applicatif après inscription Supabase.

Payload :

```json
{
  "supabaseAuthId": "uuid",
  "email": "user@example.com",
  "locale": "fr-FR",
  "timezone": "Europe/Paris"
}
```

Réponse :

```json
{
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "USER",
      "onboardingCompleted": false
    }
  }
}
```

#### `GET /v1/auth/me`

Retourne le profil courant.

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "USER",
    "status": "ACTIVE",
    "firstName": "Neil",
    "onboardingCompletedAt": null
  }
}
```

#### `POST /v1/auth/consents`

Enregistre les consentements.

Payload :

```json
{
  "consents": [
    { "type": "TERMS", "version": "2026-05-01", "accepted": true },
    { "type": "PRIVACY", "version": "2026-05-01", "accepted": true },
    { "type": "AI_PROCESSING", "version": "2026-05-01", "accepted": true },
    { "type": "HEALTH_DATA", "version": "2026-05-01", "accepted": true }
  ]
}
```

Réponse :

```json
{
  "data": {
    "acceptedRequiredConsents": true
  }
}
```

#### `POST /v1/auth/delete-account`

Demande de suppression RGPD.

Payload :

```json
{
  "reason": "Je souhaite supprimer mon compte"
}
```

Réponse :

```json
{
  "data": {
    "scheduledDeletionAt": "2026-06-14T00:00:00.000Z"
  }
}
```

### 3.3 Onboarding

#### `GET /v1/onboarding/questions`

Retourne le questionnaire actif.

Réponse :

```json
{
  "data": {
    "version": "mvp-1",
    "questions": [
      {
        "key": "main_goal",
        "type": "single_select",
        "label": "Qu’aimerais-tu améliorer en priorité ?",
        "options": ["stress", "sommeil", "confiance", "relations", "clarté"]
      }
    ]
  }
}
```

#### `POST /v1/onboarding/answers`

Enregistre les réponses et calcule le score initial.

Payload :

```json
{
  "version": "mvp-1",
  "answers": [
    { "questionKey": "main_goal", "value": "stress" },
    { "questionKey": "stress_level", "value": 7 },
    { "questionKey": "preferred_support", "value": ["exercises", "practitioner"] }
  ]
}
```

Réponse :

```json
{
  "data": {
    "onboardingCompletedAt": "2026-05-15T16:00:00.000Z",
    "initialScore": {
      "moodScore": 5.2,
      "stressScore": 7.0,
      "energyScore": 4.8,
      "overallScore": 5.6
    }
  }
}
```

#### `GET /v1/onboarding/status`

Réponse :

```json
{
  "data": {
    "completed": true,
    "completedAt": "2026-05-15T16:00:00.000Z",
    "missingRequiredConsents": []
  }
}
```

### 3.4 Tracker

#### `POST /v1/tracker/entries`

Crée ou met à jour l’entrée du jour.

Payload :

```json
{
  "entryDate": "2026-05-15",
  "mood": 6,
  "stress": 5,
  "energy": 7,
  "sleepQuality": 6,
  "socialConnection": 4,
  "selfConfidence": 6,
  "emotions": ["calme", "fatigue"],
  "contextTags": ["travail"],
  "note": "Journée dense mais j’ai réussi à faire une pause.",
  "isPrivate": true
}
```

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "entryDate": "2026-05-15",
    "score": {
      "overallScore": 6.1
    }
  }
}
```

#### `GET /v1/tracker/entries?from=2026-05-01&to=2026-05-15`

Réponse :

```json
{
  "data": [
    {
      "id": "uuid",
      "entryDate": "2026-05-15",
      "mood": 6,
      "stress": 5,
      "energy": 7,
      "emotions": ["calme", "fatigue"],
      "contextTags": ["travail"]
    }
  ]
}
```

#### `GET /v1/tracker/today`

Réponse :

```json
{
  "data": {
    "hasEntry": true,
    "entry": {
      "entryDate": "2026-05-15",
      "mood": 6,
      "stress": 5,
      "energy": 7
    }
  }
}
```

### 3.5 Scoring

#### `GET /v1/scoring/current`

Réponse :

```json
{
  "data": {
    "overallScore": 6.1,
    "dimensions": {
      "mood": 6.2,
      "stress": 5.0,
      "energy": 6.8,
      "sleep": 6.0,
      "social": 4.4,
      "selfConfidence": 6.1
    },
    "trend": "stable",
    "computedAt": "2026-05-15T16:00:00.000Z"
  }
}
```

#### `GET /v1/scoring/history?period=30d`

Réponse :

```json
{
  "data": {
    "points": [
      {
        "date": "2026-05-15",
        "overallScore": 6.1,
        "moodScore": 6.2,
        "stressScore": 5.0
      }
    ]
  }
}
```

#### `POST /v1/scoring/recompute`

Admin ou job interne.

Payload :

```json
{
  "userId": "uuid",
  "from": "2026-05-01",
  "to": "2026-05-15"
}
```

Réponse :

```json
{
  "data": {
    "recomputedScores": 15
  }
}
```

### 3.6 Matching

#### `POST /v1/matching/run`

Lance ou relance le matching.

Payload :

```json
{
  "preferences": {
    "languages": ["fr"],
    "sessionModes": ["VIDEO"],
    "maxPriceCents": 8000,
    "specialties": ["stress", "confiance"]
  }
}
```

Réponse :

```json
{
  "data": {
    "matches": [
      {
        "id": "uuid",
        "practitioner": {
          "id": "uuid",
          "displayName": "Marie Dupont",
          "title": "Psychologue",
          "specialties": ["stress", "anxiété"],
          "sessionModes": ["VIDEO"]
        },
        "score": 87.5,
        "rank": 1,
        "reasons": [
          "Spécialisée sur les enjeux de stress",
          "Disponible en visio",
          "Approche compatible avec tes préférences"
        ]
      }
    ]
  }
}
```

#### `GET /v1/matching/matches`

Retourne les matches actifs.

Réponse :

```json
{
  "data": [
    {
      "id": "uuid",
      "status": "PROPOSED",
      "score": 87.5,
      "practitioner": {
        "id": "uuid",
        "displayName": "Marie Dupont"
      }
    }
  ]
}
```

#### `PATCH /v1/matching/matches/:matchId`

Met à jour le statut.

Payload :

```json
{
  "status": "ACCEPTED"
}
```

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "status": "ACCEPTED"
  }
}
```

#### `GET /v1/matching/practitioners/:id`

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "displayName": "Marie Dupont",
    "title": "Psychologue",
    "bio": "Accompagnement bienveillant...",
    "specialties": ["stress"],
    "approaches": ["TCC", "pleine conscience"],
    "languages": ["fr"],
    "sessionModes": ["VIDEO"],
    "priceCents": 7000
  }
}
```

### 3.7 IA

#### `POST /v1/ai/weekly-summary`

Génère ou récupère le résumé hebdomadaire.

Payload :

```json
{
  "weekStart": "2026-05-11",
  "forceRegenerate": false
}
```

Réponse :

```json
{
  "data": {
    "suggestionId": "uuid",
    "status": "GENERATED",
    "content": {
      "resume": "Cette semaine montre une légère amélioration de ton énergie...",
      "point_positif": "Tu as identifié plusieurs moments où les pauses t’ont aidé.",
      "zone_attention": "Ton niveau de stress semble monter les jours très chargés."
    }
  }
}
```

#### `POST /v1/ai/session-preparation`

Payload :

```json
{
  "sessionId": "uuid",
  "userNotes": "J’aimerais parler de mon stress au travail."
}
```

Réponse :

```json
{
  "data": {
    "suggestionId": "uuid",
    "content": {
      "intention": "Clarifier ce qui déclenche le stress au travail.",
      "points_a_partager": [
        "Les moments où la pression augmente",
        "Les pauses qui ont aidé cette semaine"
      ],
      "questions_possibles": [
        "Qu’est-ce qui me fatigue le plus dans cette situation ?"
      ],
      "rappel_bienveillant": "Tu peux avancer à ton rythme pendant la séance."
    }
  }
}
```

#### `GET /v1/ai/suggestions`

Query params : `type`, `status`, `limit`.

Réponse :

```json
{
  "data": [
    {
      "id": "uuid",
      "type": "WEEKLY_SUMMARY",
      "status": "GENERATED",
      "title": "Résumé de ta semaine",
      "content": {}
    }
  ]
}
```

#### `PATCH /v1/ai/suggestions/:id`

Archive ou ignore une suggestion.

Payload :

```json
{
  "status": "ARCHIVED"
}
```

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "status": "ARCHIVED"
  }
}
```

### 3.8 Dashboard

#### `GET /v1/dashboard/home`

Agrège les données nécessaires à l’écran principal.

Réponse :

```json
{
  "data": {
    "user": {
      "firstName": "Neil"
    },
    "todayTracker": {
      "hasEntry": false
    },
    "currentScore": {
      "overallScore": 6.1,
      "trend": "stable"
    },
    "latestSuggestion": {
      "id": "uuid",
      "type": "WEEKLY_SUMMARY",
      "title": "Résumé de ta semaine"
    },
    "upcomingSession": {
      "id": "uuid",
      "startsAt": "2026-05-20T09:00:00.000Z",
      "practitionerName": "Marie Dupont"
    }
  }
}
```

#### `GET /v1/dashboard/practitioner`

Dashboard praticien.

Réponse :

```json
{
  "data": {
    "practitioner": {
      "id": "uuid",
      "displayName": "Marie Dupont"
    },
    "upcomingSessions": [],
    "pendingRequests": [],
    "activeClientsCount": 12
  }
}
```

### 3.9 Sessions

#### `POST /v1/sessions`

Payload :

```json
{
  "matchId": "uuid",
  "practitionerId": "uuid",
  "mode": "VIDEO",
  "startsAt": "2026-05-20T09:00:00.000Z",
  "endsAt": "2026-05-20T09:45:00.000Z",
  "userGoal": "Comprendre ce qui alimente mon stress professionnel."
}
```

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "status": "REQUESTED",
    "startsAt": "2026-05-20T09:00:00.000Z"
  }
}
```

#### `GET /v1/sessions`

Réponse :

```json
{
  "data": [
    {
      "id": "uuid",
      "status": "CONFIRMED",
      "mode": "VIDEO",
      "startsAt": "2026-05-20T09:00:00.000Z",
      "practitioner": {
        "displayName": "Marie Dupont"
      }
    }
  ]
}
```

#### `PATCH /v1/sessions/:id`

Payload :

```json
{
  "status": "CANCELLED"
}
```

Réponse :

```json
{
  "data": {
    "id": "uuid",
    "status": "CANCELLED"
  }
}
```

---

## 4. Architecture de la couche IA

### 4.1 Objectifs IA MVP

La couche IA doit produire uniquement des contenus d’accompagnement non médicaux :

1. Résumés émotionnels hebdomadaires.
2. Préparation de séance.
3. Suggestions d’exercices simples post-MVP ou fin MVP.
4. Explications de matching formulées humainement mais basées sur des règles déterministes.

Elle ne doit jamais :

- poser de diagnostic,
- recommander un traitement,
- interpréter des symptômes comme une pathologie,
- remplacer un praticien,
- promettre un résultat,
- traiter une urgence psychologique.

### 4.2 Architecture interne

```text
AiController
  -> AiUseCaseService
    -> DataMinimizationService
    -> PromptTemplateService
    -> AiSafetyService
    -> AiProviderGateway
       -> OpenAIProvider
       -> AnthropicProvider
    -> JsonSchemaValidationService
    -> SuggestionRepository
    -> AiRequestRepository
```

### 4.3 Données envoyées au modèle

Principes :

- Pas d’email, nom, prénom, téléphone, identifiant Supabase.
- `user_id` remplacé par un identifiant pseudonyme interne ou supprimé si inutile.
- Notes libres chiffrées déchiffrées uniquement si nécessaires et avec consentement IA actif.
- Fenêtre temporelle limitée.
- Scores agrégés préférés aux données brutes.

#### Résumé hebdomadaire

Données :

```json
{
  "tracker_entries": [
    {
      "date": "2026-05-11",
      "mood": 5,
      "stress": 7,
      "energy": 4,
      "sleep_quality": 5,
      "emotions": ["fatigue", "tension"],
      "context_tags": ["travail"]
    }
  ],
  "avg_score_par_dimension": {
    "mood": 5.7,
    "stress": 6.3,
    "energy": 5.1,
    "sleep": 5.8,
    "social": 4.9,
    "self_confidence": 5.6
  },
  "trend": {
    "overall": "stable",
    "stress": "up",
    "energy": "down"
  },
  "locale": "fr-FR"
}
```

#### Préparation de séance

Données :

```json
{
  "session": {
    "starts_at": "2026-05-20T09:00:00.000Z",
    "mode": "VIDEO",
    "practitioner_approaches": ["TCC", "pleine conscience"]
  },
  "user_goal": "Comprendre ce qui alimente mon stress professionnel.",
  "recent_tracker_summary": {
    "period": "last_14_days",
    "avg_mood": 5.8,
    "avg_stress": 6.9,
    "recurring_context_tags": ["travail", "sommeil"],
    "recurring_emotions": ["fatigue", "tension", "doute"]
  },
  "latest_weekly_summary": {
    "resume": "La semaine a été marquée par une tension régulière...",
    "zone_attention": "Le stress semble plus présent les jours de forte charge."
  },
  "locale": "fr-FR"
}
```

### 4.4 Choix provider et fallback

- Provider principal MVP : OpenAI `gpt-4.1-mini` ou modèle équivalent fiable JSON.
- Provider secondaire : Claude Sonnet pour fallback si indisponibilité ou qualité insuffisante.
- Abstraction `AiProviderGateway.generateJson()`.
- Timeout : 15 secondes.
- Retry : 2 tentatives maximum avec backoff.
- Fallback : si provider principal échoue, bascule sur provider secondaire.
- Si les deux échouent : suggestion `FAILED`, message UI non alarmant.

### 4.5 Validation et sécurité IA

Pipeline :

1. Vérifier consentement `AI_PROCESSING` et `HEALTH_DATA`.
2. Construire snapshot minimisé.
3. Générer prompt depuis template versionné.
4. Appeler modèle avec température basse : `0.2` à `0.4`.
5. Valider JSON avec Zod côté backend.
6. Lancer safety scan :
   - mots interdits cliniques,
   - diagnostic,
   - injonctions dangereuses,
   - conseils médicaux,
   - formulation culpabilisante.
7. Si safety scan échoue :
   - régénérer une fois avec prompt correctif,
   - sinon marquer `FAILED`.
8. Stocker dans `suggestions` et `ai_requests`.

### 4.6 Exemple complet 1 — Résumé émotionnel hebdomadaire

Fonctionnalité : Résumé émotionnel hebdomadaire

Données envoyées au modèle :

```json
{
  "tracker_entries": [
    {
      "date": "2026-05-11",
      "mood": 5,
      "stress": 7,
      "energy": 4,
      "sleep_quality": 5,
      "emotions": ["fatigue", "tension"],
      "context_tags": ["travail"]
    },
    {
      "date": "2026-05-12",
      "mood": 6,
      "stress": 6,
      "energy": 5,
      "sleep_quality": 6,
      "emotions": ["calme", "doute"],
      "context_tags": ["travail", "famille"]
    },
    {
      "date": "2026-05-13",
      "mood": 7,
      "stress": 4,
      "energy": 7,
      "sleep_quality": 7,
      "emotions": ["apaisement"],
      "context_tags": ["repos"]
    }
  ],
  "avg_score_par_dimension": {
    "mood": 6.0,
    "stress": 5.7,
    "energy": 5.3,
    "sleep": 6.0,
    "social": 5.0,
    "self_confidence": 5.8
  },
  "trend": {
    "overall": "slightly_improving",
    "stress": "down",
    "energy": "up"
  },
  "locale": "fr-FR"
}
```

Prompt système :

```text
Tu es un assistant bienveillant spécialisé dans le bien-être mental.
En te basant uniquement sur les données émotionnelles de l'utilisateur sur la semaine passée, rédige un résumé court et humain.

Règles obligatoires :
- N'utilise jamais de langage clinique.
- Ne pose jamais de diagnostic.
- Ne mentionne jamais de trouble, pathologie, symptôme médical ou traitement.
- Ne donne pas d'ordre.
- Ne dramatise pas les variations émotionnelles.
- Ne promets pas d'amélioration.
- Ton : chaleureux, humain, sans jugement, précis.
- Adresse-toi à l'utilisateur avec "tu".
- Réponds uniquement en JSON valide.

Objectif :
Produire 3 éléments :
1. "resume" : 3 phrases maximum sur la tendance principale de la semaine.
2. "point_positif" : un signal encourageant observé dans les données.
3. "zone_attention" : une zone à observer avec douceur, formulée sans inquiétude excessive.

Format de sortie exact :
{
  "resume": "string",
  "point_positif": "string",
  "zone_attention": "string"
}
```

Prompt utilisateur :

```text
Voici les données minimisées de la semaine :
{{weekly_tracker_payload}}

Rédige le résumé hebdomadaire en français.
```

Sortie attendue :

```json
{
  "resume": "Ta semaine semble avoir commencé avec un peu de tension, puis s’être progressivement adoucie. Les jours où tu as indiqué plus de repos correspondent aussi à une énergie plus présente. Dans l’ensemble, la tendance paraît légèrement plus stable et encourageante.",
  "point_positif": "Tu as identifié au moins un moment de repos associé à plus d’apaisement et d’énergie.",
  "zone_attention": "Le contexte du travail revient souvent avec une tension plus élevée ; cela peut être un bon point à observer tranquillement les prochains jours."
}
```

Stockage :

```json
{
  "suggestions.type": "WEEKLY_SUMMARY",
  "suggestions.status": "GENERATED",
  "suggestions.content": {
    "resume": "...",
    "point_positif": "...",
    "zone_attention": "..."
  },
  "suggestions.input_snapshot": {
    "week_start": "2026-05-11",
    "days_count": 3,
    "avg_score_par_dimension": {}
  },
  "suggestions.prompt_version": "weekly-summary-v1",
  "suggestions.ai_provider": "OPENAI",
  "suggestions.ai_model": "gpt-4.1-mini"
}
```

### 4.7 Exemple complet 2 — Préparation de séance

Fonctionnalité : Préparation de séance

Données envoyées au modèle :

```json
{
  "session": {
    "starts_at": "2026-05-20T09:00:00.000Z",
    "mode": "VIDEO",
    "practitioner_approaches": ["TCC", "pleine conscience"]
  },
  "user_goal": "J’aimerais comprendre pourquoi je me sens sous pression au travail.",
  "recent_tracker_summary": {
    "period": "last_14_days",
    "avg_mood": 5.8,
    "avg_stress": 6.9,
    "avg_energy": 5.0,
    "recurring_context_tags": ["travail", "sommeil"],
    "recurring_emotions": ["fatigue", "tension", "doute"]
  },
  "latest_weekly_summary": {
    "resume": "La semaine a été marquée par une tension régulière, surtout autour du travail.",
    "point_positif": "Les moments de pause semblent associés à un peu plus de calme.",
    "zone_attention": "Le stress apparaît plus présent lors des journées très chargées."
  },
  "locale": "fr-FR"
}
```

Prompt système :

```text
Tu es un assistant bienveillant qui aide une personne à préparer une séance d'accompagnement psychologique ou de bien-être.

Ta mission est d'aider l'utilisateur à clarifier ce qu'il pourrait partager avec son praticien.
Tu ne remplaces pas le praticien.

Règles obligatoires :
- Ne pose aucun diagnostic.
- Ne donne aucun conseil médical.
- N'interprète pas les émotions comme des symptômes.
- N'utilise pas de langage clinique.
- Ne formule pas de conclusion définitive sur l'utilisateur.
- Ne suggère pas de traitement.
- Ne dis jamais "tu souffres de", "tu es", "tu as un trouble".
- Ton : calme, respectueux, concret, encourageant.
- Réponds uniquement en JSON valide.

Format de sortie exact :
{
  "intention": "string",
  "points_a_partager": ["string", "string", "string"],
  "questions_possibles": ["string", "string", "string"],
  "rappel_bienveillant": "string"
}

Contraintes :
- "intention" doit tenir en une phrase.
- "points_a_partager" doit contenir 3 à 5 points concrets issus des données.
- "questions_possibles" doit contenir 2 à 4 questions ouvertes.
- "rappel_bienveillant" doit rassurer sans minimiser.
```

Prompt utilisateur :

```text
Voici les informations minimisées disponibles pour préparer la prochaine séance :
{{session_preparation_payload}}

Prépare une synthèse courte et utile en français, que l'utilisateur pourra relire avant sa séance.
```

Sortie attendue :

```json
{
  "intention": "Clarifier ce qui augmente la pression au travail et repérer ce qui t’aide déjà à retrouver un peu de calme.",
  "points_a_partager": [
    "Le contexte du travail revient souvent dans les journées où le stress est plus élevé.",
    "La fatigue et la tension apparaissent comme des émotions fréquentes sur les deux dernières semaines.",
    "Les moments de pause semblent associés à davantage de calme.",
    "Le sommeil revient comme un contexte important à explorer."
  ],
  "questions_possibles": [
    "Qu’est-ce qui me met le plus sous pression dans mes journées de travail ?",
    "Quels moments m’aident déjà à respirer un peu ?",
    "De quoi ai-je besoin pour sortir de la séance avec plus de clarté ?"
  ],
  "rappel_bienveillant": "Tu n’as pas besoin d’avoir tout compris avant la séance ; venir avec quelques repères suffit déjà pour avancer."
}
```

Stockage :

```json
{
  "suggestions.type": "SESSION_PREP",
  "suggestions.session_id": "uuid",
  "suggestions.status": "GENERATED",
  "suggestions.content": {
    "intention": "...",
    "points_a_partager": [],
    "questions_possibles": [],
    "rappel_bienveillant": "..."
  },
  "suggestions.input_snapshot": {
    "session_id": "uuid",
    "period": "last_14_days",
    "included_weekly_summary": true
  },
  "suggestions.prompt_version": "session-prep-v1",
  "suggestions.ai_provider": "OPENAI",
  "suggestions.ai_model": "gpt-4.1-mini"
}
```

### 4.8 Stratégie de prompt versioning

- Prompts stockés dans le backend : `src/ai/prompts/*.prompt.ts`.
- Chaque prompt expose :
  - `version`,
  - `systemPrompt`,
  - `userPromptBuilder`,
  - `zodSchema`,
  - `safetyPolicy`.
- Toute modification incrémente la version.
- La version est stockée dans `suggestions.prompt_version`.

### 4.9 Gestion des urgences et signaux sensibles

MVP recommandé :

- Ajouter une détection simple côté backend sur notes libres avant IA.
- Si mots ou expressions de crise sont détectés :
  - ne pas envoyer à l’IA généraliste,
  - afficher un écran de ressources d’urgence locales,
  - proposer de contacter un professionnel ou service d’urgence,
  - journaliser un `risk_flag` minimal sans contenu brut.

Exemple UX :

```text
Si tu te sens en danger immédiat ou si tu pourrais te faire du mal, appelle les urgences de ton pays maintenant. En France : 3114, 15 ou 112.
```

---

## 5. Plan de sprints — 8 sprints × 2 semaines

### Sprint 1 — Fondations techniques et socle produit

Objectif : disposer d’un monorepo fonctionnel, déployable, avec auth et base de données initiale.

Fonctionnalités livrées :

- Monorepo `apps/web` Next.js et `apps/api` NestJS.
- Supabase project configuré en EU.
- Auth email/password fonctionnelle.
- Page d’accueil, inscription, connexion.
- Environnements Vercel preview et AWS staging.

Tâches techniques :

- Initialiser pnpm workspace ou Turborepo.
- Configurer TypeScript strict, ESLint, Prettier.
- Configurer NestJS avec Prisma.
- Créer migrations PostgreSQL : `users`, `user_consents`, `audit_logs`.
- Intégrer Supabase Auth frontend.
- Middleware backend de validation JWT Supabase.
- Configurer CI GitHub Actions : lint, typecheck, tests unitaires.
- Configurer Sentry frontend/backend.
- Mettre en place `.env.example`.

Critères d’acceptation :

- Un utilisateur peut créer un compte et se connecter.
- Le profil `users` est créé via `/v1/auth/bootstrap`.
- Les consentements obligatoires sont enregistrés.
- CI verte sur PR.
- Preview Vercel disponible.
- API healthcheck disponible sur `/v1/health`.

### Sprint 2 — Onboarding émotionnel et scoring initial

Objectif : transformer l’inscription en première compréhension non clinique du besoin utilisateur.

Fonctionnalités livrées :

- Questionnaire onboarding responsive.
- Enregistrement des réponses.
- Calcul d’un score émotionnel initial.
- Dashboard vide personnalisé après onboarding.

Tâches techniques :

- Créer tables `onboarding_answers`, `emotional_scores`.
- Créer endpoints onboarding.
- Implémenter `ScoringService`.
- Créer composants UI questionnaire : single select, multi select, slider 0-10.
- Ajouter redirections selon statut onboarding.
- Tests unitaires du scoring.
- Audit logs sur consentements et onboarding completion.

Critères d’acceptation :

- Un utilisateur connecté ne peut pas accéder au dashboard sans consentements requis.
- Le questionnaire peut être complété en moins de 5 minutes.
- Un score initial est visible sur le dashboard.
- Aucun wording clinique dans l’interface.
- Les tests unitaires du scoring couvrent au moins les cas bas, moyen, haut et données manquantes.

### Sprint 3 — Tracker quotidien et historique

Objectif : permettre à l’utilisateur de suivre son état émotionnel chaque jour.

Fonctionnalités livrées :

- Tracker quotidien.
- Historique 7/30 jours.
- Graphiques simples par dimension.
- Mise à jour automatique du score courant.

Tâches techniques :

- Créer table `tracker_entries`.
- Créer endpoints tracker.
- Chiffrer les notes libres côté backend avant stockage.
- Créer endpoint scoring history.
- UI formulaire quotidien.
- UI historique et courbes.
- Job de recalcul score si modification d’entrée.
- Tests API tracker.

Critères d’acceptation :

- Un utilisateur peut créer/modifier une entrée par jour.
- Les scores se recalculent après modification.
- Les notes libres ne sont pas stockées en clair.
- L’historique affiche correctement les données sur 7 et 30 jours.
- Les validations empêchent les scores hors 0-10.

### Sprint 4 — Couche IA V1 et résumé hebdomadaire

Objectif : introduire l’IA de manière sûre, contrainte et utile.

Fonctionnalités livrées :

- Génération de résumé hebdomadaire.
- Stockage des suggestions IA.
- Safety checks IA.
- UI carte “Résumé de ta semaine”.

Tâches techniques :

- Créer tables `suggestions`, `ai_requests`.
- Créer `AiProviderGateway`.
- Intégrer OpenAI et préparer interface Claude.
- Implémenter prompt `weekly-summary-v1`.
- Ajouter validation Zod stricte.
- Ajouter safety scan basique.
- Créer endpoint `/v1/ai/weekly-summary`.
- Ajouter job EventBridge/SQS pour génération hebdomadaire.
- Tests avec mocks provider.

Critères d’acceptation :

- Le résumé est généré uniquement avec consentement IA actif.
- La sortie IA est toujours du JSON validé.
- Le contenu est stocké en `suggestions`.
- En cas d’échec IA, l’utilisateur voit un message neutre.
- Les prompts interdisent diagnostic et langage clinique.

### Sprint 5 — Catalogue praticiens et matching déterministe

Objectif : recommander des praticiens pertinents sans dépendre d’un modèle opaque.

Fonctionnalités livrées :

- Back-office minimal d’import praticiens.
- Catalogue praticiens.
- Matching top 3 à 5.
- Explications de matching compréhensibles.

Tâches techniques :

- Créer table `practitioners`.
- Créer endpoints praticiens et matching.
- Implémenter algorithme V1 :
  - spécialités : 35 %,
  - approches préférées : 20 %,
  - langue : 15 %,
  - mode de séance : 15 %,
  - disponibilité : 10 %,
  - budget : 5 %.
- Créer table `matches`.
- UI liste de matches.
- UI fiche praticien.
- Ajouter seed de praticiens vérifiés.

Critères d’acceptation :

- Un utilisateur obtient au moins 3 recommandations si catalogue suffisant.
- Chaque match affiche des raisons lisibles.
- Le score est reproductible et versionné.
- Les praticiens non vérifiés ne sont jamais proposés.
- Les tests couvrent ranking, filtres obligatoires et cold start.

### Sprint 6 — Demande de séance et préparation IA

Objectif : connecter matching et accompagnement concret.

Fonctionnalités livrées :

- Demande de séance.
- Dashboard séances à venir.
- Préparation IA de séance.
- Dashboard praticien minimal.

Tâches techniques :

- Créer table `sessions`.
- Créer endpoints sessions.
- Implémenter statuts `REQUESTED`, `CONFIRMED`, `CANCELLED`, `COMPLETED`.
- Créer prompt `session-prep-v1`.
- UI demande de séance depuis un match.
- UI préparation de séance.
- Email transactionnel SES pour demande de séance.
- Dashboard praticien : demandes en attente et séances à venir.

Critères d’acceptation :

- Un utilisateur peut demander une séance depuis un match.
- Un praticien peut voir et confirmer une demande.
- Une préparation de séance est générée à partir de données minimisées.
- La préparation ne contient aucun diagnostic ni conseil médical.
- Les transitions de statut invalides sont rejetées.

### Sprint 7 — RGPD, sécurité, qualité et observabilité

Objectif : durcir le MVP avant exposition à des bêta utilisateurs.

Fonctionnalités livrées :

- Export de données utilisateur.
- Suppression de compte.
- Centre de consentements.
- Monitoring erreurs et jobs.
- Tableau admin minimal.

Tâches techniques :

- Implémenter export JSON des données.
- Implémenter suppression logique puis purge planifiée.
- Ajouter rotation et séparation des secrets.
- Ajouter rate limiting sur endpoints sensibles.
- Ajouter logs structurés.
- Créer dashboards Sentry/CloudWatch.
- Ajouter tests e2e Playwright sur parcours critiques.
- Revue de sécurité des permissions Supabase RLS/IAM AWS.

Critères d’acceptation :

- Un utilisateur peut demander un export complet.
- Un utilisateur peut retirer son consentement IA, bloquant les futures générations.
- Les endpoints sensibles sont rate-limités.
- Les logs ne contiennent pas de notes libres ni données sensibles.
- Les tests e2e couvrent inscription, onboarding, tracker, matching, séance.

### Sprint 8 — Stabilisation MVP, bêta fermée et livraison

Objectif : livrer un MVP utilisable par un premier groupe pilote.

Fonctionnalités livrées :

- Parcours complet utilisateur.
- Parcours complet praticien minimal.
- Emails transactionnels finalisés.
- Analytics produit RGPD-friendly.
- Documentation d’exploitation.

Tâches techniques :

- Corriger bugs bêta interne.
- Optimiser performance frontend.
- Auditer accessibilité WCAG de base.
- Ajouter pages légales.
- Finaliser runbooks production.
- Configurer backups Supabase.
- Configurer alerting CloudWatch/Sentry.
- Préparer checklist go-live.

Critères d’acceptation :

- Un bêta utilisateur peut s’inscrire, compléter l’onboarding, tracker son état, recevoir un résumé, obtenir un match et demander une séance.
- Un praticien peut recevoir et confirmer une demande.
- Temps de chargement dashboard inférieur à 2,5 s sur 4G correcte.
- Aucune erreur critique Sentry sur smoke test.
- Documentation README complète pour lancer, tester et déployer le projet.

---

## 6. Registre des risques

### 1. Conformité RGPD et données sensibles

Risque : Alyora manipule des données liées au bien-être psychologique pouvant être sensibles au sens RGPD.

Impact : très élevé.

Mitigation :

- Hébergement UE.
- Consentements explicites séparés : privacy, AI processing, health data.
- Minimisation stricte des données.
- Chiffrement des notes libres.
- Export et suppression de compte dès le MVP.
- Audit logs.
- DPA avec tous les sous-traitants.
- Revue juridique avant bêta publique.

### 2. Hallucinations ou formulation clinique par l’IA

Risque : le modèle peut produire un diagnostic, une interprétation excessive ou une recommandation inadaptée.

Impact : très élevé.

Mitigation :

- Prompts très contraints.
- JSON schema validation.
- Safety scan post-génération.
- Température basse.
- Liste de formulations interdites.
- Aucun affichage si validation échoue.
- Disclaimer clair : contenu d’accompagnement non médical.
- Revue humaine d’échantillons avant élargissement bêta.

### 3. Gestion des situations de crise

Risque : un utilisateur exprime une détresse forte dans une note libre ou attend une aide immédiate.

Impact : très élevé.

Mitigation :

- Détection de mots/phrases de crise avant traitement IA.
- Redirection immédiate vers ressources d’urgence.
- Ne pas faire traiter ces contenus par les prompts standards.
- Copy UX préparée avec professionnels.
- Journalisation minimale du flag sans contenu brut.

### 4. Cold start du matching

Risque : catalogue praticiens trop faible, recommandations peu pertinentes ou absence de matches.

Impact : élevé.

Mitigation :

- Algorithme déterministe transparent.
- Seeds manuels de praticiens vérifiés.
- Filtres obligatoires limités au départ.
- Fallback : liste d’attente et collecte de préférences.
- Mesure des acceptations/dismissals pour améliorer pondérations.
- Ciblage géographique réduit au lancement.

### 5. Surcomplexité technique pour une petite équipe

Risque : architecture trop ambitieuse, ralentissant le MVP.

Impact : moyen à élevé.

Mitigation :

- Monorepo simple.
- REST plutôt que microservices.
- NestJS modulaire mais un seul backend.
- IA asynchrone mais pipeline minimal.
- Pas de paiement en sprint initial.
- Pas de visio intégrée MVP : lien externe ou coordination simple.

### 6. Fuite de données dans logs, prompts ou analytics

Risque : notes libres ou données sensibles envoyées à des systèmes non prévus.

Impact : élevé.

Mitigation :

- Redaction middleware logs.
- Interdiction de logger payloads tracker/IA.
- Analytics sans contenu utilisateur.
- Hash des IP.
- `input_snapshot` minimisé.
- Tests automatisés anti-log sur champs sensibles.
- Revue Sentry scrubbing.

### 7. Dépendance aux APIs IA et coûts variables

Risque : indisponibilité, latence, hausse coûts OpenAI/Claude.

Impact : moyen.

Mitigation :

- Gateway provider abstraite.
- Fallback OpenAI/Claude.
- Génération asynchrone via SQS.
- Cache des suggestions hebdomadaires.
- Quotas par utilisateur.
- Monitoring coût par type de suggestion.
- Dégradation gracieuse si IA indisponible.

---

## Ordre de construction recommandé dès lundi matin

1. Créer le monorepo et CI.
2. Brancher Supabase Auth et créer `users`.
3. Implémenter consentements et middleware JWT.
4. Construire onboarding et scoring initial.
5. Ajouter tracker quotidien.
6. Ajouter résumé hebdomadaire IA avec validation stricte.
7. Ajouter catalogue praticiens et matching déterministe.
8. Ajouter demandes de séance.
9. Ajouter préparation IA de séance.
10. Durcir RGPD, export, suppression, observabilité.

## Définition du MVP livrable

Le MVP Alyora est livrable lorsque :

- un utilisateur peut créer un compte,
- accepter les consentements,
- compléter l’onboarding,
- suivre son état émotionnel,
- consulter son évolution,
- recevoir un résumé hebdomadaire non clinique,
- obtenir des recommandations de praticiens,
- demander une séance,
- préparer cette séance avec une synthèse IA sécurisée,
- exporter ou supprimer ses données.
