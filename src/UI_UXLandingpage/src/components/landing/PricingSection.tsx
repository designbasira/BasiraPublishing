import { motion } from "motion/react";
import { Check, Star, Clock } from "lucide-react";
import { Button } from "../ui/button";

interface PricingSectionProps {
  onOpenAuthModal: (mode: "login" | "signup") => void;
}

const plans = [
  {
    name: "Free",
    price: "0€",
    period: "/mois",
    description: "Parfait pour commencer",
    features: [
      "1 projet",
      "3 comptes sociaux",
      "10 publications/mois",
      "Analytics de base",
    ],
    cta: "Commencer gratuitement",
    highlighted: false,
  },
  {
    name: "Premium",
    price: "49€",
    period: "/mois",
    description: "Le plus populaire",
    badge: "Le plus populaire",
    features: [
      "Projets illimités",
      "Comptes sociaux illimités",
      "Publications illimitées",
      "Analytics avancés",
      "Planification de posts",
      "Recherche de mots-clés",
      "Support prioritaire",
      "API access",
    ],
    cta: "Essayer Premium",
    highlighted: true,
    stat: "Économisez 20h/mois",
  },
  {
    name: "Enterprise",
    price: "Sur mesure",
    period: "",
    description: "Pour les grandes équipes",
    features: [
      "Tout du Premium",
      "Gestion d'équipe",
      "White-label",
      "Support dédié",
      "Intégrations personnalisées",
      "Formation sur mesure",
    ],
    cta: "Nous contacter",
    highlighted: false,
  },
];

export function PricingSection({ onOpenAuthModal }: PricingSectionProps) {
  return (
    <section id="pricing" className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#d4af37]/5 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="mb-4 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
            Choisissez le plan qui vous convient
          </h2>
          <p className="text-[#F5F5F7]/70">
            Aucune carte bancaire requise • Annulation à tout moment
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className={`relative rounded-3xl border p-8 backdrop-blur-sm transition-all ${
                plan.highlighted
                  ? "border-[#d4af37] bg-gradient-to-b from-[#d4af37]/10 to-[#13131A]/50 shadow-[0_0_60px_rgba(212,175,55,0.3)] scale-105 md:scale-110"
                  : "border-[#d4af37]/20 bg-[#13131A]/50 hover:border-[#d4af37]/40"
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-4 py-1.5 shadow-[0_0_20px_rgba(212,175,55,0.6)]">
                    <Star className="h-3 w-3 text-[#0A0A0F]" fill="#0A0A0F" />
                    <span className="text-xs text-[#0A0A0F]">{plan.badge}</span>
                  </div>
                </div>
              )}

              {/* Header */}
              <div className="mb-6">
                <h3 className="mb-2 text-[#F5F5F7]">{plan.name}</h3>
                <p className="text-sm text-[#F5F5F7]/70">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span
                    className={`${
                      plan.highlighted
                        ? "bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent"
                        : "text-[#F5F5F7]"
                    }`}
                  >
                    {plan.price}
                  </span>
                  <span className="text-sm text-[#F5F5F7]/50">{plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <ul className="mb-8 space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${
                        plan.highlighted ? "bg-[#d4af37]" : "bg-[#d4af37]/20"
                      }`}
                    >
                      <Check className={`h-3 w-3 ${plan.highlighted ? "text-[#0A0A0F]" : "text-[#d4af37]"}`} />
                    </div>
                    <span className="text-sm text-[#F5F5F7]/70">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Stat */}
              {plan.stat && (
                <div className="mb-6 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 p-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#d4af37]" />
                    <span className="text-sm text-[#d4af37]">{plan.stat}</span>
                  </div>
                </div>
              )}

              {/* CTA */}
              <Button
                onClick={() => onOpenAuthModal("signup")}
                className={`w-full ${
                  plan.highlighted
                    ? "bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F] hover:shadow-[0_0_40px_rgba(212,175,55,0.8)]"
                    : "border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37]/10"
                }`}
                variant={plan.highlighted ? "default" : "outline"}
                size="lg"
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24"
        >
          <h3 className="mb-12 text-center bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
            Pourquoi choisir BasiraPublishing Premium ?
          </h3>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: "Économisez 20 heures par mois",
                description: "Automatisez vos publications et concentrez-vous sur la création",
              },
              {
                icon: Star,
                title: "Multipliez votre audience par 12",
                description: "Touchez 12 plateformes simultanément avec une seule publication",
              },
              {
                icon: Check,
                title: "Organisation parfaite",
                description: "Gérez plusieurs projets sans confusion avec notre système de projets",
              },
            ].map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-6 backdrop-blur-sm"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20">
                    <Icon className="h-6 w-6 text-[#d4af37]" />
                  </div>
                  <h4 className="mb-2 text-[#F5F5F7]">{benefit.title}</h4>
                  <p className="text-sm text-[#F5F5F7]/70">{benefit.description}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
