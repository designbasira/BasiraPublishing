import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/button";
import { Target, Eye, Globe, Code, Heart, Users, TrendingUp, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { LegalPageLayout, LegalCard, LegalList } from "../../components/legal/LegalPageLayout";

export function AboutPage() {
  const { t } = useTranslation();

  return (
    <LegalPageLayout
      title={t("legal.about.title")}
      subtitle={t("legal.about.subtitle")}
      icon={Sparkles}
    >
      {/* Mission */}
      <LegalCard icon={Target} title={t("legal.about.mission.title")} delay={0.1}>
        <p className="leading-relaxed">{t("legal.about.mission.content")}</p>
      </LegalCard>

      {/* Vision */}
      <LegalCard icon={Eye} title={t("legal.about.vision.title")} delay={0.2}>
        <p className="leading-relaxed">{t("legal.about.vision.content")}</p>
      </LegalCard>

      {/* 12 Plateformes */}
      <LegalCard icon={Globe} title={t("legal.about.platforms.title")} delay={0.3}>
        <p className="mb-6">{t("legal.about.platforms.intro")}</p>
        <div className="grid md:grid-cols-2 gap-3">
          <LegalList items={t("legal.about.platforms.list", { returnObjects: true })} />
        </div>
      </LegalCard>

      {/* Fonctionnalités */}
      <LegalCard delay={0.4}>
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--accent-primary)' }}>
          {t("legal.about.features.title")}
        </h2>
        <div className="grid md:grid-cols-2 gap-3">
          <LegalList items={t("legal.about.features.items", { returnObjects: true })} />
        </div>
      </LegalCard>

      {/* Stack Technique */}
      <LegalCard icon={Code} title={t("legal.about.technology.title")} delay={0.5}>
        <LegalList items={t("legal.about.technology.stack", { returnObjects: true })} />
      </LegalCard>

      {/* Public Cible */}
      <LegalCard icon={Users} title={t("legal.about.target_audience.title")} delay={0.6}>
        <p className="mb-4">{t("legal.about.target_audience.intro")}</p>
        <LegalList items={t("legal.about.target_audience.groups", { returnObjects: true })} />
      </LegalCard>

      {/* Valeurs - Grid 2x2 */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
          <Heart className="w-6 h-6" />
          {t("legal.about.values.title")}
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {t("legal.about.values.items", { returnObjects: true }).map((value: any, i: number) => (
            <LegalCard key={i} delay={0.7 + i * 0.05}>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--accent-primary)' }}>
                {value.name}
              </h3>
              <p>{value.description}</p>
            </LegalCard>
          ))}
        </div>
      </div>

      {/* Stats */}
      <LegalCard delay={0.8}>
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-2xl font-bold" style={{ color: 'var(--accent-primary)' }}>
            {t("legal.about.stats.title")}
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {t("legal.about.stats.items", { returnObjects: true }).map((stat: any, i: number) => (
            <div key={i} className="text-center">
              <div className="text-3xl font-bold mb-2" style={{ color: 'var(--accent-primary)' }}>
                {stat.value}
              </div>
              <div className="text-sm opacity-70">{stat.label}</div>
            </div>
          ))}
        </div>
      </LegalCard>

      {/* Équipe */}
      <LegalCard delay={0.9}>
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--accent-primary)' }}>
          {t("legal.about.team.title")}
        </h2>
        <div className="flex items-start gap-6">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'rgba(255, 195, 39, 0.1)' }}
          >
            <Users className="w-10 h-10" style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div>
            <h3 className="text-xl font-semibold">{t("legal.about.team.founder.name")}</h3>
            <p className="mb-3" style={{ color: 'var(--accent-primary)' }}>
              {t("legal.about.team.founder.role")}
            </p>
            <p className="opacity-80">{t("legal.about.team.founder.bio")}</p>
          </div>
        </div>
      </LegalCard>

      {/* CTA Contact */}
      <LegalCard variant="highlight" delay={1.0}>
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--accent-primary)' }}>
            {t("legal.about.contact_cta.title")}
          </h2>
          <Button className="gold-gradient" asChild>
            <Link to="/support">{t("legal.about.contact_cta.button")}</Link>
          </Button>
        </div>
      </LegalCard>
    </LegalPageLayout>
  );
}
