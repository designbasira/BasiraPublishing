# Changelog - BasiraPublishing

## [Non publié] - 2025-01-30

### Ajouté
- Système de connexion aux comptes sociaux avec Supabase
- Table `social_connections` dans Supabase avec RLS
- Dialog élégant pour la connexion des comptes (remplace le prompt)
- Page "Comptes Connectés" fonctionnelle
- Documentation complète dans le dossier `/docs`
- Support de 5 plateformes: Instagram, TikTok, YouTube, Twitter, Telegram
- Mode démo si Supabase non configuré

### Modifié
- Amélioration du composant `Dialog` avec `React.forwardRef` pour corriger les erreurs de refs
- Refactoring de la logique UPSERT Supabase (insert/update séparés au lieu de upsert avec onConflict)
- Interface de connexion plus élégante avec overlay et animations

### Corrigé
- Erreur PostgreSQL 42P10 lors de la connexion des comptes
- Page blanche au lancement si Supabase non configuré (ajout d'un fallback)
- Dialog qui ne s'affichait pas (erreur de refs React)
- Erreur "Function components cannot be given refs"

### Améliorations UI/UX
- Dialog avec design cohérent au thème de l'application
- Champ de saisie avec placeholder contextuel
- Support du clavier (Entrée pour valider)
- États de chargement visuels
- Messages de confirmation après connexion

### Documentation
- Création du dossier `/docs`
- `SETUP.md`: Architecture et configuration
- `FEATURES.md`: Fonctionnalités détaillées
- `CHANGELOG.md`: Historique des changements

## [Initial] - 2025-01-29

### Ajouté
- Structure du projet React + Vite
- Composants UI avec Radix UI
- Thème sombre avec accents dorés
- Navigation sidebar avec 7 pages
- Configuration Supabase de base
- Déploiement Vercel
- README.md

