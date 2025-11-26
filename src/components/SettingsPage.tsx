import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { User, Bell, Shield, CreditCard, Key, Loader2, Upload, Check } from "lucide-react";
import { getSupabaseClient } from "../api/supabaseClient";
import { useTranslation } from "react-i18next";
import { changeLanguage } from "../lib/i18n";
import { useTheme } from "../contexts/ThemeContext";
import { toast } from "sonner";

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

  const [preferences, setPreferences] = useState<UserPreferences>({
    language: i18n.language || "fr",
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

  // Charger les données utilisateur
  useEffect(() => {
    loadUserData();
    // Cleanup du timeout au démontage
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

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
      const currentLanguage = i18n.language || "fr";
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
            language: dbPrefs.language || currentLanguage,
            darkMode: dbPrefs.dark_mode ?? true,
            notifications: dbPrefs.notifications || preferences.notifications,
          };
          console.log("[Settings] Loaded preferences from Supabase");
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

  // Changer le mot de passe
  async function handleChangePassword() {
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

      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) throw error;

      setMessage({ type: "success", text: t('dashboard.settings.messages.password_updated') });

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
                      {theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
                    </h4>
                    <p className="text-sm" style={{ color: theme === 'dark' ? '#FFFFFF' : '#2A1F12' }}>
                      {theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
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
                    aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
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

            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.security.2fa_title')}</h3>
              <div className="flex items-center justify-between">
                <div>
                  <h4>{t('dashboard.settings.security.enable_2fa')}</h4>
                  <p className="text-sm" style={{ color: 'var(--text-heading)' }}>{t('dashboard.settings.security.2fa_desc')}</p>
                </div>
                <Switch disabled />
              </div>
              <p className="text-xs text-muted-foreground mt-4">{t('dashboard.settings.security.coming_soon')}</p>
            </Card>

            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-6 text-gold flex items-center gap-2">
                <Key className="w-5 h-5" />
                {t('dashboard.settings.security.api_keys')}
              </h3>
              <p className="text-muted-foreground mb-4">{t('dashboard.settings.security.api_keys_desc')}</p>
              <Button className="gold-gradient hover:gold-glow" disabled>
                {t('dashboard.settings.security.generate_key')}
              </Button>
              <p className="text-xs text-muted-foreground mt-4">{t('dashboard.settings.security.coming_soon')}</p>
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
