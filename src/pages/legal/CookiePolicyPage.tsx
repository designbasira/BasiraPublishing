import { useTranslation } from "react-i18next";
import { Cookie, Shield, Clock, Settings, Info, Mail, BarChart, Eye } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { LegalPageLayout, LegalCard, LegalSection, LegalList, LegalAlert } from "../../components/legal/LegalPageLayout";

export function CookiePolicyPage() {
  const { t } = useTranslation();

  const cookieTypes = t("legal.cookie_policy.sections.types_of_cookies.items", { returnObjects: true }) as Array<{ title: string; description: string }>;
  const purposes = t("legal.cookie_policy.sections.purposes.items", { returnObjects: true }) as string[];

  return (
    <LegalPageLayout
      title={t("legal.cookie_policy.title")}
      subtitle={t("legal.cookie_policy.subtitle")}
      icon={Cookie}
    >
      {/* Introduction */}
      <LegalCard icon={Info} title={t("legal.cookie_policy.sections.introduction.title")} delay={0.1}>
        <p className="leading-relaxed">
          {t("legal.cookie_policy.sections.introduction.content")}
        </p>
      </LegalCard>

      {/* What are Cookies */}
      <LegalCard icon={Eye} title={t("legal.cookie_policy.sections.what_are_cookies.title")} delay={0.2}>
        <p className="leading-relaxed">
          {t("legal.cookie_policy.sections.what_are_cookies.content")}
        </p>
      </LegalCard>

      {/* Types of Cookies */}
      <LegalCard icon={Settings} title={t("legal.cookie_policy.sections.types_of_cookies.title")} delay={0.3}>
        <div className="space-y-6">
          {cookieTypes.map((type, index) => (
            <LegalSection key={index} title={type.title}>
              <p>{type.description}</p>
            </LegalSection>
          ))}
        </div>
      </LegalCard>

      {/* Purposes */}
      <LegalCard icon={BarChart} title={t("legal.cookie_policy.sections.purposes.title")} delay={0.4}>
        <LegalList items={purposes} />
      </LegalCard>

      {/* Cookie Duration */}
      <LegalCard icon={Clock} title={t("legal.cookie_policy.sections.duration.title")} delay={0.5}>
        <p className="whitespace-pre-line leading-relaxed">
          {t("legal.cookie_policy.sections.duration.content")}
        </p>
      </LegalCard>

      {/* Your Consent */}
      <LegalCard icon={Shield} title={t("legal.cookie_policy.sections.consent.title")} delay={0.6} variant="highlight">
        <p className="whitespace-pre-line leading-relaxed">
          {t("legal.cookie_policy.sections.consent.content")}
        </p>
        <LegalAlert variant="info">
          <span className="font-semibold">Important : </span>
          Les cookies essentiels ne nécessitent pas de consentement car ils sont nécessaires au fonctionnement de la plateforme.
        </LegalAlert>
      </LegalCard>

      {/* Manage Cookies */}
      <LegalCard icon={Settings} title={t("legal.cookie_policy.sections.manage_cookies.title")} delay={0.7}>
        <p className="whitespace-pre-line leading-relaxed mb-4">
          {t("legal.cookie_policy.sections.manage_cookies.content")}
        </p>
        <LegalAlert variant="warning">
          <span className="font-semibold">ATTENTION : </span>
          La désactivation de certains cookies peut affecter le fonctionnement de la plateforme (déconnexions fréquentes, perte de préférences, erreurs de chargement).
        </LegalAlert>
      </LegalCard>

      {/* Contact */}
      <LegalCard icon={Mail} variant="highlight" delay={0.8}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--accent-primary)' }}>
          {t("legal.cookie_policy.contact.title")}
        </h2>
        <p className="mb-6">
          {t("legal.cookie_policy.contact.description")}
        </p>
        <div className="text-center">
          <a
            href={`mailto:${COMPANY_INFO.contact.email}`}
            className="inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold transition-all"
            style={{
              background: 'linear-gradient(to right, var(--accent-primary), var(--gold-medium))',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-accent)',
            }}
          >
            {COMPANY_INFO.contact.email}
          </a>
        </div>
      </LegalCard>
    </LegalPageLayout>
  );
}
