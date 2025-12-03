# 🎯 Coding Interview Platform - LeetCode Style

Une plateforme complète d'entraînement pour les entretiens techniques, inspirée de LeetCode, avec des fonctionnalités de collaboration en temps réel.

## ✨ Nouvelles Fonctionnalités (Style LeetCode)

### 📚 Bibliothèque de Problèmes
- **10+ problèmes** de style LeetCode (Two Sum, Reverse String, FizzBuzz, Valid Parentheses, etc.)
- **3 niveaux de difficulté**: Easy, Medium, Hard
- **Catégories**: Array, String, Hash Table, Dynamic Programming, Math, Stack, etc.
- **Filtrage avancé** par difficulté, catégorie, statut (Solved/To Do)
- **Recherche** par titre ou description
- **Taux d'acceptance** et statistiques pour chaque problème

### 💻 Interface de Résolution
- **Layout split** comme LeetCode:
  - **Panneau gauche**: Description, exemples, contraintes, tags, companies
  - **Panneau droit**: Éditeur Monaco avec sélection de langage
- **3 langages supportés**: JavaScript, Python, Java
- **Code de départ** fourni pour chaque langage
- **Soumission de solutions** avec test cases automatiques
- **Résultats détaillés**: Accepted/Wrong Answer, test cases passés, runtime, memory

### 📊 Système de Suivi
- **Historique des soumissions** pour chaque problème
- **Statistiques utilisateur**:
  - Nombre de problèmes résolus (Total, Easy, Medium, Hard)
  - Streak (jours consécutifs)
  - Taux d'acceptance
- **Tableau des leaders** (leaderboard) global
- **Dashboard personnel** avec progrès et historique

### 🔐 Authentification
- **Inscription/Connexion** avec JWT
- **Mode invité** disponible pour tester sans compte
- **Protection des routes** pour les fonctionnalités premium
- **Profils utilisateurs** avec rôles (candidate, recruiter, admin)

### 🤝 Collaboration Temps Réel (Fonctionnalité Unique)
- **Sessions collaboratives** avec WebSocket
- **Édition simultanée** du code
- **Partage de liens** de session
- **Synchronisation** en temps réel

## 🚀 Démarrage Rapide

### Prérequis
- Node.js 18+
- PostgreSQL 14+
- Docker (pour l'exécution Java)

### 1. Configuration de la Base de Données

```bash
# Se connecter à PostgreSQL
sudo -u postgres psql

# Créer la base de données
CREATE DATABASE coding_interview OWNER tsinjo;
GRANT ALL PRIVILEGES ON DATABASE coding_interview TO tsinjo;
\q

# Appliquer les schémas
cd backend
PGPASSWORD=nantosoa psql -h localhost -p 5432 -U tsinjo -d coding_interview -f database/schema.sql
PGPASSWORD=nantosoa psql -h localhost -p 5432 -U tsinjo -d coding_interview -f database/problems_schema.sql
PGPASSWORD=nantosoa psql -h localhost -p 5432 -U tsinjo -d coding_interview -f database/seed_problems.sql
```

### 2. Configuration Backend

```bash
cd backend

# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env

# Éditer .env avec vos configurations
# DB_NAME=coding_interview
# DB_USER=tsinjo
# DB_PASSWORD=nantosoa
# JWT_SECRET=your-secret-key
# PORT=5000

# Démarrer le serveur
npm run dev
```

### 3. Configuration Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer Vite
npm run dev
```

### 4. Accéder à l'Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📖 Utilisation

### Mode Invité
1. Aller sur http://localhost:5173
2. Cliquer sur "📚 Browse Problems"
3. Choisir un problème et commencer à coder
4. Les soumissions ne seront pas sauvegardées

### Mode Authentifié
1. Créer un compte ou se connecter
2. Accéder au dashboard pour voir vos statistiques
3. Résoudre des problèmes et suivre votre progrès
4. Voir votre historique de soumissions
5. Comparer votre classement sur le leaderboard

### Comptes de Démo
```
Username: demo_candidate
Password: password123
Role: Candidate

Username: demo_recruiter  
Password: password123
Role: Recruiter

Username: tsinjo
Password: password123
Role: Admin
```

## 🗄️ Structure de la Base de Données

### Tables Principales

**`problems`**: Problèmes de programmation
- Titre, description, difficulté, catégorie
- Exemples, contraintes, test cases
- Code de départ par langage
- Statistiques (taux d'acceptance, total soumissions)

**`user_submissions`**: Soumissions utilisateur
- Code, langage, statut (Accepted/Wrong Answer/etc.)
- Test cases passés, runtime, memory
- Résultats détaillés des tests

**`user_solved_problems`**: Tracking des problèmes résolus
- Première/dernière résolution
- Meilleur runtime, nombre de tentatives

**`user_daily_progress`**: Progrès quotidien
- Problèmes résolus par jour
- Calcul du streak

## 🛣️ API Endpoints

### Problèmes
- `GET /api/problems` - Liste des problèmes (avec filtres)
- `GET /api/problems/:slug` - Détails d'un problème
- `POST /api/problems/:slug/submit` - Soumettre une solution
- `GET /api/problems/:slug/submissions` - Historique des soumissions

### Utilisateur
- `GET /api/user/stats` - Statistiques personnelles
- `GET /api/leaderboard` - Tableau des leaders

### Authentification
- `POST /api/auth/signup` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil actuel
- `POST /api/auth/logout` - Déconnexion

### Sessions Collaboratives
- `POST /api/sessions` - Créer une session
- `GET /api/sessions/:id` - Détails d'une session
- `GET /api/users/sessions` - Mes sessions

## 🎨 Pages Frontend

- **`/`** - Page d'accueil
- **`/problems`** - Liste des problèmes (tableau filtrable)
- **`/problem/:slug`** - Résolution d'un problème (split layout)
- **`/login`** - Connexion
- **`/signup`** - Inscription
- **`/dashboard`** - Dashboard utilisateur (protégé)
- **`/session/:id`** - Session collaborative

## 🧪 Tests

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 🐳 Déploiement Docker

```bash
# Build et démarrage
docker-compose up -d

# Vérifier les logs
docker-compose logs -f
```

## 📝 Ajout de Nouveaux Problèmes

```sql
INSERT INTO problems (
  slug, title, description, difficulty, category,
  examples, constraints, test_cases, starter_code, tags
) VALUES (
  'your-problem-slug',
  'Your Problem Title',
  'Problem description...',
  'Easy', -- or 'Medium', 'Hard'
  'Array',
  '[{"input":"...","output":"..."}]'::jsonb,
  'Constraints text...',
  '[{"input":{...},"expected_output":...}]'::jsonb,
  '{"javascript":"...","python":"...","java":"..."}'::jsonb,
  ARRAY['Array', 'Hash Table']
);
```

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour proposer des nouveautés :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📜 Licence

Ce projet est sous licence MIT.

## 🙏 Remerciements

- Inspiré par LeetCode, HackerRank, et CodeSignal
- Utilise Monaco Editor (VS Code editor)
- Pyodide pour l'exécution Python dans le navigateur
- sql.js pour l'exécution SQL
- Docker pour l'exécution Java sécurisée

## 📞 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Email: support@coding-interview-platform.com

---

**Happy Coding! 🚀**
