import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  CheckCircle,
  Clock,
  Loader2,
  AlertCircle,
  Trash2,
  ArrowLeft
} from "lucide-react";
import { getSupabaseClient } from "../api/supabaseClient";

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('DeletionStatusPage');

interface DeletionRequest {
  id: string;
  email: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  completed_at: string | null;
  data_deleted: {
    projects?: number;
    social_connections?: number;
    media?: number;
    preferences?: boolean;
  } | null;
}

export function DeletionStatusPage() {
  const [searchParams] = useSearchParams();
  const code = searchParams.get('code');

  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<DeletionRequest | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (code) {
      loadDeletionStatus(code);
    } else {
      setLoading(false);
      setError("Code de confirmation manquant");
    }
  }, [code]);

  const loadDeletionStatus = async (confirmationCode: string) => {
    try {
      const supabase = getSupabaseClient();

      const { data, error: fetchError } = await supabase
        .from('deletion_requests')
        .select('*')
        .eq('confirmation_code', confirmationCode)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          setError("Demande de suppression non trouvée. Vérifiez votre code de confirmation.");
        } else {
          setError("Erreur lors du chargement du statut");
        }
        return;
      }

      setRequest(data);
    } catch (err) {
      log.error('Error loading deletion status:', err);
      setError("Erreur lors du chargement du statut");
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return {
          icon: <Clock className="w-12 h-12 text-yellow-400" />,
          title: "Demande en attente",
          description: "Votre demande a été reçue et sera traitée sous 24-48 heures.",
          color: "yellow"
        };
      case 'processing':
        return {
          icon: <Loader2 className="w-12 h-12 text-blue-400 animate-spin" />,
          title: "Suppression en cours",
          description: "Vos données sont en cours de suppression de nos serveurs.",
          color: "blue"
        };
      case 'completed':
        return {
          icon: <CheckCircle className="w-12 h-12 text-green-400" />,
          title: "Suppression terminée",
          description: "Toutes vos données ont été supprimées avec succès.",
          color: "green"
        };
      case 'failed':
        return {
          icon: <AlertCircle className="w-12 h-12 text-red-400" />,
          title: "Erreur lors de la suppression",
          description: "Une erreur est survenue. Veuillez nous contacter.",
          color: "red"
        };
      default:
        return {
          icon: <Clock className="w-12 h-12 text-gray-400" />,
          title: "Statut inconnu",
          description: "Veuillez nous contacter pour plus d'informations.",
          color: "gray"
        };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
              <h1 className="text-2xl font-bold text-foreground">Suivi de Suppression</h1>
              <p className="text-sm text-muted-foreground">BasiraPublishing</p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 text-gold animate-spin mb-4" />
              <p className="text-muted-foreground">Chargement du statut...</p>
            </div>
          ) : error ? (
            <div className="space-y-6">
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h2 className="text-lg font-semibold text-foreground mb-2">
                  Erreur
                </h2>
                <p className="text-sm text-foreground/80">
                  {error}
                </p>
              </div>

              <Button className="w-full gold-gradient" asChild>
                <Link to="/data-deletion">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Nouvelle demande
                </Link>
              </Button>
            </div>
          ) : request ? (
            <div className="space-y-6">
              {/* Status Banner */}
              {(() => {
                const statusInfo = getStatusInfo(request.status);
                return (
                  <div className={`bg-${statusInfo.color}-500/10 border border-${statusInfo.color}-500/30 rounded-lg p-6 text-center`}
                       style={{
                         backgroundColor: `var(--${statusInfo.color}-500-10, rgba(0,0,0,0.1))`,
                         borderColor: `var(--${statusInfo.color}-500-30, rgba(0,0,0,0.3))`
                       }}>
                    <div className="flex justify-center mb-4">
                      {statusInfo.icon}
                    </div>
                    <h2 className="text-lg font-semibold text-foreground mb-2">
                      {statusInfo.title}
                    </h2>
                    <p className="text-sm text-foreground/80">
                      {statusInfo.description}
                    </p>
                  </div>
                );
              })()}

              {/* Request Details */}
              <div className="bg-background/50 border border-border rounded-lg p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Email :</span>
                  <span className="text-foreground font-medium">{request.email}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Demande créée :</span>
                  <span className="text-foreground">{formatDate(request.created_at)}</span>
                </div>
                {request.completed_at && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Suppression effectuée :</span>
                    <span className="text-foreground">{formatDate(request.completed_at)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Code :</span>
                  <code className="text-gold text-xs">{code}</code>
                </div>
              </div>

              {/* Data Deleted Summary */}
              {request.status === 'completed' && request.data_deleted && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-3">
                    Données supprimées :
                  </h3>
                  <ul className="text-xs text-foreground/80 space-y-2">
                    {request.data_deleted.projects !== undefined && (
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        {request.data_deleted.projects} projet(s)
                      </li>
                    )}
                    {request.data_deleted.social_connections !== undefined && (
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        {request.data_deleted.social_connections} connexion(s) sociale(s)
                      </li>
                    )}
                    {request.data_deleted.media !== undefined && (
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        {request.data_deleted.media} média(s)
                      </li>
                    )}
                    {request.data_deleted.preferences && (
                      <li className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        Préférences et paramètres
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <Button className="w-full gold-gradient" asChild>
                <Link to="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Retour à l'accueil
                </Link>
              </Button>
            </div>
          ) : null}
        </Card>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground mb-2">
            Besoin d'aide ? Contactez-nous à contact@basirapublishing.com
          </p>
          <div className="flex items-center justify-center gap-4 text-xs">
            <Link to="/privacy-policy" className="text-gold hover:underline">
              Politique de confidentialité
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
