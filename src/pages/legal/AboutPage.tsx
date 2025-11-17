import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Card } from "../../components/ui/card";
import { Target, Eye, Globe, Code, Heart, Users, TrendingUp, Sparkles } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Link } from "react-router-dom";

export function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gold/10 via-gold/5 to-transparent border-b border-gold/20 py-16"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-10 h-10 text-gold" />
            <h1 className="text-gold-gradient">{t("legal.about.title")}</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {t("legal.about.subtitle")}
          </p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Mission */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-8 card-luxury mb-8">
            <div className="flex items-start gap-4">
              <Target className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.about.mission.title")}</h2>
                <p className="text-foreground/90 leading-relaxed">{t("legal.about.mission.content")}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Vision */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="p-8 card-luxury mb-8">
            <div className="flex items-start gap-4">
              <Eye className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.about.vision.title")}</h2>
                <p className="text-foreground/90 leading-relaxed">{t("legal.about.vision.content")}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* 12 Plateformes */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="p-8 card-luxury mb-8">
            <div className="flex items-start gap-4">
              <Globe className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.about.platforms.title")}</h2>
                <p className="text-foreground/90 mb-6">{t("legal.about.platforms.intro")}</p>
                <ul className="grid md:grid-cols-2 gap-3">
                  {t("legal.about.platforms.list", { returnObjects: true }).map((platform: string, i: number) => (
                    <li key={i} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gold rounded-full"></div>
                      <span className="text-foreground/80">{platform}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Fonctionnalités */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="p-8 card-luxury mb-8">
            <h2 className="text-2xl font-bold text-gold mb-6">{t("legal.about.features.title")}</h2>
            <ul className="grid md:grid-cols-2 gap-3">
              {t("legal.about.features.items", { returnObjects: true }).map((feature: string, i: number) => (
                <li key={i} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gold rounded-full"></div>
                  <span className="text-foreground/80">{feature}</span>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>

        {/* Stack Technique */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="p-8 card-luxury mb-8">
            <div className="flex items-start gap-4">
              <Code className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-6">{t("legal.about.technology.title")}</h2>
                <ul className="space-y-3">
                  {t("legal.about.technology.stack", { returnObjects: true }).map((tech: string, i: number) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-gold rounded-full"></div>
                      <span className="text-foreground/80">{tech}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Public Cible */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="p-8 card-luxury mb-8">
            <div className="flex items-start gap-4">
              <Users className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div className="w-full">
                <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.about.target_audience.title")}</h2>
                <p className="text-foreground/90 mb-4">{t("legal.about.target_audience.intro")}</p>
                <ul className="space-y-3">
                  {t("legal.about.target_audience.groups", { returnObjects: true }).map((group: string, i: number) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-gold rounded-full"></div>
                      <span className="text-foreground/80">{group}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Valeurs - Grid 2x2 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <h2 className="text-2xl font-bold text-gold mb-6 flex items-center gap-2">
            <Heart className="w-6 h-6" />
            {t("legal.about.values.title")}
          </h2>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {t("legal.about.values.items", { returnObjects: true }).map((value: any, i: number) => (
              <Card key={i} className="p-6 card-luxury">
                <h3 className="text-lg font-semibold text-gold mb-2">{value.name}</h3>
                <p className="text-foreground/80">{value.description}</p>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <Card className="p-8 card-luxury mb-8">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-6 h-6 text-gold" />
              <h2 className="text-2xl font-bold text-gold">{t("legal.about.stats.title")}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {t("legal.about.stats.items", { returnObjects: true }).map((stat: any, i: number) => (
                <div key={i} className="text-center">
                  <div className="text-3xl font-bold text-gold mb-2">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Équipe */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <Card className="p-8 card-luxury mb-8">
            <h2 className="text-2xl font-bold text-gold mb-6">{t("legal.about.team.title")}</h2>
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-gold/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Users className="w-10 h-10 text-gold" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">{t("legal.about.team.founder.name")}</h3>
                <p className="text-gold mb-3">{t("legal.about.team.founder.role")}</p>
                <p className="text-foreground/80">{t("legal.about.team.founder.bio")}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* CTA Contact */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }}>
          <Card className="p-8 card-luxury bg-gradient-to-br from-gold/5 to-transparent border-gold/30 text-center">
            <h2 className="text-2xl font-bold text-gold mb-4">{t("legal.about.contact_cta.title")}</h2>
            <Button className="gold-gradient" asChild>
              <Link to="/support">{t("legal.about.contact_cta.button")}</Link>
            </Button>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
