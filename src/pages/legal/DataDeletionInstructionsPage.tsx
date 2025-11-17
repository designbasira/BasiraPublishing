import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Card } from "../../components/ui/card";
import { Trash2, Mail, Settings, Clock, AlertTriangle, ExternalLink, ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/button";
import { COMPANY_INFO } from "../../config/company-info";
import { Link } from "react-router-dom";

export function DataDeletionInstructionsPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-28 left-8 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-lg transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] hover:scale-110"
      >
        <ArrowLeft className="h-6 w-6 text-[#0A0A0F]" />
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent border-b border-red-500/20 py-16"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-6">
            <Trash2 className="w-10 h-10 text-red-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
              {t("legal.data_deletion.title")}
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {t("legal.data_deletion.subtitle")}
          </p>
        </div>
      </motion.div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-8 mb-8 card-luxury border-red-500/20">
            <p className="text-foreground/90 leading-relaxed">
              {t("legal.data_deletion.intro")}
            </p>
          </Card>
        </motion.div>

        {/* Méthodes de Suppression */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-gold mb-6">
            {t("legal.data_deletion.methods.title")}
          </h2>

          {/* Méthode 1: Paramètres du compte */}
          <Card className="p-6 mb-4 card-luxury">
            <div className="flex items-start gap-4">
              <Settings className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {t("legal.data_deletion.methods.account_settings.title")}
                </h3>
                <ol className="list-decimal list-inside space-y-2 text-foreground/80">
                  {t("legal.data_deletion.methods.account_settings.steps", { returnObjects: true }).map((step: string, i: number) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </Card>

          {/* Méthode 2: Email */}
          <Card className="p-6 mb-4 card-luxury">
            <div className="flex items-start gap-4">
              <Mail className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {t("legal.data_deletion.methods.email_request.title")}
                </h3>
                <p className="text-foreground/80 mb-3">
                  {t("legal.data_deletion.methods.email_request.content")}
                </p>
                <ul className="list-disc list-inside space-y-2 text-foreground/80 mb-3">
                  {t("legal.data_deletion.methods.email_request.required", { returnObjects: true }).map((item: string, i: number) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <p className="text-sm text-muted-foreground">
                  {t("legal.data_deletion.methods.email_request.response")}
                </p>
                <Button className="mt-4 gold-gradient" asChild>
                  <a href={`mailto:${COMPANY_INFO.contact.email}?subject=Demande de suppression de données`}>
                    <Mail className="w-4 h-4 mr-2" />
                    Envoyer un email
                  </a>
                </Button>
              </div>
            </div>
          </Card>

          {/* Méthode 3: Formulaire officiel */}
          <Card className="p-6 card-luxury border-gold/30">
            <div className="flex items-start gap-4">
              <ExternalLink className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {t("legal.data_deletion.methods.data_deletion_url.title")}
                </h3>
                <p className="text-foreground/80 mb-3">
                  {t("legal.data_deletion.methods.data_deletion_url.content")}
                </p>
                <div className="bg-background/50 border border-gold/30 rounded-lg p-4 mb-3">
                  <code className="text-gold text-sm break-all">
                    {t("legal.data_deletion.methods.data_deletion_url.url")}
                  </code>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {t("legal.data_deletion.methods.data_deletion_url.note")}
                </p>
                <Button className="gold-gradient" asChild>
                  <a href="/data-deletion" target="_blank" rel="noopener noreferrer">
                    Accéder au formulaire
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Données Supprimées */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.data_deletion.what_gets_deleted.title")}
            </h2>
            <p className="text-foreground/90 mb-4">
              {t("legal.data_deletion.what_gets_deleted.intro")}
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/80 mb-4">
              {t("legal.data_deletion.what_gets_deleted.items", { returnObjects: true }).map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mt-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-foreground font-semibold">
                  {t("legal.data_deletion.what_gets_deleted.important")}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Délais de Suppression */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <div className="flex items-start gap-4">
              <Clock className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.data_deletion.timeline.title")}
                </h2>
                <ul className="space-y-3">
                  {t("legal.data_deletion.timeline.items", { returnObjects: true }).map((item: string, i: number) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-gold rounded-full flex-shrink-0"></div>
                      <span className="text-foreground/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Informations Conservées */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.data_deletion.retain_info.title")}
            </h2>
            <p className="text-foreground/90 mb-4">
              {t("legal.data_deletion.retain_info.intro")}
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              {t("legal.data_deletion.retain_info.items", { returnObjects: true }).map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Révoquer Accès Réseaux Sociaux */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.data_deletion.revoke_social_access.title")}
            </h2>
            <p className="text-foreground/90 mb-6">
              {t("legal.data_deletion.revoke_social_access.intro")}
            </p>
            <div className="space-y-4">
              {t("legal.data_deletion.revoke_social_access.platforms", { returnObjects: true }).map((platform: any, i: number) => (
                <div key={i} className="border border-border rounded-lg p-4 hover:border-gold/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">{platform.name}</h3>
                      <p className="text-sm text-foreground/70 mb-2">{platform.steps}</p>
                      <a
                        href={`https://${platform.url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-gold hover:underline inline-flex items-center gap-1"
                      >
                        {platform.url}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-8 card-luxury bg-gradient-to-br from-gold/5 to-transparent border-gold/30">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.data_deletion.contact.title")}
            </h2>
            <p className="text-foreground/90 mb-4">
              {t("legal.data_deletion.contact.content")}
            </p>
            <div className="space-y-2 text-foreground/80">
              <p>{t("legal.data_deletion.contact.email")}</p>
              <p className="text-sm text-muted-foreground">
                {t("legal.data_deletion.contact.response")}
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
