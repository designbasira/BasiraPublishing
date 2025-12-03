import { useTranslation } from "react-i18next";
import { Scale, Building2, User, Globe, Mail, Phone, Server, Shield } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { LegalPageLayout, LegalCard, LegalSection } from "../../components/legal/LegalPageLayout";

export function LegalNoticePage() {
  const { t } = useTranslation();

  const lastUpdated = COMPANY_INFO.dates.lastUpdated;

  return (
    <LegalPageLayout
      title={t("legal.legal_notice.title")}
      subtitle={`${t("legal.legal_notice.last_updated")} : ${lastUpdated}`}
      icon={Scale}
    >
      {/* Éditeur du site */}
      <LegalCard icon={Building2} title={t("legal.legal_notice.sections.publisher.title")} delay={0.1} variant="highlight">
        <div className="space-y-3">
          <div>
            <p className="font-semibold text-lg" style={{ color: 'var(--accent-primary)' }}>
              {COMPANY_INFO.legalName}
            </p>
            <p className="text-sm opacity-80">{t("legal.legal_notice.sections.publisher.trading_as")} {COMPANY_INFO.name}</p>
          </div>
          <div>
            <p className="font-medium">{t("legal.legal_notice.sections.publisher.business_number")}</p>
            <p>{COMPANY_INFO.businessNumber}</p>
          </div>
          <div>
            <p className="font-medium">{t("legal.legal_notice.sections.publisher.address")}</p>
            <p>{COMPANY_INFO.address.street}</p>
            <p>{COMPANY_INFO.address.city}</p>
            <p>{COMPANY_INFO.address.region}, {COMPANY_INFO.address.country}</p>
            <p>{COMPANY_INFO.address.postalCode}</p>
          </div>
        </div>
      </LegalCard>

      {/* Responsable de publication */}
      <LegalCard icon={User} title={t("legal.legal_notice.sections.director.title")} delay={0.2}>
        <div className="space-y-2">
          <p className="font-semibold text-lg">{COMPANY_INFO.legalRepresentative.name}</p>
          <p>{COMPANY_INFO.legalRepresentative.title}</p>
          <p className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            <a
              href={`mailto:${COMPANY_INFO.legalRepresentative.email}`}
              className="hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              {COMPANY_INFO.legalRepresentative.email}
            </a>
          </p>
        </div>
      </LegalCard>

      {/* Contact */}
      <LegalCard icon={Mail} title={t("legal.legal_notice.sections.contact.title")} delay={0.3}>
        <div className="space-y-3">
          <p className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            <span className="font-medium">{t("legal.legal_notice.sections.contact.email")}:</span>
            <a
              href={`mailto:${COMPANY_INFO.contact.email}`}
              className="hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              {COMPANY_INFO.contact.email}
            </a>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-4 h-4" />
            <span className="font-medium">{t("legal.legal_notice.sections.contact.phone")}:</span>
            <a
              href={`tel:${COMPANY_INFO.contact.phone}`}
              className="hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              {COMPANY_INFO.contact.phone}
            </a>
          </p>
          <p className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            <span className="font-medium">{t("legal.legal_notice.sections.contact.website")}:</span>
            <a
              href={COMPANY_INFO.urls.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              {COMPANY_INFO.urls.website}
            </a>
          </p>
        </div>
      </LegalCard>

      {/* Hébergement */}
      <LegalCard icon={Server} title={t("legal.legal_notice.sections.hosting.title")} delay={0.4}>
        <LegalSection title={t("legal.legal_notice.sections.hosting.platform")}>
          <p className="font-semibold">Vercel Inc.</p>
          <p>340 S Lemon Ave #4133</p>
          <p>Walnut, CA 91789, USA</p>
          <p className="mt-2">
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              https://vercel.com
            </a>
          </p>
        </LegalSection>

        <LegalSection title={t("legal.legal_notice.sections.hosting.database")}>
          <p className="font-semibold">Supabase Inc.</p>
          <p>970 Toa Payoh North #07-04</p>
          <p>Singapore 318992</p>
          <p className="mt-2">
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              https://supabase.com
            </a>
          </p>
        </LegalSection>
      </LegalCard>

      {/* Propriété intellectuelle */}
      <LegalCard icon={Shield} title={t("legal.legal_notice.sections.intellectual_property.title")} delay={0.5}>
        <p className="leading-relaxed">
          {t("legal.legal_notice.sections.intellectual_property.content")}
        </p>
      </LegalCard>

      {/* Limitation de responsabilité */}
      <LegalCard title={t("legal.legal_notice.sections.liability.title")} delay={0.6}>
        <p className="leading-relaxed">
          {t("legal.legal_notice.sections.liability.content")}
        </p>
      </LegalCard>

      {/* Droit applicable */}
      <LegalCard icon={Scale} title={t("legal.legal_notice.sections.applicable_law.title")} delay={0.7}>
        <p className="leading-relaxed">
          {t("legal.legal_notice.sections.applicable_law.content")}
        </p>
      </LegalCard>
    </LegalPageLayout>
  );
}
