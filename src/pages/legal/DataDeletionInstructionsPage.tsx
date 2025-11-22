import { useTranslation } from "react-i18next";
import { Trash2, Mail, Settings, Clock, AlertTriangle, ExternalLink } from "lucide-react";
import { Button } from "../../components/ui/button";
import { COMPANY_INFO } from "../../config/company-info";
import { useTheme } from "../../contexts/ThemeContext";
import { LegalPageLayout, LegalCard, LegalList, LegalAlert } from "../../components/legal/LegalPageLayout";

export function DataDeletionInstructionsPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <LegalPageLayout
      title={t("legal.data_deletion.title")}
      subtitle={t("legal.data_deletion.subtitle")}
      icon={Trash2}
    >
      {/* Introduction */}
      <LegalCard delay={0.1} variant="highlight">
        <p className="leading-relaxed">
          {t("legal.data_deletion.intro")}
        </p>
      </LegalCard>

      {/* Méthodes de Suppression */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6" style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}>
          {t("legal.data_deletion.methods.title")}
        </h2>

        {/* Méthode 1: Paramètres du compte */}
        <LegalCard icon={Settings} title={t("legal.data_deletion.methods.account_settings.title")} delay={0.2}>
          <ol className="list-decimal list-inside space-y-2">
            {t("legal.data_deletion.methods.account_settings.steps", { returnObjects: true }).map((step: string, i: number) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </LegalCard>

        {/* Méthode 2: Email */}
        <LegalCard icon={Mail} title={t("legal.data_deletion.methods.email_request.title")} delay={0.25}>
          <p className="mb-3">
            {t("legal.data_deletion.methods.email_request.content")}
          </p>
          <LegalList items={t("legal.data_deletion.methods.email_request.required", { returnObjects: true })} />
          <p className="text-sm opacity-70 mt-3">
            {t("legal.data_deletion.methods.email_request.response")}
          </p>
          <Button className="mt-4 gold-gradient" asChild>
            <a href={`mailto:${COMPANY_INFO.contact.email}?subject=Demande de suppression de données`}>
              <Mail className="w-4 h-4 mr-2" />
              Envoyer un email
            </a>
          </Button>
        </LegalCard>

        {/* Méthode 3: Formulaire officiel */}
        <LegalCard icon={ExternalLink} title={t("legal.data_deletion.methods.data_deletion_url.title")} delay={0.3} variant="highlight">
          <p className="mb-3">
            {t("legal.data_deletion.methods.data_deletion_url.content")}
          </p>
          <div
            className="rounded-lg p-4 mb-3"
            style={{
              backgroundColor: theme === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(0, 0, 0, 0.2)',
              border: `1px solid ${theme === 'light' ? 'var(--border-primary)' : 'rgba(212, 175, 55, 0.3)'}`,
            }}
          >
            <code className="text-sm break-all" style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}>
              {t("legal.data_deletion.methods.data_deletion_url.url")}
            </code>
          </div>
          <p className="text-sm opacity-70 mb-4">
            {t("legal.data_deletion.methods.data_deletion_url.note")}
          </p>
          <Button className="gold-gradient" asChild>
            <a href="/data-deletion" target="_blank" rel="noopener noreferrer">
              Accéder au formulaire
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </LegalCard>
      </div>

      {/* Données Supprimées */}
      <LegalCard delay={0.4}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}>
          {t("legal.data_deletion.what_gets_deleted.title")}
        </h2>
        <p className="mb-4">
          {t("legal.data_deletion.what_gets_deleted.intro")}
        </p>
        <LegalList items={t("legal.data_deletion.what_gets_deleted.items", { returnObjects: true })} />
        <LegalAlert variant="danger">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: theme === 'light' ? 'var(--state-danger)' : '#ef4444' }} />
            <span>{t("legal.data_deletion.what_gets_deleted.important")}</span>
          </div>
        </LegalAlert>
      </LegalCard>

      {/* Délais de Suppression */}
      <LegalCard icon={Clock} title={t("legal.data_deletion.timeline.title")} delay={0.5}>
        <LegalList items={t("legal.data_deletion.timeline.items", { returnObjects: true })} />
      </LegalCard>

      {/* Informations Conservées */}
      <LegalCard delay={0.6}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}>
          {t("legal.data_deletion.retain_info.title")}
        </h2>
        <p className="mb-4">
          {t("legal.data_deletion.retain_info.intro")}
        </p>
        <LegalList items={t("legal.data_deletion.retain_info.items", { returnObjects: true })} />
      </LegalCard>

      {/* Révoquer Accès Réseaux Sociaux */}
      <LegalCard delay={0.7}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}>
          {t("legal.data_deletion.revoke_social_access.title")}
        </h2>
        <p className="mb-6">
          {t("legal.data_deletion.revoke_social_access.intro")}
        </p>
        <div className="space-y-4">
          {t("legal.data_deletion.revoke_social_access.platforms", { returnObjects: true }).map((platform: any, i: number) => (
            <div
              key={i}
              className="rounded-lg p-4 transition-colors"
              style={{
                border: theme === 'light' ? '1px solid var(--border-primary)' : '1px solid rgba(212, 175, 55, 0.1)',
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">{platform.name}</h3>
                  <p className="text-sm opacity-70 mb-2">{platform.steps}</p>
                  <a
                    href={`https://${platform.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm inline-flex items-center gap-1 hover:underline"
                    style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}
                  >
                    {platform.url}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </LegalCard>

      {/* Contact */}
      <LegalCard variant="highlight" delay={0.8}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: theme === 'light' ? 'var(--accent-primary)' : '#d4af37' }}>
          {t("legal.data_deletion.contact.title")}
        </h2>
        <p className="mb-4">
          {t("legal.data_deletion.contact.content")}
        </p>
        <div className="space-y-2 opacity-80">
          <p>{t("legal.data_deletion.contact.email")}</p>
          <p className="text-sm opacity-70">
            {t("legal.data_deletion.contact.response")}
          </p>
        </div>
      </LegalCard>
    </LegalPageLayout>
  );
}
