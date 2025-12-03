import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { User, Bell, Shield, CreditCard, Key, Loader2, Upload, Check, Copy, Eye, EyeOff, Trash2, Plus, ShieldCheck, AlertTriangle } from "lucide-react";
import { getSupabaseClient } from "../api/supabaseClient";
import { useTranslation } from "react-i18next";
import { changeLanguage } from "../lib/i18n";
import { useTheme } from "../contexts/ThemeContext";
import { toast } from "sonner";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

// Types pour les API Keys
interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  created_at: string;
  last_used_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

// Types pour 2FA
interface TwoFactorSettings {
  enabled: boolean;
  verified_at: string | null;
}

// Types
interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  company: string;
  avatar_url: string;
}

interface UserPreferences {
  language: string;
  darkMode: boolean;
  notifications: {
    scheduledPosts: boolean;
    newComments: boolean;
    socialMentions: boolean;
    weeklyReports: boolean;
    appUpdates: boolean;
    realtimeAlerts: boolean;
    importantStats: boolean;
    publicationReminders: boolean;
  };
}

// Langues disponibles (les mêmes que sur la landing page)
const AVAILABLE_LANGUAGES = [
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "pt-BR", name: "Português", flag: "🇧🇷" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "id", name: "Bahasa Indonesia", flag: "🇮🇩" },
];

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Debounce timer pour la sauvegarde auto des notifications
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile>({
    id: "",
    email: "",
    first_name: "",
    last_name: "",
    company: "",
    avatar_url: "",
  });

  // Récupérer la langue actuelle depuis i18n, localStorage ou défaut
  const getCurrentLanguage = () => {
    // Priorité: i18n.language (actif) > localStorage (clé utilisée par l'app) > défaut "fr"
    const i18nLang = i18n.language;
    // La clé utilisée par l'application est 'basirapublishing_language' (voir src/lib/i18n.ts)
    const storedLang = localStorage.getItem('basirapublishing_language');
    const result = i18nLang || storedLang || "fr";
    console.log('[Settings] getCurrentLanguage:', { i18nLang, storedLang, result });
    return result;
  };

  const [preferences, setPreferences] = useState<UserPreferences>({
    language: getCurrentLanguage(),
    darkMode: true,
    notifications: {
      scheduledPosts: true,
      newComments: true,
      socialMentions: true,
      weeklyReports: true,
      appUpdates: true,
      realtimeAlerts: true,
      importantStats: true,
      publicationReminders: true,
    },
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // États pour 2FA
  const [twoFactorSettings, setTwoFactorSettings] = useState<TwoFactorSettings>({
    enabled: false,
    verified_at: null,
  });
  const [enabling2FA, setEnabling2FA] = useState(false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [totpInstance, setTotpInstance] = useState<OTPAuth.TOTP | null>(null);
  const [twoFAError, setTwoFAError] = useState<string | null>(null); // Message d'erreur 2FA visible
  const isGenerating2FARef = useRef(false); // Ref pour empêcher les appels multiples

  // États pour API Keys
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loadingApiKeys, setLoadingApiKeys] = useState(false);
  const [showNewKeyDialog, setShowNewKeyDialog] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>(["read"]);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [creatingKey, setCreatingKey] = useState(false);
  const [deletingKeyId, setDeletingKeyId] = useState<string | null>(null);
  const [showKeyId, setShowKeyId] = useState<string | null>(null);
  const [keyCopied, setKeyCopied] = useState(false); // État pour l'animation de copie

  // Charger les données utilisateur
  useEffect(() => {
    console.log("[Settings] useEffect triggered - loading data");

    // Timeout de sécurité: si le chargement prend plus de 5 secondes, forcer la fin du loading
    const safetyTimeout = setTimeout(() => {
      console.warn("[Settings] Safety timeout triggered - forcing loading to false");
      setLoading(false);
    }, 5000);

    // Charger les données en parallèle
    Promise.all([
      loadUserData(),
      load2FASettings(),
      loadApiKeys()
    ]).catch(err => {
      console.error("[Settings] Error loading data:", err);
      setLoading(false);
    }).finally(() => {
      clearTimeout(safetyTimeout);
    });

    // Cleanup du timeout au démontage
    return () => {
      clearTimeout(safetyTimeout);
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Synchroniser la langue des préférences avec i18n quand i18n change
  useEffect(() => {
    const currentLang = i18n.language;
    if (currentLang && currentLang !== preferences.language) {
      setPreferences(prev => ({ ...prev, language: currentLang }));
    }
  }, [i18n.language]);

  // Fonction de sauvegarde automatique des notifications (debounced)
  const autoSaveNotifications = useCallback(async (newPreferences: UserPreferences) => {
    // Annuler le timeout précédent
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Attendre 500ms avant de sauvegarder (debounce)
    saveTimeoutRef.current = setTimeout(async () => {
      setSavingNotifications(true);
      try {
        const supabase = getSupabaseClient();

        // Sauvegarder dans localStorage
        localStorage.setItem('user_preferences', JSON.stringify(newPreferences));

        // Essayer de sauvegarder dans Supabase (si l'utilisateur est connecté)
        if (user?.id) {
          const { error } = await supabase
            .from("user_preferences")
            .upsert({
              user_id: user.id,
              language: newPreferences.language,
              dark_mode: newPreferences.darkMode,
              notifications: newPreferences.notifications,
              updated_at: new Date().toISOString(),
            });

          if (error) {
            console.warn("[Settings] Could not save to Supabase:", error);
          }
        }

        toast.success(t('dashboard.settings.notifications.saved_auto') || "Préférences sauvegardées");
      } catch (error) {
        console.error("[Settings] Auto-save error:", error);
        toast.error(t('dashboard.settings.messages.error_saving') || "Erreur de sauvegarde");
      } finally {
        setSavingNotifications(false);
      }
    }, 500);
  }, [user, t]);

  // Fonction pour changer une préférence de notification avec auto-save
  const handleNotificationChange = useCallback((key: keyof UserPreferences['notifications'], checked: boolean) => {
    const newPreferences = {
      ...preferences,
      notifications: {
        ...preferences.notifications,
        [key]: checked,
      },
    };
    setPreferences(newPreferences);
    autoSaveNotifications(newPreferences);
  }, [preferences, autoSaveNotifications]);

  async function loadUserData() {
    const startTime = performance.now();

    try {
      const supabase = getSupabaseClient();

      // Charger UNIQUEMENT l'utilisateur (1 seule requête critique)
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        console.log("[Settings] No user logged in");
        setLoading(false);
        return;
      }

      setUser(user);

      // Utiliser DIRECTEMENT les métadonnées user (pas de requête DB)
      // Les métadonnées sont déjà chargées avec getUser()
      setProfile({
        id: user.id,
        email: user.email || "",
        first_name: user.user_metadata?.first_name || "",
        last_name: user.user_metadata?.last_name || "",
        company: user.user_metadata?.company || "",
        avatar_url: user.user_metadata?.avatar_url || "",
      });

      // Charger les préférences - priorité: Supabase > localStorage > défaut
      // Utiliser la langue actuelle de i18n ou celle stockée dans localStorage
      const currentLanguage = getCurrentLanguage();
      let loadedPrefs: UserPreferences | null = null;

      // 1. Essayer de charger depuis Supabase
      try {
        const { data: dbPrefs, error } = await supabase
          .from("user_preferences")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (!error && dbPrefs) {
          loadedPrefs = {
            // IMPORTANT: Toujours utiliser la langue active de i18n (celle que l'utilisateur a sélectionnée)
            // et non celle de la base de données qui peut être obsolète
            language: currentLanguage,
            darkMode: dbPrefs.dark_mode ?? true,
            notifications: dbPrefs.notifications || preferences.notifications,
          };
          console.log("[Settings] Loaded preferences from Supabase, using i18n language:", currentLanguage);

          // Mettre à jour la langue dans Supabase si elle diffère
          if (dbPrefs.language !== currentLanguage) {
            console.log("[Settings] Syncing language to Supabase:", currentLanguage);
            supabase
              .from("user_preferences")
              .update({ language: currentLanguage })
              .eq("user_id", user.id)
              .then(() => console.log("[Settings] Language synced to Supabase"));
          }
        }
      } catch (dbError) {
        console.warn("[Settings] Could not load from Supabase:", dbError);
      }

      // 2. Fallback: localStorage
      if (!loadedPrefs) {
        const localPrefs = localStorage.getItem('user_preferences');
        if (localPrefs) {
          try {
            const parsedPrefs = JSON.parse(localPrefs);
            loadedPrefs = {
              ...parsedPrefs,
              language: currentLanguage,
            };
            console.log("[Settings] Loaded preferences from localStorage");
          } catch (parseError) {
            console.log("[Settings] Error parsing localStorage preferences");
          }
        }
      }

      // 3. Appliquer les préférences chargées ou utiliser les défauts
      if (loadedPrefs) {
        setPreferences(loadedPrefs);
        // Synchroniser localStorage avec les données chargées
        localStorage.setItem('user_preferences', JSON.stringify(loadedPrefs));
      } else {
        // Utiliser les valeurs par défaut avec la langue actuelle
        setPreferences({
          ...preferences,
          language: currentLanguage,
        });
      }

      const endTime = performance.now();
      console.log(`[Settings] Page loaded in ${(endTime - startTime).toFixed(2)}ms`);

    } catch (error) {
      console.error("[Settings] Error loading user data:", error);
    } finally {
      console.log("[Settings] loadUserData finished, setting loading to false");
      setLoading(false);
    }
  }

  // Sauvegarder le profil
  async function handleSaveProfile() {
    setSaving(true);
    setMessage(null);

    try {
      const supabase = getSupabaseClient();

      // Sauvegarder dans localStorage en backup
      localStorage.setItem('user_profile', JSON.stringify(profile));

      // Toujours mettre à jour les métadonnées de l'utilisateur (ça marche toujours)
      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          first_name: profile.first_name,
          last_name: profile.last_name,
          full_name: `${profile.first_name} ${profile.last_name}`,
          company: profile.company, // Ajouter company dans les métadonnées
        },
      });

      if (metadataError) throw metadataError;

      // Essayer de mettre à jour la table user_profiles (peut échouer si elle n'existe pas)
      try {
        const { error: profileError } = await supabase
          .from("user_profiles")
          .upsert({
            id: user.id,
            email: profile.email,
            first_name: profile.first_name,
            last_name: profile.last_name,
            company: profile.company,
            avatar_url: profile.avatar_url,
            updated_at: new Date().toISOString(),
          });

        if (profileError) {
          console.warn("[Settings] Could not save to user_profiles table:", profileError);
        }
      } catch (tableError) {
        console.warn("[Settings] Table user_profiles may not exist:", tableError);
      }

      setMessage({ type: "success", text: t('dashboard.settings.messages.profile_updated') });

      // Recharger les données
      await loadUserData();

    } catch (error: any) {
      console.error("[Settings] Error saving profile:", error);
      setMessage({ type: "error", text: error.message || t('dashboard.settings.messages.error_saving') });
    } finally {
      setSaving(false);
    }
  }

  // Upload d'avatar
  async function handleAvatarUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: t('dashboard.settings.messages.image_too_large') });
      return;
    }

    setUploadingAvatar(true);
    setMessage(null);

    try {
      const supabase = getSupabaseClient();

      // Convertir l'image en base64 pour l'instant (jusqu'à ce que le bucket soit créé)
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;

        // Mettre à jour le profil avec la nouvelle URL base64
        setProfile({ ...profile, avatar_url: base64String });

        // Sauvegarder dans les métadonnées user
        try {
          await supabase.auth.updateUser({
            data: {
              avatar_url: base64String,
            },
          });

          // Essayer de sauvegarder dans la table aussi (si elle existe)
          try {
            await supabase
              .from("user_profiles")
              .upsert({
                id: user.id,
                avatar_url: base64String,
                updated_at: new Date().toISOString(),
              });
          } catch (tableError) {
            console.warn("[Settings] Could not save avatar to user_profiles:", tableError);
          }

          setMessage({ type: "success", text: t('dashboard.settings.messages.photo_updated') });
        } catch (error: any) {
          console.error("[Settings] Error saving avatar:", error);
          setMessage({ type: "error", text: t('dashboard.settings.messages.error_saving') });
        } finally {
          setUploadingAvatar(false);
        }
      };

      reader.readAsDataURL(file);

    } catch (error: any) {
      console.error("[Settings] Error uploading avatar:", error);
      setMessage({ type: "error", text: error.message || t('dashboard.settings.messages.error_uploading') });
      setUploadingAvatar(false);
    }
  }

  // Sauvegarder les préférences
  async function handleSavePreferences() {
    setSaving(true);
    setMessage(null);

    try {
      const supabase = getSupabaseClient();

      // Utiliser la fonction centralisée pour changer la langue
      // Elle met à jour localStorage ET i18n en même temps
      await changeLanguage(preferences.language);

      // Sauvegarder les autres préférences dans localStorage
      localStorage.setItem('user_preferences', JSON.stringify(preferences));

      // Essayer de sauvegarder dans la table (si elle existe) - OPTIONNEL
      try {
        const { error } = await supabase
          .from("user_preferences")
          .upsert({
            user_id: user.id,
            language: preferences.language,
            dark_mode: preferences.darkMode,
            notifications: preferences.notifications,
            updated_at: new Date().toISOString(),
          });

        if (error) {
          console.warn("[Settings] Could not save preferences to database:", error);
        }
      } catch (tableError) {
        console.warn("[Settings] Table user_preferences may not exist:", tableError);
      }

      setMessage({ type: "success", text: t('dashboard.settings.messages.preferences_saved') });

    } catch (error: any) {
      console.error("[Settings] Error saving preferences:", error);
      setMessage({ type: "error", text: error.message || t('dashboard.settings.messages.error_saving') });
    } finally {
      setSaving(false);
    }
  }

  // Charger les paramètres 2FA
  async function load2FASettings() {
    try {
      const supabase = getSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("user_2fa_settings")
        .select("enabled, verified_at")
        .eq("user_id", user.id)
        .single();

      if (!error && data) {
        setTwoFactorSettings({
          enabled: data.enabled,
          verified_at: data.verified_at,
        });
      }
    } catch (err) {
      console.warn("[Settings] Could not load 2FA settings:", err);
    }
  }

  // Activer/Désactiver 2FA
  async function handle2FAToggle(enabled: boolean) {
    console.log("[Settings] handle2FAToggle called with:", enabled);

    // Empêcher les appels multiples avec ref (plus fiable que state)
    if (isGenerating2FARef.current) {
      console.log("[Settings] Already generating 2FA (ref), ignoring...");
      return;
    }

    // Empêcher les appels multiples avec state
    if (enabling2FA) {
      console.log("[Settings] Already processing 2FA toggle (state), ignoring...");
      return;
    }

    // Si on veut activer et que le setup est déjà affiché avec un QR code, ne rien faire
    if (enabled && show2FASetup && qrCodeDataUrl) {
      console.log("[Settings] 2FA setup already shown with QR code, ignoring...");
      return;
    }

    if (enabled) {
      // Marquer comme en cours de génération
      isGenerating2FARef.current = true;

      // Générer un nouveau secret TOTP
      setEnabling2FA(true);
      toast.info("Génération du QR code...");

      try {
        const supabase = getSupabaseClient();
        const { data: { user: currentUser } } = await supabase.auth.getUser();

        if (!currentUser) {
          throw new Error("Non connecté");
        }

        console.log("[Settings] User found:", currentUser.email);

        // Créer une instance TOTP avec un secret aléatoire
        const secret = new OTPAuth.Secret({ size: 20 });
        console.log("[Settings] Secret generated");

        const totp = new OTPAuth.TOTP({
          issuer: "BasiraPublishing",
          label: currentUser.email || "user",
          algorithm: "SHA1",
          digits: 6,
          period: 30,
          secret: secret,
        });
        console.log("[Settings] TOTP instance created");

        // Générer l'URI pour le QR code
        const otpauthUri = totp.toString();
        console.log("[Settings] OTPAuth URI generated");

        // Générer le QR code en data URL
        const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
          width: 200,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        console.log("[Settings] QR code generated successfully");

        setTotpSecret(secret.base32);
        setTotpInstance(totp);
        setQrCodeDataUrl(qrDataUrl);
        setShow2FASetup(true);
        toast.success("QR code généré !");
      } catch (err: any) {
        console.error("[Settings] Error generating 2FA secret:", err);
        toast.error("Erreur: " + (err.message || "Erreur lors de la génération du QR code"));
        isGenerating2FARef.current = false; // Réinitialiser en cas d'erreur
      } finally {
        setEnabling2FA(false);
        // Note: on ne réinitialise PAS isGenerating2FARef ici car le QR est affiché
        // et on veut empêcher une régénération jusqu'à ce que l'utilisateur annule ou confirme
      }
    } else {
      // Désactiver 2FA
      setEnabling2FA(true);
      try {
        const supabase = getSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Non connecté");

        const { error } = await supabase
          .from("user_2fa_settings")
          .update({ enabled: false, secret_key: null, backup_codes: null })
          .eq("user_id", user.id);

        if (error) throw error;

        setTwoFactorSettings({ enabled: false, verified_at: null });
        setTotpSecret(null);
        setQrCodeDataUrl(null);
        setTotpInstance(null);
        toast.success("Authentification à deux facteurs désactivée");
      } catch (err: any) {
        console.error("[Settings] Error disabling 2FA:", err);
        toast.error(err.message || "Erreur lors de la désactivation 2FA");
      } finally {
        setEnabling2FA(false);
      }
    }
  }

  // Confirmer l'activation 2FA
  async function confirm2FASetup() {
    // Empêcher les appels multiples
    if (enabling2FA) {
      console.log("[Settings] Already enabling 2FA, ignoring duplicate call");
      return;
    }

    console.log("[Settings] confirm2FASetup called");
    console.log("[Settings] verificationCode:", verificationCode, "length:", verificationCode.length);
    console.log("[Settings] totpInstance:", !!totpInstance, "totpSecret:", !!totpSecret);

    // Réinitialiser l'erreur
    setTwoFAError(null);

    if (verificationCode.length !== 6) {
      const errorMsg = "Le code doit contenir 6 chiffres";
      setTwoFAError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    if (!totpInstance || !totpSecret) {
      const errorMsg = "Erreur: Secret TOTP non généré. Veuillez réessayer.";
      setTwoFAError(errorMsg);
      toast.error(errorMsg);
      console.error("[Settings] Missing totpInstance or totpSecret");
      return;
    }

    // Bloquer immédiatement pour éviter les doubles clics
    setEnabling2FA(true);

    try {
      // Valider le code TOTP entré par l'utilisateur
      console.log("[Settings] Validating TOTP code...");

      // Générer le code actuel pour comparaison directe
      const currentCode = totpInstance.generate();
      console.log("[Settings] Generated code (current):", currentCode);
      console.log("[Settings] User entered:", verificationCode);

      // Validation avec fenêtre étendue (±5 périodes = ±150 secondes)
      const delta = totpInstance.validate({ token: verificationCode, window: 5 });
      console.log("[Settings] TOTP validation result (delta):", delta);

      // Comparaison directe comme fallback
      const directMatch = verificationCode === currentCode;
      console.log("[Settings] Direct code match:", directMatch);

      if (delta === null && !directMatch) {
        const errorMsg = `Code invalide. Le code attendu est: ${currentCode}. Vérifiez que l'heure de votre téléphone est synchronisée.`;
        setTwoFAError(errorMsg);
        toast.error("Code invalide. Vérifiez l'heure de votre appareil.");
        setEnabling2FA(false);
        return;
      }

      console.log("[Settings] Code is valid! Saving 2FA settings...");

      // Sauvegarder dans Supabase
      const supabase = getSupabaseClient();
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) throw new Error("Non connecté");

      // Générer des codes de secours
      const backupCodes = Array.from({ length: 8 }, () =>
        Math.random().toString(36).substring(2, 8).toUpperCase()
      );

      const { error } = await supabase
        .from("user_2fa_settings")
        .upsert({
          user_id: currentUser.id,
          enabled: true,
          secret_key: totpSecret, // Stocker le secret base32
          backup_codes: backupCodes,
          verified_at: new Date().toISOString(),
        });

      if (error) throw error;

      // Succès! Mettre à jour l'UI
      setTwoFactorSettings({
        enabled: true,
        verified_at: new Date().toISOString(),
      });
      setShow2FASetup(false);
      setVerificationCode("");
      setTotpSecret(null);
      setQrCodeDataUrl(null);
      setTotpInstance(null);
      setTwoFAError(null);
      isGenerating2FARef.current = false;

      // Message de succès visible
      toast.success("✅ Authentification à deux facteurs activée avec succès !");
      console.log("[Settings] 2FA enabled successfully!");

    } catch (err: any) {
      console.error("[Settings] Error enabling 2FA:", err);
      setTwoFAError(err.message || "Erreur lors de l'activation 2FA");
      toast.error(err.message || "Erreur lors de l'activation 2FA");
    } finally {
      setEnabling2FA(false);
    }
  }

  // Charger les clés API
  async function loadApiKeys() {
    setLoadingApiKeys(true);
    try {
      const supabase = getSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("api_keys")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setApiKeys(data);
      }
    } catch (err) {
      console.warn("[Settings] Could not load API keys:", err);
    } finally {
      setLoadingApiKeys(false);
    }
  }

  // Générer une nouvelle clé API
  async function generateApiKey() {
    if (!newKeyName.trim()) {
      toast.error("Veuillez donner un nom à la clé");
      return;
    }

    setCreatingKey(true);
    try {
      const supabase = getSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non connecté");

      // Générer une clé unique
      const keyBytes = crypto.getRandomValues(new Uint8Array(32));
      const fullKey = "bp_" + Array.from(keyBytes, b => b.toString(16).padStart(2, '0')).join('');
      const keyPrefix = fullKey.substring(0, 11); // bp_xxxxxxxx

      // Hasher la clé pour stockage (en production, utiliser bcrypt ou argon2)
      const encoder = new TextEncoder();
      const data = encoder.encode(fullKey);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const keyHash = Array.from(new Uint8Array(hashBuffer), b => b.toString(16).padStart(2, '0')).join('');

      const { data: newKey, error } = await supabase
        .from("api_keys")
        .insert({
          user_id: user.id,
          name: newKeyName.trim(),
          key_prefix: keyPrefix,
          key_hash: keyHash,
          scopes: newKeyScopes,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      setApiKeys(prev => [newKey, ...prev]);
      setGeneratedKey(fullKey);
      setNewKeyName("");
      setNewKeyScopes(["read"]);
      toast.success("Clé API générée avec succès !");
    } catch (err: any) {
      console.error("[Settings] Error generating API key:", err);
      toast.error(err.message || "Erreur lors de la génération de la clé");
    } finally {
      setCreatingKey(false);
    }
  }

  // Supprimer une clé API
  async function deleteApiKey(keyId: string) {
    setDeletingKeyId(keyId);
    try {
      const supabase = getSupabaseClient();

      const { error } = await supabase
        .from("api_keys")
        .delete()
        .eq("id", keyId);

      if (error) throw error;

      setApiKeys(prev => prev.filter(k => k.id !== keyId));
      toast.success("Clé API supprimée");
    } catch (err: any) {
      console.error("[Settings] Error deleting API key:", err);
      toast.error(err.message || "Erreur lors de la suppression");
    } finally {
      setDeletingKeyId(null);
    }
  }

  // Copier dans le presse-papiers avec fallback
  async function copyToClipboard(text: string) {
    try {
      // Méthode moderne (préférée)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        toast.success("Copié dans le presse-papiers !");
        return;
      }

      // Fallback pour les navigateurs plus anciens ou contextes non-sécurisés
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (successful) {
        toast.success("Copié dans le presse-papiers !");
      } else {
        throw new Error("Échec de la copie");
      }
    } catch (err) {
      console.error("[Settings] Copy to clipboard failed:", err);
      toast.error("Impossible de copier. Sélectionnez et copiez manuellement.");
    }
  }

  // Changer le mot de passe
  async function handleChangePassword() {
    // Vérifier que l'ancien mot de passe est rempli
    if (!passwordData.currentPassword) {
      setMessage({ type: "error", text: "Veuillez entrer votre mot de passe actuel" });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: t('dashboard.settings.messages.passwords_mismatch') });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: "error", text: t('dashboard.settings.messages.password_too_short') });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const supabase = getSupabaseClient();

      // Vérifier le type de provider de l'utilisateur
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      if (!currentUser) {
        throw new Error("Utilisateur non connecté");
      }

      // Vérifier si l'utilisateur s'est connecté via OAuth (Google, etc.)
      const provider = currentUser.app_metadata?.provider;
      const providers = currentUser.app_metadata?.providers || [];

      // Si connecté uniquement via OAuth (pas de mot de passe)
      if (provider !== 'email' && !providers.includes('email')) {
        setMessage({
          type: "error",
          text: "Vous êtes connecté via " + (provider || 'OAuth') + ". Pour définir un mot de passe, utilisez 'Mot de passe oublié' sur la page de connexion avec votre email."
        });
        setSaving(false);
        return;
      }

      // Ré-authentifier avec l'ancien mot de passe pour vérifier qu'il est correct
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: currentUser.email!,
        password: passwordData.currentPassword,
      });

      if (signInError) {
        console.error("[Settings] Current password verification failed:", signInError);
        setMessage({ type: "error", text: "Mot de passe actuel incorrect" });
        setSaving(false);
        return;
      }

      // Maintenant on peut changer le mot de passe
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) throw error;

      setMessage({ type: "success", text: t('dashboard.settings.messages.password_updated') });
      toast.success("Mot de passe mis à jour avec succès !");

      // Réinitialiser les champs
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error: any) {
      console.error("[Settings] Error changing password:", error);
      setMessage({ type: "error", text: error.message || "Erreur lors du changement de mot de passe" });
    } finally {
      setSaving(false);
    }
  }

  // Obtenir les initiales
  const getUserInitials = () => {
    if (!profile.first_name && !profile.last_name) {
      return profile.email.charAt(0).toUpperCase();
    }
    return `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-heading)' }}>
          {t('dashboard.settings.title')}
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>{t('dashboard.settings.subtitle')}</p>
      </motion.div>

      {/* Message de feedback */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-4 rounded-lg border ${
            message.type === "success"
              ? "bg-green-500/10 border-green-500/30 text-green-400"
              : "bg-red-500/10 border-red-500/30 text-red-400"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "success" && <Check className="w-5 h-5" />}
            <p>{message.text}</p>
          </div>
        </motion.div>
      )}

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
          className="border"
        >
          <TabsTrigger
            value="profile"
            className="data-[state=active]:bg-gold/10 data-[state=active]:!text-[#D19C05]"
          >
            <User className="w-4 h-4 mr-2" />
            {t('dashboard.settings.tabs.profile')}
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="data-[state=active]:bg-gold/10 data-[state=active]:!text-[#D19C05]"
          >
            <Bell className="w-4 h-4 mr-2" />
            {t('dashboard.settings.tabs.notifications')}
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="data-[state=active]:bg-gold/10 data-[state=active]:!text-[#D19C05]"
          >
            <Shield className="w-4 h-4 mr-2" />
            {t('dashboard.settings.tabs.security')}
          </TabsTrigger>
          <TabsTrigger
            value="billing"
            className="data-[state=active]:bg-gold/10 data-[state=active]:!text-[#D19C05]"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            {t('dashboard.settings.tabs.billing')}
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.profile.title')}</h3>

              <div className="flex items-center gap-6 mb-6">
                <Avatar className="w-24 h-24 border-2 border-gold">
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback className="bg-gold/20 text-gold text-2xl">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <input
                    type="file"
                    id="avatar-upload"
                    accept="image/jpeg,image/png,image/gif"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => document.getElementById("avatar-upload")?.click()}
                    disabled={uploadingAvatar}
                    className="gold-gradient hover:gold-glow mb-2"
                  >
                    {uploadingAvatar ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t('dashboard.settings.profile.uploading')}
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        {t('dashboard.settings.profile.change_photo')}
                      </>
                    )}
                  </Button>
                  <p className="text-sm" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.profile.photo_instructions')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="firstName">{t('dashboard.settings.profile.first_name')}</Label>
                  <Input
                    id="firstName"
                    value={profile.first_name}
                    onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                    className="border-border mt-2"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                </div>
                <div>
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="lastName">{t('dashboard.settings.profile.last_name')}</Label>
                  <Input
                    id="lastName"
                    value={profile.last_name}
                    onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                    className="border-border mt-2"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="email">{t('dashboard.settings.profile.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    disabled
                    className="border-border mt-2 opacity-60 cursor-not-allowed"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                  <p className="text-xs text-muted-foreground mt-1">{t('dashboard.settings.profile.email_readonly')}</p>
                </div>
                <div className="md:col-span-2">
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="company">{t('dashboard.settings.profile.company')}</Label>
                  <Input
                    id="company"
                    value={profile.company}
                    onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                    className="border-border mt-2"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button
                  variant="outline"
                  className="border-gold/30"
                  onClick={loadUserData}
                  disabled={saving}
                >
                  {t('dashboard.settings.profile.cancel')}
                </Button>
                <Button
                  className="gold-gradient hover:gold-glow"
                  onClick={handleSaveProfile}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('dashboard.settings.profile.saving')}
                    </>
                  ) : (
                    t('dashboard.settings.profile.save')
                  )}
                </Button>
              </div>
            </Card>

            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.preferences.title')}</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 style={{ color: theme === 'dark' ? '#FFFFFF' : '#2A1F12', marginBottom: '8px' }}>
                      {theme === 'dark' ? t('dashboard.settings.preferences.activate_light_theme') : t('dashboard.settings.preferences.activate_dark_theme')}
                    </h4>
                    <p className="text-sm" style={{ color: theme === 'dark' ? '#FFFFFF' : '#2A1F12' }}>
                      {theme === 'dark' ? t('dashboard.settings.preferences.light_mode_desc') : t('dashboard.settings.preferences.dark_mode_desc')}
                    </p>
                  </div>
                  <Switch
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => {
                      setTheme(checked ? 'dark' : 'light');
                      setPreferences({ ...preferences, darkMode: checked });
                    }}
                    style={{
                      backgroundColor: theme === 'light' ? '#FFC327' : '#4A4A4A',
                    }}
                    className={theme === 'light' ? 'data-[state=checked]:bg-[#E0AC14] data-[state=unchecked]:bg-[#FFC327]' : 'data-[state=checked]:bg-[#6B6B6B] data-[state=unchecked]:bg-[#4A4A4A]'}
                    aria-label={theme === 'dark' ? t('dashboard.settings.preferences.activate_light_theme') : t('dashboard.settings.preferences.activate_dark_theme')}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 style={{ color: theme === 'dark' ? '#FFFFFF' : '#2A1F12', marginBottom: '8px' }}>
                      {t('dashboard.settings.preferences.language')}
                    </h4>
                    <p className="text-sm" style={{ color: theme === 'dark' ? '#FFFFFF' : '#2A1F12' }}>
                      {t('dashboard.settings.preferences.language_desc')}
                    </p>
                  </div>
                  <select
                    value={preferences.language}
                    onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                    className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground"
                  >
                    {AVAILABLE_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button
                  className="gold-gradient hover:gold-glow"
                  onClick={handleSavePreferences}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('dashboard.settings.profile.saving')}
                    </>
                  ) : (
                    t('dashboard.settings.preferences.save')
                  )}
                </Button>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--bg-secondary)',
                borderColor: theme === 'light' ? '#C8BDA9' : 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'blur(10px)' : 'none',
                border: '1px solid',
                boxShadow: theme === 'light' ? '0 4px 12px rgba(0, 0, 0, 0.08)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.notifications.title')}</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="mb-4" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.notifications.email_title')}</h4>
                  <div className="space-y-3">
                    {[
                      { key: "scheduledPosts", label: t('dashboard.settings.notifications.scheduled_posts') },
                      { key: "newComments", label: t('dashboard.settings.notifications.new_comments') },
                      { key: "socialMentions", label: t('dashboard.settings.notifications.social_mentions') },
                      { key: "weeklyReports", label: t('dashboard.settings.notifications.weekly_reports') },
                      { key: "appUpdates", label: t('dashboard.settings.notifications.app_updates') },
                    ].map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between p-3 rounded-lg"
                        style={{
                          backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--bg-secondary)',
                          border: theme === 'light' ? '1px solid #E5DDD1' : 'none',
                          boxShadow: theme === 'light' ? '0 2px 6px rgba(0, 0, 0, 0.05)' : 'none',
                        }}
                      >
                        <span style={{ color: theme === 'light' ? '#2A1F12' : 'var(--text-heading)' }}>{item.label}</span>
                        <Switch
                          checked={preferences.notifications[item.key as keyof typeof preferences.notifications]}
                          onCheckedChange={(checked) => handleNotificationChange(item.key as keyof typeof preferences.notifications, checked)}
                          disabled={savingNotifications}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-4" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.notifications.push_title')}</h4>
                  <div className="space-y-3">
                    {[
                      { key: "realtimeAlerts", label: t('dashboard.settings.notifications.realtime_alerts') },
                      { key: "importantStats", label: t('dashboard.settings.notifications.important_stats') },
                      { key: "publicationReminders", label: t('dashboard.settings.notifications.publication_reminders') },
                    ].map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between p-3 rounded-lg"
                        style={{
                          backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--bg-secondary)',
                          border: theme === 'light' ? '1px solid #E5DDD1' : 'none',
                          boxShadow: theme === 'light' ? '0 2px 6px rgba(0, 0, 0, 0.05)' : 'none',
                        }}
                      >
                        <span style={{ color: theme === 'light' ? '#2A1F12' : 'var(--text-heading)' }}>{item.label}</span>
                        <Switch
                          checked={preferences.notifications[item.key as keyof typeof preferences.notifications]}
                          onCheckedChange={(checked) => handleNotificationChange(item.key as keyof typeof preferences.notifications, checked)}
                          disabled={savingNotifications}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Indicateur de sauvegarde automatique */}
              <div className="flex items-center justify-between mt-6 pt-4" style={{ borderTop: `1px solid ${theme === 'light' ? '#E5DDD1' : 'var(--border-primary)'}` }}>
                <div className="flex items-center gap-2">
                  {savingNotifications ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-gold" />
                      <span className="text-sm" style={{ color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)' }}>
                        {t('dashboard.settings.notifications.saving_auto') || "Sauvegarde en cours..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-sm" style={{ color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)' }}>
                        {t('dashboard.settings.notifications.auto_save_info') || "Les modifications sont sauvegardées automatiquement"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.security.password_title')}</h3>
              <div className="space-y-4">
                <div>
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="currentPassword">{t('dashboard.settings.security.current_password')}</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    className="border-border mt-2"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                </div>
                <div>
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="newPassword">{t('dashboard.settings.security.new_password')}</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="border-border mt-2"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                </div>
                <div>
                  <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }} htmlFor="confirmPassword">{t('dashboard.settings.security.confirm_password')}</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="border-border mt-2"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                      color: theme === 'light' ? '#2A1F12' : undefined,
                    }}
                  />
                </div>
                <Button
                  className="gold-gradient hover:gold-glow"
                  onClick={handleChangePassword}
                  disabled={saving || !passwordData.newPassword || !passwordData.confirmPassword}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('dashboard.settings.security.updating')}
                    </>
                  ) : (
                    t('dashboard.settings.security.update_password')
                  )}
                </Button>
              </div>
            </Card>

            {/* 2FA Card */}
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--text-heading)' }}>
                <ShieldCheck className="w-5 h-5 text-gold" />
                {t('dashboard.settings.security.2fa_title')}
              </h3>

              {!show2FASetup ? (
                <div className="flex items-center justify-between">
                  <div>
                    <h4 style={{ color: theme === 'dark' ? '#FFFFFF' : '#2A1F12' }}>
                      {t('dashboard.settings.security.enable_2fa')}
                    </h4>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {t('dashboard.settings.security.2fa_desc')}
                    </p>
                    {twoFactorSettings.enabled && twoFactorSettings.verified_at && (
                      <p className="text-xs text-green-500 mt-2 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Activé le {new Date(twoFactorSettings.verified_at).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                  <Switch
                    checked={twoFactorSettings.enabled}
                    onCheckedChange={handle2FAToggle}
                    disabled={enabling2FA}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    className="p-4 rounded-lg border"
                    style={{
                      backgroundColor: theme === 'light' ? '#FEF3C7' : 'rgba(251, 191, 36, 0.1)',
                      borderColor: theme === 'light' ? '#F59E0B' : 'rgba(251, 191, 36, 0.3)',
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                      <div>
                        <p className="font-medium" style={{ color: theme === 'light' ? '#92400E' : '#FCD34D' }}>
                          Configuration 2FA
                        </p>
                        <p className="text-sm mt-1" style={{ color: theme === 'light' ? '#A16207' : '#FDE68A' }}>
                          Scannez le QR code avec votre application d'authentification (Google Authenticator, Authy, etc.)
                          puis entrez le code à 6 chiffres pour confirmer.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center py-4">
                    {qrCodeDataUrl ? (
                      <div className="text-center">
                        <div
                          className="p-4 rounded-lg inline-block"
                          style={{
                            backgroundColor: '#FFFFFF',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          }}
                        >
                          <img
                            src={qrCodeDataUrl}
                            alt="QR Code pour 2FA"
                            className="w-48 h-48"
                          />
                        </div>
                        {totpSecret && (
                          <div className="mt-4">
                            <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
                              Ou entrez ce code manuellement :
                            </p>
                            <div className="flex items-center justify-center gap-2">
                              <code
                                className="px-3 py-1.5 rounded text-sm font-mono"
                                style={{
                                  backgroundColor: theme === 'light' ? '#F3F4F6' : '#1F1F1F',
                                  color: 'var(--text-heading)',
                                }}
                              >
                                {totpSecret}
                              </code>
                              <button
                                onClick={() => copyToClipboard(totpSecret)}
                                className="p-1.5 rounded hover:bg-white/10"
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div
                        className="w-48 h-48 rounded-lg flex items-center justify-center"
                        style={{
                          backgroundColor: theme === 'light' ? '#FFFFFF' : '#2A2A2A',
                          border: '2px dashed var(--border-primary)',
                        }}
                      >
                        <Loader2 className="w-8 h-8 animate-spin text-gold" />
                      </div>
                    )}
                  </div>

                  <div>
                    <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }}>
                      Code de vérification
                    </Label>
                    <Input
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      value={verificationCode}
                      onChange={(e) => {
                        setVerificationCode(e.target.value.replace(/\D/g, ''));
                        setTwoFAError(null); // Effacer l'erreur quand l'utilisateur tape
                      }}
                      className="border-border mt-2 text-center text-2xl tracking-widest"
                      style={{
                        backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                        color: theme === 'light' ? '#2A1F12' : undefined,
                        borderColor: twoFAError ? '#EF4444' : undefined,
                      }}
                    />

                    {/* Affichage de l'erreur 2FA */}
                    {twoFAError && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 p-3 rounded-lg border"
                        style={{
                          backgroundColor: theme === 'light' ? '#FEE2E2' : 'rgba(239, 68, 68, 0.1)',
                          borderColor: theme === 'light' ? '#EF4444' : 'rgba(239, 68, 68, 0.3)',
                        }}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm" style={{ color: theme === 'light' ? '#991B1B' : '#FCA5A5' }}>
                            {twoFAError}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setShow2FASetup(false);
                        setVerificationCode("");
                        setTotpSecret(null);
                        setQrCodeDataUrl(null);
                        setTotpInstance(null);
                        setTwoFAError(null); // Réinitialiser l'erreur
                        isGenerating2FARef.current = false; // Réinitialiser pour permettre une nouvelle génération
                      }}
                      disabled={enabling2FA}
                    >
                      Annuler
                    </Button>
                    <Button
                      className="flex-1 gold-gradient hover:gold-glow"
                      onClick={confirm2FASetup}
                      disabled={enabling2FA || verificationCode.length !== 6}
                    >
                      {enabling2FA ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Activation...
                        </>
                      ) : (
                        "Activer 2FA"
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* API Keys Card */}
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--text-heading)' }}>
                  <Key className="w-5 h-5 text-gold" />
                  {t('dashboard.settings.security.api_keys')}
                </h3>
                <Button
                  size="sm"
                  className="gold-gradient hover:gold-glow"
                  onClick={() => setShowNewKeyDialog(true)}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Nouvelle clé
                </Button>
              </div>

              <div className="flex items-center justify-between mb-4">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {t('dashboard.settings.security.api_keys_desc')}
                </p>
                <button
                  onClick={() => navigate('/api-docs')}
                  className="text-sm text-gold hover:underline flex items-center gap-1 bg-transparent border-none cursor-pointer"
                >
                  📖 Documentation API
                </button>
              </div>

              {/* Liste des clés API */}
              {loadingApiKeys ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gold" />
                </div>
              ) : apiKeys.length === 0 ? (
                <div
                  className="text-center py-8 rounded-lg"
                  style={{
                    backgroundColor: theme === 'light' ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)',
                  }}
                >
                  <Key className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p style={{ color: 'var(--text-secondary)' }}>Aucune clé API créée</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                    Créez votre première clé pour accéder à l'API
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {apiKeys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between p-4 rounded-lg"
                      style={{
                        backgroundColor: theme === 'light' ? '#FFFFFF' : '#2A2A2A',
                        border: `1px solid ${theme === 'light' ? '#E5DDD1' : 'var(--border-primary)'}`,
                      }}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium truncate" style={{ color: 'var(--text-heading)' }}>
                            {key.name}
                          </h4>
                          {!key.is_active && (
                            <span className="px-2 py-0.5 text-xs rounded bg-red-500/20 text-red-400">
                              Inactive
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <code
                            className="text-xs px-2 py-1 rounded"
                            style={{
                              backgroundColor: theme === 'light' ? '#F3F4F6' : '#1F1F1F',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {showKeyId === key.id ? key.key_prefix + "..." : "••••••••••••"}
                          </code>
                          <button
                            onClick={() => setShowKeyId(showKeyId === key.id ? null : key.id)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            {showKeyId === key.id ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                          Créée le {new Date(key.created_at).toLocaleDateString('fr-FR')}
                          {key.last_used_at && ` • Dernière utilisation: ${new Date(key.last_used_at).toLocaleDateString('fr-FR')}`}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteApiKey(key.id)}
                        disabled={deletingKeyId === key.id}
                        className="text-red-400 hover:text-red-500 hover:bg-red-500/10"
                      >
                        {deletingKeyId === key.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Dialog nouvelle clé */}
              {showNewKeyDialog && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="fixed inset-0 z-50 flex items-center justify-center p-4"
                  style={{
                    backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(8px)',
                  }}
                  onClick={() => {
                    if (!generatedKey) {
                      setShowNewKeyDialog(false);
                      setNewKeyName("");
                      setNewKeyScopes(["read"]);
                    }
                  }}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-xl p-6 max-w-md w-full"
                    style={{
                      backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                      borderColor: 'var(--border-primary)',
                      border: '1px solid',
                    }}
                  >
                    {generatedKey ? (
                      <>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                            <Check className="w-5 h-5 text-green-500" />
                          </div>
                          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                            Clé API créée !
                          </h3>
                        </div>

                        <div
                          className="p-4 rounded-lg border mb-4"
                          style={{
                            backgroundColor: theme === 'light' ? '#FEF3C7' : 'rgba(251, 191, 36, 0.1)',
                            borderColor: theme === 'light' ? '#F59E0B' : 'rgba(251, 191, 36, 0.3)',
                          }}
                        >
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />
                            <p className="text-xs" style={{ color: theme === 'light' ? '#92400E' : '#FCD34D' }}>
                              Copiez cette clé maintenant. Elle ne sera plus visible après fermeture.
                            </p>
                          </div>
                        </div>

                        <div className="mb-6 relative">
                          <div
                            className="flex items-start gap-2 p-3 rounded-lg"
                            style={{
                              backgroundColor: theme === 'light' ? '#F3F4F6' : '#1F1F1F',
                            }}
                          >
                            <code
                              className="flex-1 text-xs font-mono break-all overflow-hidden select-all cursor-text"
                              style={{
                                color: 'var(--text-heading)',
                                wordBreak: 'break-all',
                                overflowWrap: 'anywhere',
                              }}
                              onClick={(e) => {
                                // Sélectionner tout le texte au clic
                                const selection = window.getSelection();
                                const range = document.createRange();
                                range.selectNodeContents(e.currentTarget);
                                selection?.removeAllRanges();
                                selection?.addRange(range);
                              }}
                            >
                              {generatedKey}
                            </code>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (generatedKey) {
                                  await copyToClipboard(generatedKey);
                                  setKeyCopied(true);
                                  setTimeout(() => setKeyCopied(false), 2000);
                                }
                              }}
                              className="flex-shrink-0 p-2 rounded-lg transition-all duration-200"
                              style={{
                                backgroundColor: keyCopied
                                  ? (theme === 'light' ? '#10B981' : '#059669')
                                  : (theme === 'light' ? '#FEF3C7' : 'rgba(209, 156, 5, 0.2)'),
                              }}
                              title="Copier la clé"
                            >
                              {keyCopied ? (
                                <Check className="w-4 h-4 text-white" />
                              ) : (
                                <Copy className="w-4 h-4 text-gold" />
                              )}
                            </motion.button>
                          </div>

                          {/* Message de confirmation de copie */}
                          {keyCopied && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="absolute -top-10 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-lg shadow-lg"
                              style={{
                                backgroundColor: theme === 'light' ? 'rgba(16, 185, 129, 0.95)' : 'rgba(5, 150, 105, 0.95)',
                                backdropFilter: 'blur(8px)',
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-white" />
                                <span className="text-white text-sm font-medium">Clé copiée !</span>
                              </div>
                            </motion.div>
                          )}

                          <p className="text-xs mt-2 text-center" style={{ color: 'var(--text-secondary)' }}>
                            Cliquez sur la clé pour la sélectionner, ou sur l'icône pour copier
                          </p>
                        </div>

                        <Button
                          className="w-full gold-gradient hover:gold-glow"
                          onClick={() => {
                            setShowNewKeyDialog(false);
                            setGeneratedKey(null);
                          }}
                        >
                          J'ai copié ma clé
                        </Button>
                      </>
                    ) : (
                      <>
                        <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
                          Nouvelle clé API
                        </h3>

                        <div className="space-y-4">
                          <div>
                            <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }}>
                              Nom de la clé
                            </Label>
                            <Input
                              placeholder="Ex: Production, Test, Mon App..."
                              value={newKeyName}
                              onChange={(e) => setNewKeyName(e.target.value)}
                              className="border-border mt-2"
                              style={{
                                backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                                color: theme === 'light' ? '#2A1F12' : undefined,
                              }}
                            />
                          </div>

                          <div>
                            <Label style={{ color: theme === 'dark' ? '#D19C05' : '#2A1F12' }}>
                              Permissions
                            </Label>
                            <div className="flex gap-2 mt-2">
                              {["read", "write", "delete"].map((scope) => (
                                <button
                                  key={scope}
                                  onClick={() => {
                                    if (newKeyScopes.includes(scope)) {
                                      if (scope !== "read") {
                                        setNewKeyScopes(prev => prev.filter(s => s !== scope));
                                      }
                                    } else {
                                      setNewKeyScopes(prev => [...prev, scope]);
                                    }
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                                    newKeyScopes.includes(scope)
                                      ? 'border-gold bg-gold/10 text-gold'
                                      : 'border-border text-muted-foreground hover:border-gold/50'
                                  }`}
                                >
                                  {scope === 'read' && 'Lecture'}
                                  {scope === 'write' && 'Écriture'}
                                  {scope === 'delete' && 'Suppression'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                          <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => {
                              setShowNewKeyDialog(false);
                              setNewKeyName("");
                              setNewKeyScopes(["read"]);
                            }}
                            disabled={creatingKey}
                          >
                            Annuler
                          </Button>
                          <Button
                            className="flex-1 gold-gradient hover:gold-glow"
                            onClick={generateApiKey}
                            disabled={creatingKey || !newKeyName.trim()}
                          >
                            {creatingKey ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Création...
                              </>
                            ) : (
                              "Générer la clé"
                            )}
                          </Button>
                        </div>
                      </>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </Card>
          </motion.div>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? '#FFFFFF' : '#3A3A3A',
                borderColor: theme === 'light' ? '#C8BDA9' : 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'blur(10px)' : 'none',
                border: '1px solid',
                boxShadow: theme === 'light' ? '0 4px 12px rgba(0, 0, 0, 0.08)' : 'none',
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="mb-2" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.billing.plan')}</h3>
                  <p style={{ color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)' }}>{t('dashboard.settings.billing.plan_desc')}</p>
                </div>
                <div className="text-right">
                  <p style={{ color: 'var(--text-heading)', fontSize: '1.5rem', fontWeight: 'bold' }}>{t('dashboard.settings.billing.price')}</p>
                  <p className="text-sm" style={{ color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)' }}>{t('dashboard.settings.billing.billing_period')}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  style={{
                    backgroundColor: theme === 'light' ? '#F5F0F8' : undefined,
                    borderColor: theme === 'light' ? '#C8BDA9' : 'var(--border-gold)',
                    color: theme === 'light' ? '#2A1F12' : undefined,
                  }}
                  disabled
                >
                  {t('dashboard.settings.billing.change_plan')}
                </Button>
                <Button
                  className="flex-1"
                  disabled
                  style={{
                    background: theme === 'light'
                      ? 'linear-gradient(135deg, #FFC327 0%, #FFB800 100%)'
                      : 'linear-gradient(135deg, #D4AF37 0%, #B8941E 100%)',
                    color: theme === 'light' ? '#1A1406' : '#000000',
                    fontWeight: '600',
                    boxShadow: theme === 'light'
                      ? '0 4px 12px rgba(255, 195, 39, 0.3)'
                      : '0 4px 12px rgba(212, 175, 55, 0.3)',
                    border: 'none',
                  }}
                >
                  {t('dashboard.settings.billing.manage_subscription')}
                </Button>
              </div>
              <p className="text-xs mt-4" style={{ color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)' }}>{t('dashboard.settings.security.coming_soon')}</p>
            </Card>

            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.billing.history_title')}</h3>
              <div className="space-y-3">
                {[
                  { date: "Nov 2025", amount: "49€", status: t('dashboard.settings.billing.paid') },
                  { date: "Oct 2025", amount: "49€", status: t('dashboard.settings.billing.paid') },
                  { date: "Sep 2025", amount: "49€", status: t('dashboard.settings.billing.paid') },
                ].map((invoice, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFFFFF' : '#4A4A4A',
                      border: theme === 'light' ? '1px solid #E5DDD1' : 'none',
                      boxShadow: theme === 'light' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
                    }}
                  >
                    <div>
                      <h4 style={{ color: theme === 'light' ? '#2A1F12' : 'var(--text-heading)', fontWeight: '600' }}>{invoice.date}</h4>
                      <p className="text-sm" style={{ color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)' }}>{invoice.status}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span style={{ color: 'var(--text-heading)', fontWeight: '600', fontSize: '1.1rem' }}>{invoice.amount}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        style={{
                          backgroundColor: theme === 'light' ? '#F5F0F8' : undefined,
                          borderColor: theme === 'light' ? '#C8BDA9' : 'var(--border-gold)',
                          color: theme === 'light' ? '#2A1F12' : undefined,
                        }}
                        disabled
                      >
                        {t('dashboard.settings.billing.download')}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
