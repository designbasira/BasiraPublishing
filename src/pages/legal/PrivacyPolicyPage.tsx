import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Card } from "../../components/ui/card";
import { Shield, Lock, Globe, Users, Database, FileText, Mail, ArrowLeft } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { Link } from "react-router-dom";

export function PrivacyPolicyPage() {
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

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gold/10 via-gold/5 to-transparent border-b border-gold/20 py-16"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-10 h-10 text-gold" />
            <h1 className="text-gold-gradient">{t("legal.privacy_policy.title")}</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {t("legal.privacy_policy.last_updated")} : {lastUpdated}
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
          <Card className="p-8 mb-8 card-luxury">
            <div className="flex items-start gap-4">
              <FileText className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.privacy_policy.sections.introduction.title")}
                </h2>
                <p className="text-foreground/90 leading-relaxed">
                  {t("legal.privacy_policy.sections.introduction.content")}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Plateformes Intégrées */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <div className="flex items-start gap-4">
              <Globe className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.privacy_policy.sections.platforms.title")}
                </h2>
                <p className="text-foreground/90 mb-3">
                  {t("legal.privacy_policy.sections.platforms.intro")}
                </p>
                <p className="text-foreground/80 font-medium">
                  {t("legal.privacy_policy.sections.platforms.list")}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Données Collectées */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <div className="flex items-start gap-4">
              <Database className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-6">
                  {t("legal.privacy_policy.sections.data_collected.title")}
                </h2>

                {/* Informations Personnelles */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    {t("legal.privacy_policy.sections.data_collected.personal_info.title")}
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-foreground/80">
                    {t("legal.privacy_policy.sections.data_collected.personal_info.items", { returnObjects: true }).map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Données Réseaux Sociaux */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    {t("legal.privacy_policy.sections.data_collected.social_data.title")}
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-foreground/80">
                    {t("legal.privacy_policy.sections.data_collected.social_data.items", { returnObjects: true }).map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Données de Contenu */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    {t("legal.privacy_policy.sections.data_collected.content_data.title")}
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-foreground/80">
                    {t("legal.privacy_policy.sections.data_collected.content_data.items", { returnObjects: true }).map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Données Techniques */}
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    {t("legal.privacy_policy.sections.data_collected.technical_data.title")}
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-foreground/80">
                    {t("legal.privacy_policy.sections.data_collected.technical_data.items", { returnObjects: true }).map((item: string, index: number) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Utilisation des Données */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <div className="flex items-start gap-4">
              <Users className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.privacy_policy.sections.data_usage.title")}
                </h2>
                <p className="text-foreground/90 mb-4">
                  {t("legal.privacy_policy.sections.data_usage.intro")}
                </p>
                <ul className="list-disc list-inside space-y-2 text-foreground/80 mb-4">
                  {t("legal.privacy_policy.sections.data_usage.items", { returnObjects: true }).map((item: string, index: number) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
                <div className="bg-gold/10 border border-gold/30 rounded-lg p-4 mt-4">
                  <p className="text-foreground font-semibold">
                    {t("legal.privacy_policy.sections.data_usage.no_sell")}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Stockage et Sécurité */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <div className="flex items-start gap-4">
              <Lock className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.privacy_policy.sections.data_storage.title")}
                </h2>
                <ul className="list-disc list-inside space-y-2 text-foreground/80">
                  {t("legal.privacy_policy.sections.data_storage.items", { returnObjects: true }).map((item: string, index: number) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Vos Droits RGPD */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="p-8 mb-8 card-luxury border-gold/30">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.privacy_policy.sections.user_rights.title")}
                </h2>
                <p className="text-foreground/90 mb-4">
                  {t("legal.privacy_policy.sections.user_rights.intro")}
                </p>
                <ul className="list-disc list-inside space-y-2 text-foreground/80 mb-4">
                  {t("legal.privacy_policy.sections.user_rights.items", { returnObjects: true }).map((item: string, index: number) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
                <p className="text-foreground/90 font-medium">
                  {t("legal.privacy_policy.sections.user_rights.contact")}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Partage avec Tiers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.privacy_policy.sections.third_parties.title")}
            </h2>
            <p className="text-foreground/90 mb-4">
              {t("legal.privacy_policy.sections.third_parties.intro")}
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/80 mb-4">
              {t("legal.privacy_policy.sections.third_parties.items", { returnObjects: true }).map((item: string, index: number) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
            <div className="bg-gold/10 border border-gold/30 rounded-lg p-4 mt-4">
              <p className="text-foreground font-semibold">
                {t("legal.privacy_policy.sections.third_parties.no_marketing")}
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Cookies */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.privacy_policy.sections.cookies.title")}
            </h2>
            <ul className="list-disc list-inside space-y-2 text-foreground/80 mb-4">
              {t("legal.privacy_policy.sections.cookies.items", { returnObjects: true }).map((item: string, index: number) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
            <p className="text-foreground/80">
              {t("legal.privacy_policy.sections.cookies.control")}
            </p>
          </Card>
        </motion.div>

        {/* Transferts Internationaux */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.privacy_policy.sections.international_transfers.title")}
            </h2>
            <p className="text-foreground/90">
              {t("legal.privacy_policy.sections.international_transfers.content")}
            </p>
          </Card>
        </motion.div>

        {/* Protection des Mineurs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.privacy_policy.sections.children.title")}
            </h2>
            <p className="text-foreground/90">
              {t("legal.privacy_policy.sections.children.content")}
            </p>
          </Card>
        </motion.div>

        {/* Modifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
        >
          <Card className="p-8 mb-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-4">
              {t("legal.privacy_policy.sections.changes.title")}
            </h2>
            <p className="text-foreground/90">
              {t("legal.privacy_policy.sections.changes.content")}
            </p>
          </Card>
        </motion.div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          <Card className="p-8 card-luxury bg-gradient-to-br from-gold/5 to-transparent border-gold/30">
            <div className="flex items-start gap-4">
              <Mail className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.privacy_policy.sections.contact.title")}
                </h2>
                <p className="text-foreground/90 mb-4">
                  {t("legal.privacy_policy.sections.contact.intro")}
                </p>
                <div className="space-y-2 text-foreground/80">
                  <p className="font-semibold">{t("legal.privacy_policy.sections.contact.company")}</p>
                  <p>{t("legal.privacy_policy.sections.contact.address")}</p>
                  <p>{t("legal.privacy_policy.sections.contact.email")}</p>
                  <p>{t("legal.privacy_policy.sections.contact.phone")}</p>
                  <p className="mt-4 text-sm">{t("legal.privacy_policy.sections.contact.dpo")}</p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
