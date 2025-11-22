import { useTranslation } from "react-i18next";
import { Shield, Lock, Globe, Users, Database, FileText, Mail } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { LegalPageLayout, LegalCard, LegalSection, LegalList, LegalAlert } from "../../components/legal/LegalPageLayout";

export function PrivacyPolicyPage() {
  const { t } = useTranslation();

  const lastUpdated = COMPANY_INFO.dates.lastUpdated;

  return (
    <LegalPageLayout
      title={t("legal.privacy_policy.title")}
      subtitle={`${t("legal.privacy_policy.last_updated")} : ${lastUpdated}`}
      icon={Shield}
    >
      {/* Introduction */}
      <LegalCard icon={FileText} title={t("legal.privacy_policy.sections.introduction.title")} delay={0.1}>
        <p className="leading-relaxed">
          {t("legal.privacy_policy.sections.introduction.content")}
        </p>
      </LegalCard>

      {/* Plateformes Intégrées */}
      <LegalCard icon={Globe} title={t("legal.privacy_policy.sections.platforms.title")} delay={0.2}>
        <p className="mb-3">
          {t("legal.privacy_policy.sections.platforms.intro")}
        </p>
        <p className="font-medium">
          {t("legal.privacy_policy.sections.platforms.list")}
        </p>
      </LegalCard>

      {/* Données Collectées */}
      <LegalCard icon={Database} title={t("legal.privacy_policy.sections.data_collected.title")} delay={0.3}>
        <LegalSection title={t("legal.privacy_policy.sections.data_collected.personal_info.title")}>
          <LegalList items={t("legal.privacy_policy.sections.data_collected.personal_info.items", { returnObjects: true }) as string[]} />
        </LegalSection>

        <LegalSection title={t("legal.privacy_policy.sections.data_collected.social_data.title")}>
          <LegalList items={t("legal.privacy_policy.sections.data_collected.social_data.items", { returnObjects: true }) as string[]} />
        </LegalSection>

        <LegalSection title={t("legal.privacy_policy.sections.data_collected.content_data.title")}>
          <LegalList items={t("legal.privacy_policy.sections.data_collected.content_data.items", { returnObjects: true }) as string[]} />
        </LegalSection>

        <LegalSection title={t("legal.privacy_policy.sections.data_collected.technical_data.title")}>
          <LegalList items={t("legal.privacy_policy.sections.data_collected.technical_data.items", { returnObjects: true }) as string[]} />
        </LegalSection>
      </LegalCard>

      {/* Utilisation des Données */}
      <LegalCard icon={Users} title={t("legal.privacy_policy.sections.data_usage.title")} delay={0.4}>
        <p className="mb-4">
          {t("legal.privacy_policy.sections.data_usage.intro")}
        </p>
        <LegalList items={t("legal.privacy_policy.sections.data_usage.items", { returnObjects: true }) as string[]} />
        <LegalAlert>
          {t("legal.privacy_policy.sections.data_usage.no_sell")}
        </LegalAlert>
      </LegalCard>

      {/* Stockage et Sécurité */}
      <LegalCard icon={Lock} title={t("legal.privacy_policy.sections.data_storage.title")} delay={0.5}>
        <LegalList items={t("legal.privacy_policy.sections.data_storage.items", { returnObjects: true }) as string[]} />
      </LegalCard>

      {/* Vos Droits RGPD */}
      <LegalCard icon={Shield} title={t("legal.privacy_policy.sections.user_rights.title")} delay={0.6} variant="highlight">
        <p className="mb-4">
          {t("legal.privacy_policy.sections.user_rights.intro")}
        </p>
        <LegalList items={t("legal.privacy_policy.sections.user_rights.items", { returnObjects: true }) as string[]} />
        <p className="font-medium mt-4">
          {t("legal.privacy_policy.sections.user_rights.contact")}
        </p>
      </LegalCard>

      {/* Partage avec Tiers */}
      <LegalCard title={t("legal.privacy_policy.sections.third_parties.title")} delay={0.7}>
        <p className="mb-4">
          {t("legal.privacy_policy.sections.third_parties.intro")}
        </p>
        <LegalList items={t("legal.privacy_policy.sections.third_parties.items", { returnObjects: true }) as string[]} />
        <LegalAlert>
          {t("legal.privacy_policy.sections.third_parties.no_marketing")}
        </LegalAlert>
      </LegalCard>

      {/* Cookies */}
      <LegalCard title={t("legal.privacy_policy.sections.cookies.title")} delay={0.8}>
        <LegalList items={t("legal.privacy_policy.sections.cookies.items", { returnObjects: true }) as string[]} />
        <p className="mt-4">
          {t("legal.privacy_policy.sections.cookies.control")}
        </p>
      </LegalCard>

      {/* Transferts Internationaux */}
      <LegalCard title={t("legal.privacy_policy.sections.international_transfers.title")} delay={0.9}>
        <p>
          {t("legal.privacy_policy.sections.international_transfers.content")}
        </p>
      </LegalCard>

      {/* Protection des Mineurs */}
      <LegalCard title={t("legal.privacy_policy.sections.children.title")} delay={1.0}>
        <p>
          {t("legal.privacy_policy.sections.children.content")}
        </p>
      </LegalCard>

      {/* Modifications */}
      <LegalCard title={t("legal.privacy_policy.sections.changes.title")} delay={1.1}>
        <p>
          {t("legal.privacy_policy.sections.changes.content")}
        </p>
      </LegalCard>

      {/* Contact */}
      <LegalCard icon={Mail} title={t("legal.privacy_policy.sections.contact.title")} delay={1.2} variant="highlight">
        <p className="mb-4">
          {t("legal.privacy_policy.sections.contact.intro")}
        </p>
        <div className="space-y-2">
          <p className="font-semibold">{t("legal.privacy_policy.sections.contact.company")}</p>
          <p>{t("legal.privacy_policy.sections.contact.address")}</p>
          <p>{t("legal.privacy_policy.sections.contact.email")}</p>
          <p>{t("legal.privacy_policy.sections.contact.phone")}</p>
          <p className="mt-4 text-sm">{t("legal.privacy_policy.sections.contact.dpo")}</p>
        </div>
      </LegalCard>
    </LegalPageLayout>
  );
}
