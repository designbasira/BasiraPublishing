/**
 * TwoFactorVerification - Modal de vérification 2FA lors de la connexion
 */

import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { Shield, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useTheme } from "../contexts/ThemeContext";
import * as OTPAuth from "otpauth";

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('TwoFactorVerification');

interface TwoFactorVerificationProps {
  userId: string;
  userEmail: string;
  onVerified: () => void;
  onCancel: () => void;
}

export function TwoFactorVerification({
  userId,
  userEmail,
  onVerified,
  onCancel,
}: TwoFactorVerificationProps) {
  const { theme } = useTheme();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Charger le secret 2FA de l'utilisateur
  useEffect(() => {
    async function loadSecret() {
      const { data, error } = await supabase
        .from("user_2fa_settings")
        .select("secret_key")
        .eq("user_id", userId)
        .eq("enabled", true)
        .single();

      if (data && !error) {
        setSecretKey(data.secret_key);
      }
    }
    loadSecret();

    // Focus sur l'input
    inputRef.current?.focus();
  }, [userId]);

  // Vérifier le code TOTP
  async function verifyCode() {
    if (code.length !== 6) {
      setError("Le code doit contenir 6 chiffres");
      return;
    }

    if (!secretKey) {
      setError("Erreur de configuration 2FA. Contactez le support.");
      return;
    }

    setVerifying(true);
    setError(null);

    try {
      // Créer l'instance TOTP avec le secret stocké
      const totp = new OTPAuth.TOTP({
        issuer: "BasiraPublishing",
        label: userEmail,
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(secretKey),
      });

      // Valider le code avec une fenêtre de tolérance
      const delta = totp.validate({ token: code, window: 2 });
      const currentCode = totp.generate();
      const directMatch = code === currentCode;

      if (delta !== null || directMatch) {
        // Code valide - marquer la session comme vérifiée 2FA
        sessionStorage.setItem("2fa_verified", "true");
        sessionStorage.setItem("2fa_verified_at", new Date().toISOString());
        onVerified();
      } else {
        setError("Code invalide. Vérifiez votre application d'authentification.");
      }
    } catch (err: any) {
      log.error('Verification error:', err);
      setError("Erreur lors de la vérification. Réessayez.");
    } finally {
      setVerifying(false);
    }
  }

  // Soumettre avec Enter
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && code.length === 6) {
      verifyCode();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: theme === "light" ? "rgba(60, 42, 24, 0.7)" : "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(8px)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <Card
          className="w-full max-w-md p-8"
          style={{
            backgroundColor: theme === "light" ? "var(--bg-tertiary)" : "var(--bg-secondary)",
            borderColor: "var(--border-primary)",
            border: "1px solid",
          }}
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div
              className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: theme === "light" ? "#FEF3C7" : "rgba(209, 156, 5, 0.2)",
              }}
            >
              <Shield className="w-8 h-8 text-gold" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: "var(--text-heading)" }}>
              Vérification à deux facteurs
            </h2>
            <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
              Entrez le code de votre application d'authentification
            </p>
          </div>

          {/* Code Input */}
          <div className="mb-6">
            <Input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ""));
                setError(null);
              }}
              onKeyDown={handleKeyDown}
              className="text-center text-3xl tracking-[0.5em] font-mono h-14"
              style={{
                backgroundColor: theme === "light" ? "#FFFFFF" : undefined,
                color: theme === "light" ? "#2A1F12" : undefined,
                borderColor: error ? "#EF4444" : undefined,
              }}
              disabled={verifying}
            />
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-lg border"
              style={{
                backgroundColor: theme === "light" ? "#FEE2E2" : "rgba(239, 68, 68, 0.1)",
                borderColor: theme === "light" ? "#EF4444" : "rgba(239, 68, 68, 0.3)",
              }}
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <p className="text-sm" style={{ color: theme === "light" ? "#991B1B" : "#FCA5A5" }}>
                  {error}
                </p>
              </div>
            </motion.div>
          )}

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onCancel}
              disabled={verifying}
            >
              Annuler
            </Button>
            <Button
              className="flex-1 gold-gradient hover:gold-glow"
              onClick={verifyCode}
              disabled={verifying || code.length !== 6}
            >
              {verifying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Vérification...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Vérifier
                </>
              )}
            </Button>
          </div>

          {/* Help Text */}
          <p
            className="text-xs text-center mt-6"
            style={{ color: "var(--text-tertiary)" }}
          >
            Ouvrez Google Authenticator, Authy ou une autre application pour obtenir votre code.
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
