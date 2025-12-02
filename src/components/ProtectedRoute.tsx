/**
 * ProtectedRoute - Protège les routes qui nécessitent une authentification
 *
 * @description Vérifie si l'utilisateur est authentifié via Supabase
 * et si 2FA est activé, vérifie également le code TOTP
 * Si non authentifié, redirige vers la landing page
 */

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { TwoFactorVerification } from "./TwoFactorVerification";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [requires2FA, setRequires2FA] = useState(false);
  const [twoFAVerified, setTwoFAVerified] = useState(false);

  useEffect(() => {
    // Check if 2FA was already verified in this session
    const sessionVerified = sessionStorage.getItem("2fa_verified");
    if (sessionVerified === "true") {
      setTwoFAVerified(true);
    }

    // Check current session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        setAuthenticated(true);
        setUserId(session.user.id);
        setUserEmail(session.user.email || null);

        // Check if user has 2FA enabled
        const { data: twoFAData } = await supabase
          .from("user_2fa_settings")
          .select("enabled")
          .eq("user_id", session.user.id)
          .eq("enabled", true)
          .single();

        if (twoFAData) {
          setRequires2FA(true);
        }
      }
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setAuthenticated(!!session);

      if (session) {
        setUserId(session.user.id);
        setUserEmail(session.user.email || null);

        // Check if user has 2FA enabled
        const { data: twoFAData } = await supabase
          .from("user_2fa_settings")
          .select("enabled")
          .eq("user_id", session.user.id)
          .eq("enabled", true)
          .single();

        if (twoFAData) {
          setRequires2FA(true);
        }
      } else {
        // User logged out - clear 2FA session
        sessionStorage.removeItem("2fa_verified");
        sessionStorage.removeItem("2fa_verified_at");
        setTwoFAVerified(false);
        setRequires2FA(false);
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Handle 2FA verification success
  const handle2FAVerified = () => {
    setTwoFAVerified(true);
  };

  // Handle 2FA cancel (logout)
  const handle2FACancel = async () => {
    await supabase.auth.signOut();
    setAuthenticated(false);
    setRequires2FA(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/" replace />;
  }

  // Show 2FA verification if required and not yet verified
  if (requires2FA && !twoFAVerified && userId && userEmail) {
    return (
      <TwoFactorVerification
        userId={userId}
        userEmail={userEmail}
        onVerified={handle2FAVerified}
        onCancel={handle2FACancel}
      />
    );
  }

  return <>{children}</>;
}
