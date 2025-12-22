import { useState } from "react";
import { motion } from "motion/react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Trash2, AlertCircle, CheckCircle, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { getSupabaseClient } from "../api/supabaseClient";

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('DataDeletionCallbackPage');

/**
 * Page de callback pour la suppression de données
 * URL à enregistrer dans Facebook Developer Portal: https://basirapublishing.com/data-deletion
 *
 * Cette page permet aux utilisateurs de demander la suppression de leurs données
 * conformément aux exigences de Facebook/Instagram App Review et au RGPD.
 */
export function DataDeletionCallbackPage() {
  const [email, setEmail] = useState("");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [statusUrl, setStatusUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletedData, setDeletedData] = useState<{
    projects: number;
    social_connections: number;
    preferences: boolean;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const supabase = getSupabaseClient();

      // 1. Générer un code de confirmation unique
      const code = crypto.randomUUID();
      const url = `https://basirapublishing.com/deletion-status?code=${code}`;

      // 2. Créer la demande de suppression dans la base de données
      const { error: insertError } = await supabase
        .from('deletion_requests')
        .insert({
          confirmation_code: code,
          email: email.toLowerCase(),
          status: 'processing',
          created_at: new Date().toISOString()
        });

      if (insertError) {
        log.error('Error creating deletion request:', insertError);
        toast.error("Impossible d'enregistrer la demande. Veuillez réessayer plus tard.");
        setIsSubmitting(false);
        return;
      }

      // 3. Vérifier que l'URL Supabase est configurée
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) {
        log.error('Supabase URL missing from environment');
        toast.error("Configuration manquante. Veuillez contacter le support.");
        setIsSubmitting(false);
        return;
      }

      // 4. Appeler l'Edge Function pour supprimer l'utilisateur et toutes ses données
      let deletionStats = {
        projects: 0,
        social_connections: 0,
        preferences: false
      };

      const response = await fetch(`${supabaseUrl}/functions/v1/delete-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.toLowerCase() })
      });

      const result = await response.json();

      if (result.success) {
        deletionStats = {
          projects: result.data?.projects || 0,
          social_connections: result.data?.social_connections || 0,
          preferences: result.data?.preferences || false
        };

        // Mettre à jour le statut de la demande
        await supabase
          .from('deletion_requests')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            data_deleted: { ...deletionStats, user_deleted: result.data?.user_deleted || false }
          })
          .eq('confirmation_code', code);

        setDeletedData(deletionStats);
        toast.success("Compte et données supprimés avec succès !");

        // Déconnecter l'utilisateur si son compte a été supprimé
        if (result.data?.user_deleted) {
          // Nettoyer le localStorage
          localStorage.clear();
          sessionStorage.clear();

          // Déconnecter de Supabase
          await supabase.auth.signOut();
        }
      } else if (result.userNotFound) {
        // Utilisateur non trouvé - marquer comme pending
        await supabase
          .from('deletion_requests')
          .update({
            status: 'pending',
            error_message: 'Utilisateur non trouvé dans la base de données'
          })
          .eq('confirmation_code', code);

        toast.info("Aucun compte trouvé avec cet email. Demande enregistrée.");
      } else {
        log.error('Error from Edge Function:', result.error);
        toast.error("Erreur lors de la suppression. Veuillez réessayer.");
      }

      setConfirmationCode(code);
      setStatusUrl(url);

    } catch (error) {
      log.error('Erreur lors de la demande de suppression:', error);
      toast.error("Erreur lors de l'enregistrement. Veuillez réessayer ou nous contacter.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 card-luxury">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-red-500/10 p-3 rounded-lg">
              <Trash2 className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Suppression de Données</h1>
              <p className="text-sm text-muted-foreground">BasiraPublishing</p>
            </div>
          </div>

          {!confirmationCode ? (
            <>
              {/* Formulaire de demande */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Avertissement */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-foreground">
                        Action irréversible
                      </p>
                      <p className="text-sm text-foreground/80">
                        Cette action supprimera définitivement toutes vos données de BasiraPublishing
                        (projets, publications, médias, connexions OAuth). Cette action ne peut pas être annulée.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Champ email */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Adresse email du compte
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre@email.com"
                    required
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Entrez l'adresse email associée à votre compte BasiraPublishing
                  </p>
                </div>

                {/* Bouton de soumission */}
                <Button
                  type="submit"
                  className="w-full bg-red-500 hover:bg-red-600 text-white"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Traitement en cours...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Confirmer la suppression
                    </>
                  )}
                </Button>
              </form>

              {/* Lien vers instructions */}
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground text-center mb-3">
                  Besoin d'aide ou d'informations ?
                </p>
                <Link
                  to="/data-deletion-instructions"
                  className="text-sm text-gold hover:underline flex items-center justify-center gap-1"
                >
                  Consulter les instructions détaillées
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </>
          ) : (
            <>
              {/* Confirmation de la demande */}
              <div className="space-y-6">
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-6 text-center">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <h2 className="text-lg font-semibold text-foreground mb-2">
                    Demande enregistrée avec succès !
                  </h2>
                  <p className="text-sm text-foreground/80 mb-4">
                    Votre demande de suppression de données a été enregistrée.
                    Vous recevrez un email de confirmation sous 24-48 heures à l'adresse : <strong>{email}</strong>
                  </p>
                </div>

                {/* Code de confirmation */}
                <div className="bg-background/50 border border-gold/30 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-2 text-center">
                    Code de confirmation :
                  </p>
                  <code className="text-gold font-mono text-sm break-all block text-center">
                    {confirmationCode}
                  </code>
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    Conservez ce code pour suivre l'état de votre demande
                  </p>
                </div>

                {/* URL de statut (pour Facebook) */}
                <div className="bg-background/50 border border-border rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-2">
                    URL de suivi :
                  </p>
                  <a
                    href={statusUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-gold hover:underline break-all"
                  >
                    {statusUrl}
                  </a>
                </div>

                {/* Délais */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-2">
                    Prochaines étapes :
                  </h3>
                  <ul className="text-xs text-foreground/80 space-y-2">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gold rounded-full"></div>
                      Email de confirmation : sous 24-48h
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gold rounded-full"></div>
                      Suppression des données actives : immédiate après confirmation
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gold rounded-full"></div>
                      Suppression des sauvegardes : 30 jours maximum
                    </li>
                  </ul>
                </div>

                {/* Bouton retour */}
                <Button
                  className="w-full gold-gradient"
                  asChild
                >
                  <Link to="/">
                    Retour à l'accueil
                  </Link>
                </Button>
              </div>
            </>
          )}
        </Card>

        {/* Footer légal */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground mb-2">
            Cette page est conforme aux exigences de Meta (Facebook/Instagram), TikTok et RGPD
          </p>
          <div className="flex items-center justify-center gap-4 text-xs">
            <Link to="/privacy-policy" className="text-gold hover:underline">
              Politique de confidentialité
            </Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/support" className="text-gold hover:underline">
              Support
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
