import { motion } from "motion/react";
import { PenSquare, Folder, Image, BarChart3, Search, Calendar } from "lucide-react";

const features = [
  {
    icon: PenSquare,
    title: "Publiez partout en un clic",
    description:
      "Créez votre contenu une fois et publiez-le simultanément sur Instagram, TikTok, YouTube, Twitter, Facebook, LinkedIn et 7 autres plateformes.",
    stat: "12 plateformes connectées",
  },
  {
    icon: Folder,
    title: "Organisez par projets",
    description:
      "Créez des projets thématiques (ex: Parfums, Sport, Mode) et associez vos comptes sociaux. Publiez uniquement sur les réseaux du projet sélectionné.",
    stat: "Projets illimités",
  },
  {
    icon: Image,
    title: "Gérez tous vos médias",
    description:
      "Téléchargez, organisez et réutilisez vos images et vidéos. Optimisation automatique pour chaque plateforme.",
    stat: "Stockage illimité",
  },
  {
    icon: BarChart3,
    title: "Suivez vos performances",
    description:
      "KPIs en temps réel : engagement, portée, impressions, followers. Graphiques détaillés par plateforme et par projet.",
    stat: "Analytics avancés",
  },
  {
    icon: Search,
    title: "Trouvez les bons mots-clés",
    description:
      "Analysez les tendances et optimisez vos publications pour maximiser la visibilité.",
    stat: "Base de données complète",
  },
  {
    icon: Calendar,
    title: "Planifiez à l'avance",
    description:
      "Programmez vos publications pour le meilleur moment. Automatisation complète.",
    stat: "Calendrier intelligent",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#d4af37]/5 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="mb-4 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
            Tout ce dont vous avez besoin pour dominer les réseaux sociaux
          </h2>
          <p className="text-[#F5F5F7]/70 max-w-2xl mx-auto">
            Une plateforme complète pour gérer, publier et analyser vos contenus sur tous vos réseaux sociaux
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="group relative"
              >
                <div className="relative h-full rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-8 backdrop-blur-sm transition-all hover:border-[#d4af37]/40 hover:shadow-[0_0_40px_rgba(212,175,55,0.15)]">
                  {/* Icon */}
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4af37]/20 to-[#FFD700]/20 transition-shadow group-hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]">
                    <Icon className="h-7 w-7 text-[#d4af37]" />
                  </div>

                  {/* Content */}
                  <h3 className="mb-3 text-[#F5F5F7]">{feature.title}</h3>
                  <p className="mb-4 text-sm text-[#F5F5F7]/70">
                    {feature.description}
                  </p>

                  {/* Stat Badge */}
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#d4af37] shadow-[0_0_6px_rgba(212,175,55,0.8)]" />
                    <span className="text-xs text-[#d4af37]">{feature.stat}</span>
                  </div>

                  {/* Glow Effect */}
                  <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-[#d4af37]/0 to-[#d4af37]/5 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
