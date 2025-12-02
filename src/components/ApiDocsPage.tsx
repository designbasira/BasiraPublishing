import React, { useState } from "react";
import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Copy, Check, Code, Key, BookOpen, Zap, Shield, ExternalLink } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface CodeBlockProps {
  code: string;
  language?: string;
}

function CodeBlock({ code, language = "bash" }: CodeBlockProps) {
  const { theme } = useTheme();
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success("Copié !");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <pre
        className="p-4 rounded-lg overflow-x-auto text-sm font-mono"
        style={{
          backgroundColor: theme === "light" ? "#1F2937" : "#0D0D0D",
          color: "#E5E7EB",
        }}
      >
        <code>{code}</code>
      </pre>
      <button
        onClick={copyToClipboard}
        className="absolute top-2 right-2 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          backgroundColor: theme === "light" ? "#374151" : "#1F1F1F",
        }}
      >
        {copied ? (
          <Check className="w-4 h-4 text-green-400" />
        ) : (
          <Copy className="w-4 h-4 text-gray-400" />
        )}
      </button>
    </div>
  );
}

interface EndpointProps {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  scope: string;
  example?: string;
  response?: string;
}

function Endpoint({ method, path, description, scope, example, response }: EndpointProps) {
  const { theme } = useTheme();
  const [expanded, setExpanded] = useState(false);

  const methodColors = {
    GET: "bg-green-500/20 text-green-400 border-green-500/30",
    POST: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    PUT: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    DELETE: "bg-red-500/20 text-red-400 border-red-500/30",
  };

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{
        backgroundColor: theme === "light" ? "#FFFFFF" : "#1A1A1A",
        borderColor: theme === "light" ? "#E5DDD1" : "#333",
      }}
    >
      <div
        className="flex items-center gap-4 p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <span
          className={`px-3 py-1 rounded text-xs font-bold border ${methodColors[method]}`}
        >
          {method}
        </span>
        <code
          className="flex-1 text-sm font-mono"
          style={{ color: theme === "light" ? "#2A1F12" : "#E5E7EB" }}
        >
          {path}
        </code>
        <span
          className="text-xs px-2 py-1 rounded"
          style={{
            backgroundColor: theme === "light" ? "#FEF3C7" : "rgba(251, 191, 36, 0.1)",
            color: theme === "light" ? "#92400E" : "#FCD34D",
          }}
        >
          {scope}
        </span>
      </div>

      {expanded && (
        <div
          className="p-4 border-t space-y-4"
          style={{ borderColor: theme === "light" ? "#E5DDD1" : "#333" }}
        >
          <p style={{ color: theme === "light" ? "#6B5A48" : "#9CA3AF" }}>
            {description}
          </p>

          {example && (
            <div>
              <h4
                className="text-sm font-semibold mb-2"
                style={{ color: theme === "light" ? "#2A1F12" : "#E5E7EB" }}
              >
                Exemple de requête
              </h4>
              <CodeBlock code={example} />
            </div>
          )}

          {response && (
            <div>
              <h4
                className="text-sm font-semibold mb-2"
                style={{ color: theme === "light" ? "#2A1F12" : "#E5E7EB" }}
              >
                Exemple de réponse
              </h4>
              <CodeBlock code={response} language="json" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ApiDocsPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const API_BASE_URL = "https://xqarjtxkqilfnqtmxnog.supabase.co/functions/v1/api";

  const endpoints: EndpointProps[] = [
    {
      method: "GET",
      path: "/me",
      description: "Récupère les informations de l'utilisateur associé à la clé API.",
      scope: "read",
      example: `curl -X GET "${API_BASE_URL}/me" \\
  -H "x-api-key: bp_votre_cle_api"`,
      response: `{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "created_at": "2025-01-01T00:00:00Z"
  }
}`,
    },
    {
      method: "GET",
      path: "/projects",
      description: "Liste tous les projets de l'utilisateur.",
      scope: "read",
      example: `curl -X GET "${API_BASE_URL}/projects" \\
  -H "x-api-key: bp_votre_cle_api"`,
      response: `{
  "projects": [
    {
      "id": "uuid",
      "name": "Mon Projet",
      "description": "Description...",
      "created_at": "2025-01-01T00:00:00Z"
    }
  ],
  "count": 1
}`,
    },
    {
      method: "GET",
      path: "/projects/:id",
      description: "Récupère un projet spécifique avec ses comptes sociaux connectés.",
      scope: "read",
      example: `curl -X GET "${API_BASE_URL}/projects/uuid-du-projet" \\
  -H "x-api-key: bp_votre_cle_api"`,
      response: `{
  "project": {
    "id": "uuid",
    "name": "Mon Projet",
    "social_connections": [
      {
        "platform": "instagram",
        "username": "@moncompte",
        "connected": true,
        "followers_count": "1500"
      }
    ]
  }
}`,
    },
    {
      method: "POST",
      path: "/projects",
      description: "Crée un nouveau projet.",
      scope: "write",
      example: `curl -X POST "${API_BASE_URL}/projects" \\
  -H "x-api-key: bp_votre_cle_api" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Nouveau Projet", "description": "Ma description"}'`,
      response: `{
  "project": {
    "id": "uuid",
    "name": "Nouveau Projet",
    "description": "Ma description",
    "created_at": "2025-01-01T00:00:00Z"
  }
}`,
    },
    {
      method: "PUT",
      path: "/projects/:id",
      description: "Met à jour un projet existant.",
      scope: "write",
      example: `curl -X PUT "${API_BASE_URL}/projects/uuid-du-projet" \\
  -H "x-api-key: bp_votre_cle_api" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Nouveau Nom"}'`,
    },
    {
      method: "DELETE",
      path: "/projects/:id",
      description: "Supprime un projet.",
      scope: "delete",
      example: `curl -X DELETE "${API_BASE_URL}/projects/uuid-du-projet" \\
  -H "x-api-key: bp_votre_cle_api"`,
    },
    {
      method: "GET",
      path: "/accounts",
      description: "Liste tous les comptes sociaux connectés. Utilisez ?project_id=xxx pour filtrer par projet.",
      scope: "read",
      example: `curl -X GET "${API_BASE_URL}/accounts?project_id=uuid" \\
  -H "x-api-key: bp_votre_cle_api"`,
      response: `{
  "accounts": [
    {
      "id": "uuid",
      "platform": "instagram",
      "username": "@moncompte",
      "connected": true,
      "followers_count": "1500",
      "posts_count": "42"
    }
  ],
  "count": 1
}`,
    },
    {
      method: "GET",
      path: "/posts",
      description: "Liste les publications programmées. Filtres: ?project_id=xxx&status=scheduled&limit=50&offset=0",
      scope: "read",
      example: `curl -X GET "${API_BASE_URL}/posts?status=scheduled" \\
  -H "x-api-key: bp_votre_cle_api"`,
      response: `{
  "posts": [
    {
      "id": "uuid",
      "content": "Mon contenu...",
      "platforms": ["instagram", "facebook"],
      "scheduled_at": "2025-01-15T10:00:00Z",
      "status": "scheduled"
    }
  ],
  "count": 1
}`,
    },
    {
      method: "POST",
      path: "/posts",
      description: "Crée une nouvelle publication programmée.",
      scope: "write",
      example: `curl -X POST "${API_BASE_URL}/posts" \\
  -H "x-api-key: bp_votre_cle_api" \\
  -H "Content-Type: application/json" \\
  -d '{
    "content": "Mon super post !",
    "platforms": ["instagram", "facebook"],
    "scheduled_at": "2025-01-15T10:00:00Z",
    "project_id": "uuid-du-projet"
  }'`,
      response: `{
  "post": {
    "id": "uuid",
    "content": "Mon super post !",
    "platforms": ["instagram", "facebook"],
    "scheduled_at": "2025-01-15T10:00:00Z",
    "status": "scheduled"
  }
}`,
    },
    {
      method: "DELETE",
      path: "/posts/:id",
      description: "Supprime une publication.",
      scope: "delete",
    },
    {
      method: "GET",
      path: "/analytics",
      description: "Récupère un résumé des analytics. Filtres: ?project_id=xxx&platform=instagram",
      scope: "read",
      example: `curl -X GET "${API_BASE_URL}/analytics" \\
  -H "x-api-key: bp_votre_cle_api"`,
      response: `{
  "analytics": {
    "totals": {
      "total_followers": 5000,
      "total_posts": 150,
      "platforms_connected": 3
    },
    "by_platform": [
      {
        "platform": "instagram",
        "followers_count": "3000",
        "posts_count": "100"
      }
    ]
  }
}`,
    },
  ];

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <Code className="w-8 h-8 text-gold" />
          <h1
            className="text-3xl font-bold"
            style={{ color: "var(--text-heading)" }}
          >
            Documentation API
          </h1>
        </div>
        <p style={{ color: "var(--text-secondary)" }}>
          Intégrez BasiraPublishing dans vos applications et automatisez vos
          publications.
        </p>
      </motion.div>

      {/* Quick Start */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card
          className="p-6 mb-6"
          style={{
            backgroundColor:
              theme === "light" ? "#FFFFFF" : "var(--bg-secondary)",
            borderColor: "var(--border-primary)",
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Zap className="w-6 h-6 text-gold" />
            <h2
              className="text-xl font-semibold"
              style={{ color: "var(--text-heading)" }}
            >
              Démarrage Rapide
            </h2>
          </div>

          <div className="space-y-4">
            <div
              className="flex items-start gap-3 p-4 rounded-lg"
              style={{
                backgroundColor:
                  theme === "light" ? "#F9FAFB" : "rgba(255,255,255,0.02)",
              }}
            >
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                <span className="text-gold font-bold">1</span>
              </div>
              <div>
                <h3
                  className="font-medium mb-1"
                  style={{ color: "var(--text-heading)" }}
                >
                  Créez une clé API
                </h3>
                <p
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Allez dans{" "}
                  <a
                    href="/parametres"
                    className="text-gold hover:underline"
                  >
                    Paramètres → Sécurité
                  </a>{" "}
                  et générez une nouvelle clé API.
                </p>
              </div>
            </div>

            <div
              className="flex items-start gap-3 p-4 rounded-lg"
              style={{
                backgroundColor:
                  theme === "light" ? "#F9FAFB" : "rgba(255,255,255,0.02)",
              }}
            >
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                <span className="text-gold font-bold">2</span>
              </div>
              <div>
                <h3
                  className="font-medium mb-1"
                  style={{ color: "var(--text-heading)" }}
                >
                  Incluez la clé dans vos requêtes
                </h3>
                <p
                  className="text-sm mb-2"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Utilisez le header <code className="bg-black/10 px-1 rounded">x-api-key</code> ou <code className="bg-black/10 px-1 rounded">Authorization: Bearer</code>
                </p>
                <CodeBlock
                  code={`curl -X GET "${API_BASE_URL}/projects" \\
  -H "x-api-key: bp_votre_cle_api"`}
                />
              </div>
            </div>

            <div
              className="flex items-start gap-3 p-4 rounded-lg"
              style={{
                backgroundColor:
                  theme === "light" ? "#F9FAFB" : "rgba(255,255,255,0.02)",
              }}
            >
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                <span className="text-gold font-bold">3</span>
              </div>
              <div>
                <h3
                  className="font-medium mb-1"
                  style={{ color: "var(--text-heading)" }}
                >
                  Explorez les endpoints
                </h3>
                <p
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Consultez la documentation ci-dessous pour découvrir toutes
                  les fonctionnalités disponibles.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Authentication */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card
          className="p-6 mb-6"
          style={{
            backgroundColor:
              theme === "light" ? "#FFFFFF" : "var(--bg-secondary)",
            borderColor: "var(--border-primary)",
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-gold" />
            <h2
              className="text-xl font-semibold"
              style={{ color: "var(--text-heading)" }}
            >
              Authentification & Scopes
            </h2>
          </div>

          <p
            className="mb-4"
            style={{ color: "var(--text-secondary)" }}
          >
            Chaque clé API a des permissions (scopes) spécifiques :
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor:
                  theme === "light" ? "#F0FDF4" : "rgba(34, 197, 94, 0.1)",
                borderColor:
                  theme === "light" ? "#BBF7D0" : "rgba(34, 197, 94, 0.2)",
              }}
            >
              <h3 className="font-semibold text-green-600 mb-2">read</h3>
              <p
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                Lecture des projets, comptes, publications et analytics.
              </p>
            </div>

            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor:
                  theme === "light" ? "#EFF6FF" : "rgba(59, 130, 246, 0.1)",
                borderColor:
                  theme === "light" ? "#BFDBFE" : "rgba(59, 130, 246, 0.2)",
              }}
            >
              <h3 className="font-semibold text-blue-600 mb-2">write</h3>
              <p
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                Création et modification de projets et publications.
              </p>
            </div>

            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor:
                  theme === "light" ? "#FEF2F2" : "rgba(239, 68, 68, 0.1)",
                borderColor:
                  theme === "light" ? "#FECACA" : "rgba(239, 68, 68, 0.2)",
              }}
            >
              <h3 className="font-semibold text-red-600 mb-2">delete</h3>
              <p
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                Suppression de projets et publications.
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Base URL */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card
          className="p-6 mb-6"
          style={{
            backgroundColor:
              theme === "light" ? "#FFFFFF" : "var(--bg-secondary)",
            borderColor: "var(--border-primary)",
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-6 h-6 text-gold" />
            <h2
              className="text-xl font-semibold"
              style={{ color: "var(--text-heading)" }}
            >
              URL de Base
            </h2>
          </div>

          <CodeBlock code={API_BASE_URL} />

          <p
            className="mt-3 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Toutes les requêtes doivent être faites vers cette URL de base.
          </p>
        </Card>
      </motion.div>

      {/* Endpoints */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card
          className="p-6"
          style={{
            backgroundColor:
              theme === "light" ? "#FFFFFF" : "var(--bg-secondary)",
            borderColor: "var(--border-primary)",
          }}
        >
          <div className="flex items-center gap-3 mb-6">
            <Key className="w-6 h-6 text-gold" />
            <h2
              className="text-xl font-semibold"
              style={{ color: "var(--text-heading)" }}
            >
              Endpoints
            </h2>
          </div>

          <p
            className="mb-6"
            style={{ color: "var(--text-secondary)" }}
          >
            Cliquez sur un endpoint pour voir les détails et exemples.
          </p>

          <div className="space-y-3">
            {endpoints.map((endpoint, index) => (
              <Endpoint key={index} {...endpoint} />
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Rate Limits */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-6"
      >
        <Card
          className="p-6"
          style={{
            backgroundColor:
              theme === "light"
                ? "#FEF3C7"
                : "rgba(251, 191, 36, 0.1)",
            borderColor:
              theme === "light"
                ? "#F59E0B"
                : "rgba(251, 191, 36, 0.3)",
          }}
        >
          <h3
            className="font-semibold mb-2"
            style={{ color: theme === "light" ? "#92400E" : "#FCD34D" }}
          >
            Limites de taux (Rate Limits)
          </h3>
          <p
            className="text-sm"
            style={{ color: theme === "light" ? "#A16207" : "#FDE68A" }}
          >
            L'API est limitée à <strong>100 requêtes par minute</strong> par
            clé API. Si vous dépassez cette limite, vous recevrez une erreur
            429 (Too Many Requests).
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
