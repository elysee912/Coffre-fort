# Health Vault Pro — Backend

API REST Express + Prisma + MySQL pour la gestion du coffre-fort médical.

## Prérequis

- Node.js 18+
- MySQL 8+ (ou MariaDB 10.6+)

## Installation

```bash
npm install
```

## Configuration

Copiez `.env.example` en `.env` et adaptez les variables :

```bash
cp .env.example .env
```

Variables importantes :
| Variable | Description | Défaut |
|---|---|---|
| `DATABASE_URL` | URL connexion MySQL | `mysql://root:password@localhost:3306/health_vault` |
| `JWT_SECRET` | Clé secrète JWT (min 32 chars) | — |
| `PORT` | Port du serveur | `8080` |
| `CORS_ORIGIN` | URL du frontend | `http://localhost:5173` |
| `UPLOAD_DIR` | Dossier de stockage des fichiers chiffrés | `./uploads` |
| `MAX_FILE_SIZE_MB` | Taille max des fichiers | `25` |

## Base de données

```bash
# Créer la base de données MySQL
mysql -u root -p -e "CREATE DATABASE health_vault CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Appliquer les migrations
npm run prisma:migrate

# (OU en production)
npm run prisma:deploy

# Générer le client Prisma
npm run prisma:generate

# Insérer les données de test
npm run seed
```

### Comptes de test (après seed)
| Identifiant | Mot de passe | Rôle |
|---|---|---|
| `admin` | `Admin123!` | Administrateur |
| `dr.laurent` | `Doctor123!` | Médecin |
| `jean.dupont` | `Patient123!` | Patient |

## Démarrage

```bash
# Développement (hot-reload)
npm run dev

# Production
npm run build
npm start
```

## Routes API

| Méthode | URL | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Connexion | Public |
| POST | `/api/auth/logout` | Déconnexion | JWT |
| GET | `/api/auth/me` | Profil token | JWT |
| GET | `/api/profile` | Mon profil | JWT |
| PUT | `/api/profile` | Modifier profil | JWT |
| PUT | `/api/profile/password` | Changer mdp | JWT |
| GET | `/api/patients` | Liste patients | JWT |
| POST | `/api/patients` | Créer patient | Admin/Doctor |
| POST | `/api/patients/access` | Accès par code | Public |
| GET | `/api/documents` | Liste documents | JWT |
| POST | `/api/documents/upload` | Upload fichier | JWT |
| GET | `/api/documents/:id/download` | Télécharger | JWT |
| GET | `/api/documents/:id/preview` | Prévisualiser | JWT |
| GET | `/api/users` | Liste utilisateurs | Admin |
| GET | `/api/audit` | Logs d'audit | Admin |
| GET | `/api/system/status` | Statut système | Admin |
| GET | `/api/system/alerts` | Alertes système | Admin |
| GET | `/api/medical/medecins` | Liste médecins | JWT |
| GET | `/api/medical/dossiers/:id` | Dossier médical | JWT |
| GET | `/api/notifications` | Notifications | JWT |
