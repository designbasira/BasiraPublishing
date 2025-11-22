import { useTranslation } from "react-i18next";
import { FileText, CheckCircle, XCircle, CreditCard, AlertTriangle, Scale, Shield } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { LegalPageLayout, LegalCard, LegalList, LegalAlert } from "../../components/legal/LegalPageLayout";

export function TermsOfServicePage() {
  const { t } = useTranslation();
  const lastUpdated = COMPANY_INFO.dates.lastUpdated;

  return (
    <LegalPageLayout
      title={t("legal.terms_of_service.title")}
      subtitle={`${t("legal.terms_of_service.last_updated")} : ${lastUpdated}`}
      icon={FileText}
    >
      {/* Acceptation */}
      <LegalCard icon={CheckCircle} title={t("legal.terms_of_service.sections.acceptance.title")} delay={0.1}>
        <p>{t("legal.terms_of_service.sections.acceptance.content")}</p>
      </LegalCard>

      {/* Description du Service */}
      <LegalCard title={t("legal.terms_of_service.sections.service_description.title")} delay={0.2}>
        <p className="mb-4">{t("legal.terms_of_service.sections.service_description.content")}</p>
        <LegalList items={t("legal.terms_of_service.sections.service_description.features", { returnObjects: true }) as string[]} />
      </LegalCard>

      {/* Compte Utilisateur */}
      <LegalCard title={t("legal.terms_of_service.sections.account.title")} delay={0.3}>
        <LegalList items={t("legal.terms_of_service.sections.account.items", { returnObjects: true }) as string[]} />
      </LegalCard>

      {/* Utilisation Acceptable */}
      <LegalCard icon={XCircle} title={t("legal.terms_of_service.sections.acceptable_use.title")} delay={0.4}>
        <p className="mb-4">{t("legal.terms_of_service.sections.acceptable_use.intro")}</p>
        <LegalAlert variant="danger">
          <div className="space-y-2">
            {(t("legal.terms_of_service.sections.acceptable_use.prohibited", { returnObjects: true }) as string[]).map((item, i) => (
              <div key={i}>• {item}</div>
            ))}
          </div>
        </LegalAlert>
      </LegalCard>

      {/* Propriété Intellectuelle */}
      <LegalCard title={t("legal.terms_of_service.sections.intellectual_property.title")} delay={0.5}>
        <p className="mb-4">{t("legal.terms_of_service.sections.intellectual_property.user_content")}</p>
        <p>{t("legal.terms_of_service.sections.intellectual_property.platform_rights")}</p>
      </LegalCard>

      {/* Plateformes Tierces */}
      <LegalCard title={t("legal.terms_of_service.sections.third_party_platforms.title")} delay={0.6}>
        <p>{t("legal.terms_of_service.sections.third_party_platforms.content")}</p>
      </LegalCard>

      {/* Abonnements */}
      <LegalCard icon={CreditCard} title={t("legal.terms_of_service.sections.subscription.title")} delay={0.7}>
        <LegalList items={t("legal.terms_of_service.sections.subscription.items", { returnObjects: true }) as string[]} />
      </LegalCard>

      {/* Politique de Remboursement - TRÈS VISIBLE */}
      <LegalCard icon={AlertTriangle} title={t("legal.terms_of_service.sections.refund_policy.title")} delay={0.8}>
        <LegalAlert variant="danger">
          <div className="text-center mb-3">
            <p className="text-xl font-bold mb-2">
              {t("legal.terms_of_service.sections.refund_policy.no_refund_title")}
            </p>
            <p className="font-semibold text-lg">
              {t("legal.terms_of_service.sections.refund_policy.content")}
            </p>
          </div>
        </LegalAlert>
        <div className="my-4 space-y-2">
          {(t("legal.terms_of_service.sections.refund_policy.details", { returnObjects: true }) as string[]).map((item, i) => (
            <div key={i} className="font-medium">• {item}</div>
          ))}
        </div>
        <LegalAlert variant="warning">
          <span className="font-semibold">Recommandation : </span>
          {t("legal.terms_of_service.sections.refund_policy.recommendation")}
        </LegalAlert>
        <p className="text-sm italic mt-4 opacity-70">
          {t("legal.terms_of_service.sections.refund_policy.cancellation_note")}
        </p>
      </LegalCard>

      {/* Résiliation */}
      <LegalCard title={t("legal.terms_of_service.sections.termination.title")} delay={0.9}>
        <p className="mb-4">{t("legal.terms_of_service.sections.termination.by_user")}</p>
        <p>{t("legal.terms_of_service.sections.termination.by_us")}</p>
      </LegalCard>

      {/* Limitation de Responsabilité */}
      <LegalCard icon={AlertTriangle} title={t("legal.terms_of_service.sections.disclaimer.title")} delay={1.0}>
        <LegalAlert variant="warning">
          {t("legal.terms_of_service.sections.disclaimer.content")}
        </LegalAlert>
      </LegalCard>

      {/* Sécurité */}
      <LegalCard icon={Shield} title={t("legal.terms_of_service.sections.data_security.title")} delay={1.1}>
        <p>{t("legal.terms_of_service.sections.data_security.content")}</p>
      </LegalCard>

      {/* Modifications */}
      <LegalCard title={t("legal.terms_of_service.sections.changes.title")} delay={1.2}>
        <p>{t("legal.terms_of_service.sections.changes.content")}</p>
      </LegalCard>

      {/* Droit Applicable */}
      <LegalCard icon={Scale} title={t("legal.terms_of_service.sections.governing_law.title")} delay={1.3} variant="highlight">
        <p>{t("legal.terms_of_service.sections.governing_law.content")}</p>
      </LegalCard>

      {/* Contact */}
      <LegalCard title={t("legal.terms_of_service.sections.contact.title")} delay={1.4} variant="highlight">
        <p className="mb-4">{t("legal.terms_of_service.sections.contact.content")}</p>
        <div className="space-y-2">
          <p className="font-semibold">{t("legal.terms_of_service.sections.contact.company")}</p>
          <p>{t("legal.terms_of_service.sections.contact.address")}</p>
          <p>{t("legal.terms_of_service.sections.contact.email")}</p>
          <p>{t("legal.terms_of_service.sections.contact.phone")}</p>
        </div>
      </LegalCard>
    </LegalPageLayout>
  );
}
