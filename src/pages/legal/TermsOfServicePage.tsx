import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Card } from "../../components/ui/card";
import { FileText, CheckCircle, XCircle, CreditCard, AlertTriangle, Scale, Shield, ArrowLeft } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { Link } from "react-router-dom";

export function TermsOfServicePage() {
  const { t } = useTranslation();
  const lastUpdated = COMPANY_INFO.dates.lastUpdated;

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-28 left-8 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-lg transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] hover:scale-110"
      >
        <ArrowLeft className="h-6 w-6 text-[#0A0A0F]" />
      </Link>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gold/10 via-gold/5 to-transparent border-b border-gold/20 py-16"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-10 h-10 text-gold" />
            <h1 className="text-gold-gradient">{t("legal.terms_of_service.title")}</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {t("legal.terms_of_service.last_updated")} : {lastUpdated}
          </p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        {/* Acceptation */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6" />
              {t("legal.terms_of_service.sections.acceptance.title")}
            </h2>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.acceptance.content")}</p>
          </Card>
        </motion.div>

        {/* Description du Service */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.service_description.title")}</h2>
            <p className="text-foreground/90 mb-4">{t("legal.terms_of_service.sections.service_description.content")}</p>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              {t("legal.terms_of_service.sections.service_description.features", { returnObjects: true }).map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Compte Utilisateur */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.account.title")}</h2>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              {t("legal.terms_of_service.sections.account.items", { returnObjects: true }).map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Utilisation Acceptable */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-8 card-luxury border-red-500/30">
            <h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-red-400" />
              {t("legal.terms_of_service.sections.acceptable_use.title")}
            </h2>
            <p className="text-foreground/90 mb-4">{t("legal.terms_of_service.sections.acceptable_use.intro")}</p>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              {t("legal.terms_of_service.sections.acceptable_use.prohibited", { returnObjects: true }).map((item: string, i: number) => (
                <li key={i} className="text-red-400/80">{item}</li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Propriété Intellectuelle */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.intellectual_property.title")}</h2>
            <p className="text-foreground/90 mb-4">{t("legal.terms_of_service.sections.intellectual_property.user_content")}</p>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.intellectual_property.platform_rights")}</p>
          </Card>
        </motion.div>

        {/* Plateformes Tierces */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.third_party_platforms.title")}</h2>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.third_party_platforms.content")}</p>
          </Card>
        </motion.div>

        {/* Abonnements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2">
              <CreditCard className="w-6 h-6" />
              {t("legal.terms_of_service.sections.subscription.title")}
            </h2>
            <ul className="list-disc list-inside space-y-2 text-foreground/80">
              {t("legal.terms_of_service.sections.subscription.items", { returnObjects: true }).map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Politique de Remboursement - TRÈS VISIBLE */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <Card className="p-8 card-luxury border-red-500/50 bg-red-500/5">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-8 h-8 text-red-400 flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-3xl font-bold text-red-400 mb-2 flex items-center gap-3">
                  {t("legal.terms_of_service.sections.refund_policy.title")}
                </h2>
                <div className="bg-red-500/20 border-2 border-red-500/50 rounded-lg p-6 mb-4">
                  <p className="text-2xl font-black text-red-400 text-center mb-3">
                    {t("legal.terms_of_service.sections.refund_policy.no_refund_title")}
                  </p>
                  <p className="text-foreground font-semibold text-center text-lg">
                    {t("legal.terms_of_service.sections.refund_policy.content")}
                  </p>
                </div>
                <ul className="list-disc list-inside space-y-3 text-foreground/90 mb-4">
                  {t("legal.terms_of_service.sections.refund_policy.details", { returnObjects: true }).map((item: string, i: number) => (
                    <li key={i} className="font-medium">{item}</li>
                  ))}
                </ul>
                <div className="bg-gold/10 border border-gold/30 rounded-lg p-4 mb-3">
                  <p className="text-foreground/90">
                    <span className="font-semibold text-gold">Recommandation : </span>
                    {t("legal.terms_of_service.sections.refund_policy.recommendation")}
                  </p>
                </div>
                <p className="text-sm text-foreground/70 italic">
                  {t("legal.terms_of_service.sections.refund_policy.cancellation_note")}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Résiliation */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.termination.title")}</h2>
            <p className="text-foreground/90 mb-4">{t("legal.terms_of_service.sections.termination.by_user")}</p>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.termination.by_us")}</p>
          </Card>
        </motion.div>

        {/* Limitation de Responsabilité */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}>
          <Card className="p-8 card-luxury border-yellow-500/30">
            <h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
              {t("legal.terms_of_service.sections.disclaimer.title")}
            </h2>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.disclaimer.content")}</p>
          </Card>
        </motion.div>

        {/* Sécurité */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6" />
              {t("legal.terms_of_service.sections.data_security.title")}
            </h2>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.data_security.content")}</p>
          </Card>
        </motion.div>

        {/* Modifications */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.changes.title")}</h2>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.changes.content")}</p>
          </Card>
        </motion.div>

        {/* Droit Applicable */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }}>
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4 flex items-center gap-2">
              <Scale className="w-6 h-6" />
              {t("legal.terms_of_service.sections.governing_law.title")}
            </h2>
            <p className="text-foreground/90">{t("legal.terms_of_service.sections.governing_law.content")}</p>
          </Card>
        </motion.div>

        {/* Contact */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }}>
          <Card className="p-8 card-luxury bg-gradient-to-br from-gold/5 to-transparent border-gold/30">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.terms_of_service.sections.contact.title")}</h2>
            <p className="text-foreground/90 mb-4">{t("legal.terms_of_service.sections.contact.content")}</p>
            <div className="space-y-2 text-foreground/80">
              <p className="font-semibold">{t("legal.terms_of_service.sections.contact.company")}</p>
              <p>{t("legal.terms_of_service.sections.contact.address")}</p>
              <p>{t("legal.terms_of_service.sections.contact.email")}</p>
              <p>{t("legal.terms_of_service.sections.contact.phone")}</p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
