#!/bin/bash

# Script pour configurer automatiquement les variables d'environnement Vercel
# Usage: bash scripts/setup-vercel-env.sh

echo "🚀 Configuration automatique des variables d'environnement Vercel"
echo "=================================================================="
echo ""

# Vérifier si Vercel CLI est installé
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI n'est pas installé"
    echo ""
    echo "Installation en cours..."
    npm install -g vercel
    echo "✅ Vercel CLI installé"
    echo ""
fi

# Se connecter à Vercel (si pas déjà connecté)
echo "🔐 Connexion à Vercel..."
vercel login

echo ""
echo "📝 Ajout des variables d'environnement..."
echo ""

# Fonction pour ajouter une variable d'environnement
add_env_var() {
    local name=$1
    local value=$2
    echo "  → Ajout de $name..."
    vercel env add "$name" preview production <<EOF
$value
EOF
}

# Ajouter toutes les variables
add_env_var "VITE_SUPABASE_URL" "https://cyyahmwjvfnyqjbekaom.supabase.co"

add_env_var "VITE_SUPABASE_ANON_KEY" "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5eWFobXdqdmZueXFqYmVrYW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODU0ODUsImV4cCI6MjA3NzE2MTQ4NX0.jhWy6LOkHExM1hLXb8DhRLn9j7v_0tT35p5dC34i-rA"

add_env_var "VITE_APP_URL" "https://basirapublishing.com"

add_env_var "VITE_INSTAGRAM_CLIENT_ID" "763455173374867"

add_env_var "VITE_INSTAGRAM_CLIENT_SECRET" "279166255496269e03212235f31c25a"

add_env_var "VITE_TIKTOK_CLIENT_KEY" "sbawcwmqqdfczfstyo"

add_env_var "VITE_TIKTOK_CLIENT_SECRET" "XN4KEjiQSghhipMLkCZj5G1sJcNotV93"

add_env_var "VITE_TIKTOK_REDIRECT_URI" "https://basirapublishing.com/auth/callback/tiktok"

add_env_var "VITE_YOUTUBE_CLIENT_ID" "320918778481-neebgd9a37fv5vuh4fb47krss54amjs3.apps.googleusercontent.com"

add_env_var "VITE_YOUTUBE_CLIENT_SECRET" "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"

add_env_var "VITE_FACEBOOK_APP_ID" "24854724030832799"

add_env_var "VITE_FACEBOOK_APP_SECRET" "0d17cb689894977544aa6a81161774f6"

echo ""
echo "✅ Toutes les variables ont été ajoutées !"
echo ""
echo "📦 Re-déploiement en cours..."
git commit --allow-empty -m "chore: Trigger redeploy after env vars setup"
git push origin Environement-Dev

echo ""
echo "🎉 Configuration terminée !"
echo "⏱️  Attendez 1-2 minutes que Vercel redéploie"
echo "🔗 Puis testez votre URL preview"
