import { motion } from "motion/react";
import { Quote, Star } from "lucide-react";

const testimonials = [
  {
    name: "Marie Dupont",
    role: "Directrice Marketing",
    company: "Parfums Élégance",
    image: "MD",
    testimonial:
      "BasiraPublishing a transformé notre façon de gérer les réseaux sociaux. Nous économisons 15 heures par semaine et notre engagement a augmenté de 45% !",
    rating: 5,
  },
  {
    name: "Thomas Martin",
    role: "Content Creator",
    company: "Fitness Pro",
    image: "TM",
    testimonial:
      "L'organisation par projets est géniale. Je gère mes différentes marques facilement et je publie sur tous mes comptes en quelques clics. Un vrai gain de temps !",
    rating: 5,
  },
  {
    name: "Sophie Laurent",
    role: "CEO",
    company: "Mode & Style",
    image: "SL",
    testimonial:
      "Les analytics sont incroyables. Je peux enfin voir quelles publications fonctionnent le mieux sur chaque plateforme et ajuster ma stratégie en conséquence.",
    rating: 5,
  },
];

export function TestimonialsSection() {
  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute left-1/4 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-[#d4af37]/5 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="mb-4 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
            Ils nous font confiance
          </h2>
          <p className="text-[#F5F5F7]/70">
            Découvrez ce que nos clients disent de BasiraPublishing
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group relative"
            >
              <div className="relative h-full rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-8 backdrop-blur-sm transition-all hover:border-[#d4af37]/40 hover:shadow-[0_0_40px_rgba(212,175,55,0.15)]">
                {/* Quote Icon */}
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20 transition-all group-hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                  <Quote className="h-6 w-6 text-[#d4af37]" />
                </div>

                {/* Rating */}
                <div className="mb-4 flex gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 text-[#d4af37]"
                      fill="#d4af37"
                    />
                  ))}
                </div>

                {/* Testimonial */}
                <p className="mb-6 text-sm text-[#F5F5F7]/70 leading-relaxed">
                  "{testimonial.testimonial}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                    <span className="text-sm text-[#0A0A0F]">
                      {testimonial.image}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-[#F5F5F7]">{testimonial.name}</p>
                    <p className="text-xs text-[#F5F5F7]/50">
                      {testimonial.role} • {testimonial.company}
                    </p>
                  </div>
                </div>

                {/* Glow Effect */}
                <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-[#d4af37]/0 to-[#d4af37]/5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
