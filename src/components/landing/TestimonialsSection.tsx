import { motion } from "motion/react";
import { Quote, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";

export function TestimonialsSection() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const testimonials = t("landing.testimonials.items", { returnObjects: true }) as Array<{
    name: string;
    role: string;
    company: string;
    text: string;
  }>;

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
          <h2
            className="mb-4"
            style={{
              color: theme === 'light' ? '#d19c05' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
            }}
          >
            {t("landing.testimonials.title")}
          </h2>
          <p style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)' }}>
            {t("landing.testimonials_intro")}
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
              <div
                className="relative h-full rounded-2xl border p-8 transition-all"
                style={{
                  border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
                  backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.65)' : 'rgba(19, 19, 26, 0.5)',
                  backdropFilter: 'blur(12px)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(255, 195, 39, 0.5)' : 'rgba(212, 175, 55, 0.4)';
                  e.currentTarget.style.boxShadow = '0 0 40px rgba(212, 175, 55, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(255, 195, 39, 0.3)' : 'rgba(212, 175, 55, 0.2)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Quote Icon */}
                <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20 transition-all group-hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                  <Quote className="h-6 w-6 text-[#d4af37]" />
                </div>

                {/* Rating */}
                <div className="mb-4 flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 text-[#d4af37]"
                      fill="#d4af37"
                    />
                  ))}
                </div>

                {/* Testimonial */}
                <p
                  className="mb-6 text-sm leading-relaxed"
                  style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)' }}
                >
                  "{testimonial.text}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                    <span className="text-sm text-[#0A0A0F]">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: theme === 'light' ? '#111111' : '#F5F5F7' }}
                    >
                      {testimonial.name}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.5)' }}
                    >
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
