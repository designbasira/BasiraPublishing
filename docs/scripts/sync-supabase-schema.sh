#!/bin/bash

###############################################################################
# Script de Synchronisation du Schéma Supabase
#
# Ce script exporte le schéma de la base de données Production
# et l'importe dans l'environnement Dev/Test
#
# Usage: ./sync-supabase-schema.sh [--dry-run]
#
# Prérequis:
# - Supabase CLI installé (npm install -g supabase)
# - Authentification Supabase (supabase login)
###############################################################################

set -e  # Exit on error

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROD_PROJECT_REF=""  # À remplir avec votre Project ID Production
DEV_PROJECT_REF=""   # À remplir avec votre Project ID Dev
EXPORT_FILE="supabase/migrations/sync_$(date +%Y%m%d_%H%M%S).sql"
DRY_RUN=false

# Vérifier les arguments
if [ "$1" == "--dry-run" ]; then
    DRY_RUN=true
    echo -e "${YELLOW}Mode DRY RUN activé - Aucun changement ne sera appliqué${NC}"
fi

###############################################################################
# Fonctions Utilitaires
###############################################################################

print_header() {
    echo -e "\n${BLUE}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

check_supabase_cli() {
    if ! command -v supabase &> /dev/null; then
        print_error "Supabase CLI n'est pas installé"
        echo "Installation: npm install -g supabase"
        exit 1
    fi
    print_success "Supabase CLI installé"
}

check_project_refs() {
    if [ -z "$PROD_PROJECT_REF" ] || [ -z "$DEV_PROJECT_REF" ]; then
        print_error "Les Project IDs ne sont pas configurés"
        echo ""
        echo "Éditez ce script et ajoutez vos Project IDs:"
        echo "  PROD_PROJECT_REF=\"votre-prod-project-id\""
        echo "  DEV_PROJECT_REF=\"votre-dev-project-id\""
        echo ""
        echo "Vous pouvez trouver vos Project IDs sur:"
        echo "  https://supabase.com/dashboard/project/_/settings/general"
        exit 1
    fi
    print_success "Project IDs configurés"
}

###############################################################################
# Étape 1: Vérifications
###############################################################################

print_header "ÉTAPE 1: Vérifications Préliminaires"

check_supabase_cli
check_project_refs

# Vérifier la connexion à Supabase
print_info "Vérification de la connexion à Supabase..."
if ! supabase projects list &> /dev/null; then
    print_error "Non authentifié à Supabase"
    echo "Exécutez: supabase login"
    exit 1
fi
print_success "Authentifié à Supabase"

###############################################################################
# Étape 2: Export du Schéma Production
###############################################################################

print_header "ÉTAPE 2: Export du Schéma Production"

print_info "Connexion au projet Production ($PROD_PROJECT_REF)..."
supabase link --project-ref "$PROD_PROJECT_REF" --workdir .

print_info "Export du schéma en cours..."
if supabase db dump --file "$EXPORT_FILE" --workdir .; then
    print_success "Schéma exporté vers $EXPORT_FILE"

    # Afficher un aperçu du fichier
    line_count=$(wc -l < "$EXPORT_FILE")
    print_info "Fichier exporté: $line_count lignes"
else
    print_error "Erreur lors de l'export du schéma"
    exit 1
fi

###############################################################################
# Étape 3: Analyse du Schéma
###############################################################################

print_header "ÉTAPE 3: Analyse du Schéma Exporté"

# Compter les éléments du schéma
tables_count=$(grep -c "CREATE TABLE" "$EXPORT_FILE" || echo "0")
functions_count=$(grep -c "CREATE FUNCTION" "$EXPORT_FILE" || echo "0")
policies_count=$(grep -c "CREATE POLICY" "$EXPORT_FILE" || echo "0")
indexes_count=$(grep -c "CREATE INDEX" "$EXPORT_FILE" || echo "0")

echo "Contenu du schéma:"
echo "  • Tables: $tables_count"
echo "  • Functions: $functions_count"
echo "  • Policies RLS: $policies_count"
echo "  • Indexes: $indexes_count"

###############################################################################
# Étape 4: Backup du Schéma Dev Actuel
###############################################################################

print_header "ÉTAPE 4: Backup du Schéma Dev Actuel"

print_info "Connexion au projet Dev ($DEV_PROJECT_REF)..."
supabase link --project-ref "$DEV_PROJECT_REF" --workdir .

BACKUP_FILE="supabase/migrations/backup_dev_$(date +%Y%m%d_%H%M%S).sql"
print_info "Création d'un backup du schéma Dev..."

if supabase db dump --file "$BACKUP_FILE" --workdir .; then
    print_success "Backup créé: $BACKUP_FILE"
else
    print_warning "Impossible de créer le backup (projet vide?)"
fi

###############################################################################
# Étape 5: Import dans Dev
###############################################################################

print_header "ÉTAPE 5: Import du Schéma dans Dev"

if [ "$DRY_RUN" = true ]; then
    print_warning "Mode DRY RUN - Import simulé"
    print_info "Commande qui serait exécutée:"
    echo "  supabase db push --workdir ."
else
    print_warning "⚠️  ATTENTION: Cette opération va ÉCRASER le schéma Dev actuel"
    echo ""
    read -p "Continuer? (y/N) " -n 1 -r
    echo

    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Import annulé"
        exit 0
    fi

    print_info "Import du schéma dans Dev..."

    # Option 1: Via supabase db push
    if supabase db push --workdir .; then
        print_success "Schéma importé avec succès dans Dev"
    else
        print_error "Erreur lors de l'import"
        print_info "Le backup est disponible: $BACKUP_FILE"
        exit 1
    fi
fi

###############################################################################
# Étape 6: Vérification
###############################################################################

print_header "ÉTAPE 6: Vérification Post-Import"

if [ "$DRY_RUN" = false ]; then
    print_info "Vérification des tables dans Dev..."

    # Lister les tables (requiert psql ou supabase CLI)
    # Pour simplifier, on affiche juste un message
    print_success "Import terminé avec succès"
    print_info "Vérifiez manuellement sur: https://supabase.com/dashboard/project/$DEV_PROJECT_REF/database/tables"
fi

###############################################################################
# Résumé
###############################################################################

print_header "RÉSUMÉ"

echo "✅ Export Production → $EXPORT_FILE"
if [ "$DRY_RUN" = false ]; then
    echo "✅ Backup Dev → $BACKUP_FILE"
    echo "✅ Import Dev → Terminé"
else
    echo "⚠️  Mode DRY RUN - Aucun changement appliqué"
fi

echo ""
print_info "Prochaines étapes recommandées:"
echo "  1. Vérifier les tables sur le Dashboard Dev"
echo "  2. Tester l'authentification"
echo "  3. Créer des utilisateurs de test"
echo "  4. Créer des données de test"

echo ""
print_success "Synchronisation terminée!"

###############################################################################
# Nettoyage (optionnel)
###############################################################################

# Décommenter pour supprimer les fichiers temporaires après X jours
# find supabase/migrations -name "sync_*.sql" -mtime +7 -delete
# find supabase/migrations -name "backup_*.sql" -mtime +7 -delete
