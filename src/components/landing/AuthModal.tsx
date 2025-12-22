import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { useTranslation } from "react-i18next";
import { getSupabaseClient } from "../../api/supabaseClient";
import { useTheme } from "../../contexts/ThemeContext";

import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('AuthModal');

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "login" | "signup";
  onSwitchMode: (mode: "login" | "signup") => void;
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, mode, onSwitchMode, onSuccess }: AuthModalProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    acceptTerms: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();

      if (mode === "signup") {
        // Inscription avec email/password
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              first_name: formData.firstName,
              last_name: formData.lastName,
              full_name: `${formData.firstName} ${formData.lastName}`,
            },
          },
        });

        if (signUpError) throw signUpError;

        log.debug('Inscription réussie:', data);

        // Afficher un message de confirmation
        setError("Vérifiez votre email pour confirmer votre compte !");

        // Attendre 2 secondes puis fermer
        setTimeout(() => {
          if (onSuccess) onSuccess();
          onClose();
        }, 2000);

      } else {
        // Connexion avec email/password
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (signInError) throw signInError;

        log.debug('Connexion réussie:', data);

        if (onSuccess) onSuccess();
        onClose();

        // La redirection vers le dashboard est gérée automatiquement par App.tsx via onAuthStateChange
      }
    } catch (err: any) {
      console.error("Erreur d'authentification:", err);
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();

      // Toujours utiliser l'URL de production pour les redirections OAuth
      const productionUrl = import.meta.env.VITE_APP_URL || 'https://basirapublishing.com';

      const { data, error: googleError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${productionUrl}/dashboard`,
          queryParams: {
            prompt: 'select_account', // Force Google à afficher le sélecteur de compte
          },
        },
      });

      if (googleError) throw googleError;

      log.debug('Redirection vers Google OAuth:', data);

      // La redirection se fait automatiquement
      // Supabase redirigera l'utilisateur vers Google, puis vers le dashboard en production
    } catch (err: any) {
      log.error('Erreur Google Sign-In:', err);
      setError(err.message || "Erreur lors de la connexion avec Google");
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 backdrop-blur-sm"
            style={{
              backgroundColor: theme === 'light'
                ? 'rgba(217, 207, 187, 0.8)'
                : 'rgba(10, 10, 15, 0.8)',
            }}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md rounded-2xl p-8"
              style={{
                border: theme === 'light'
                  ? '1px solid rgba(244, 175, 55, 0.35)'
                  : '1px solid rgba(212, 175, 55, 0.3)',
                background: theme === 'light'
                  ? 'rgba(217, 207, 187, 0.95)'
                  : '#13131A',
                backdropFilter: theme === 'light' ? 'blur(18px)' : 'none',
                boxShadow: theme === 'light'
                  ? '0 20px 45px rgba(33, 24, 14, 0.18)'
                  : '0 0 60px rgba(212, 175, 55, 0.2)',
              }}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                style={{
                  color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme === 'light' ? 'rgba(244, 175, 55, 0.2)' : 'rgba(212, 175, 55, 0.1)';
                  e.currentTarget.style.color = theme === 'light' ? '#d19c05' : '#d4af37';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)';
                }}
              >
                <X className="h-5 w-5" />
              </button>

              {/* Header */}
              <div className="mb-8">
                <h2
                  className="mb-2 text-3xl font-bold"
                  style={{
                    color: theme === 'light' ? '#d19c05' : 'transparent',
                    backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37)',
                    backgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
                  }}
                >
                  {t(`landing.auth.${mode}.title`)}
                </h2>
                <p
                  className="text-sm"
                  style={{
                    color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                  }}
                >
                  {t(`landing.auth.${mode}.subtitle`)}
                </p>
              </div>

              {/* Error/Success Message */}
              {error && (
                <div className={`mb-6 rounded-lg p-4 ${
                  error.includes("Vérifiez")
                    ? "bg-green-500/10 border border-green-500/30 text-green-400"
                    : "bg-red-500/10 border border-red-500/30 text-red-400"
                }`}>
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Google Sign-In */}
              <Button
                onClick={handleGoogleSignIn}
                disabled={loading}
                variant="outline"
                className="w-full mb-6 disabled:opacity-50"
                style={{
                  backgroundColor: theme === 'light' ? '#FFFFFF' : '#1A1A24',
                  color: theme === 'light' ? '#3a3a3a' : '#d4af37',
                  borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
                }}
              >
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                {t("landing.auth.google_signin")}
              </Button>

              {/* Separator */}
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div
                    className="w-full border-t"
                    style={{
                      borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
                    }}
                  />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span
                    className="px-4"
                    style={{
                      backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.95)' : '#13131A',
                      color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                    }}
                  >
                    {t("landing.auth.separator")}
                  </span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label
                        className="text-sm"
                        style={{
                          color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                        }}
                      >
                        {t("landing.auth.fields.first_name")}
                      </label>
                      <div className="relative">
                        <User
                          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                          style={{
                            color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                          }}
                        />
                        <Input
                          type="text"
                          placeholder={t("landing.auth.fields.first_name_placeholder")}
                          value={formData.firstName}
                          onChange={(e) =>
                            setFormData({ ...formData, firstName: e.target.value })
                          }
                          className="pl-10"
                          style={{
                            borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
                            backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.7)' : '#1A1A24',
                            color: theme === 'light' ? '#3a3a3a' : '#F5F5F7',
                          }}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label
                        className="text-sm"
                        style={{
                          color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                        }}
                      >
                        {t("landing.auth.fields.last_name")}
                      </label>
                      <div className="relative">
                        <User
                          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                          style={{
                            color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                          }}
                        />
                        <Input
                          type="text"
                          placeholder={t("landing.auth.fields.last_name_placeholder")}
                          value={formData.lastName}
                          onChange={(e) =>
                            setFormData({ ...formData, lastName: e.target.value })
                          }
                          className="pl-10"
                          style={{
                            borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
                            backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.7)' : '#1A1A24',
                            color: theme === 'light' ? '#3a3a3a' : '#F5F5F7',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label
                    className="text-sm"
                    style={{
                      color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                    }}
                  >
                    {t("landing.auth.fields.email")}
                  </label>
                  <div className="relative">
                    <Mail
                      className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                      style={{
                        color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                      }}
                    />
                    <Input
                      type="email"
                      placeholder={t("landing.auth.fields.email_placeholder")}
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="pl-10"
                      style={{
                        borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
                        backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.7)' : '#1A1A24',
                        color: theme === 'light' ? '#3a3a3a' : '#F5F5F7',
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    className="text-sm"
                    style={{
                      color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                    }}
                  >
                    {t("landing.auth.fields.password")}
                  </label>
                  <div className="relative">
                    <Lock
                      className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                      style={{
                        color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                      }}
                    />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder={t("landing.auth.fields.password_placeholder")}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className="pl-10 pr-10"
                      style={{
                        borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
                        backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.7)' : '#1A1A24',
                        color: theme === 'light' ? '#3a3a3a' : '#F5F5F7',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                      style={{
                        color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = theme === 'light' ? '#d19c05' : '#d4af37';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)';
                      }}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {mode === "login" && (
                  <div className="flex justify-end">
                    <a
                      href="#"
                      className="text-sm hover:underline"
                      style={{
                        color: theme === 'light' ? '#d19c05' : '#d4af37',
                      }}
                    >
                      {t("landing.auth.forgot_password")}
                    </a>
                  </div>
                )}

                {mode === "signup" && (
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="terms"
                      checked={formData.acceptTerms}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, acceptTerms: checked as boolean })
                      }
                      className="mt-1 data-[state=checked]:bg-[#d4af37] data-[state=checked]:border-[#d4af37]"
                      style={{
                        borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.4)' : 'rgba(212, 175, 55, 0.4)',
                      }}
                    />
                    <label
                      htmlFor="terms"
                      className="text-sm"
                      style={{
                        color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                      }}
                    >
                      {t("landing.auth.accept_terms")}{" "}
                      <a
                        href="#"
                        className="hover:underline"
                        style={{
                          color: theme === 'light' ? '#d19c05' : '#d4af37',
                        }}
                      >
                        {t("landing.auth.terms")}
                      </a>{" "}
                      {t("landing.auth.and")}{" "}
                      <a
                        href="#"
                        className="hover:underline"
                        style={{
                          color: theme === 'light' ? '#d19c05' : '#d4af37',
                        }}
                      >
                        {t("landing.auth.privacy")}
                      </a>
                    </label>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full text-[#0A0A0F] disabled:opacity-50 transition-all"
                  style={{
                    background: 'linear-gradient(to right, #d4af37, #FFD700)',
                    boxShadow: theme === 'light'
                      ? '0 4px 12px rgba(244, 175, 55, 0.4)'
                      : 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = theme === 'light'
                      ? '0 8px 24px rgba(244, 175, 55, 0.6)'
                      : '0 0 40px rgba(212, 175, 55, 0.8)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = theme === 'light'
                      ? '0 4px 12px rgba(244, 175, 55, 0.4)'
                      : 'none';
                  }}
                >
                  {loading ? "Chargement..." : t(`landing.auth.${mode}_button`)}
                </Button>
              </form>

              {/* Switch Mode */}
              <div
                className="mt-6 text-center text-sm"
                style={{
                  color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                }}
              >
                {mode === "login" ? (
                  <>
                    {t("landing.auth.no_account")}{" "}
                    <button
                      onClick={() => onSwitchMode("signup")}
                      className="hover:underline"
                      style={{
                        color: theme === 'light' ? '#d19c05' : '#d4af37',
                      }}
                    >
                      {t("landing.auth.signup_link")}
                    </button>
                  </>
                ) : (
                  <>
                    {t("landing.auth.have_account")}{" "}
                    <button
                      onClick={() => onSwitchMode("login")}
                      className="hover:underline"
                      style={{
                        color: theme === 'light' ? '#d19c05' : '#d4af37',
                      }}
                    >
                      {t("landing.auth.login_link")}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}