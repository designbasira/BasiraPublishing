import { motion } from "motion/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";

export function FAQSection() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const faqs = t("landing.faq.items", { returnObjects: true }) as Array<{
    question: string;
    answer: string;
  }>;

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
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
              color: theme === 'light' ? '#111111' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#111111' : 'transparent',
            }}
          >
            {t("landing.faq.title")}
          </h2>
          <p style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)' }}>
            {t("landing.faq.subtitle")}
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-6 backdrop-blur-sm"
        >
          <Accordion type="single" collapsible className="space-y-0">
            {faqs.map((faq, index) => (
              <>
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border-0 py-4"
                  style={{
                    borderBottom: index < faqs.length - 1 && theme === 'light' ? '2px solid #ffffff' : index < faqs.length - 1 ? '1px solid rgba(212, 175, 55, 0.1)' : 'none',
                  }}
                >
                  <AccordionTrigger
                    className="text-left transition-colors"
                    style={{
                      color: theme === 'light' ? '#ffc327' : '#F5F5F7',
                      textShadow: theme === 'light' ? '0 1px 2px rgba(0, 0, 0, 0.2)' : 'none',
                    }}
                  >
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent
                    className="text-sm leading-relaxed"
                    style={{
                      color: theme === 'light' ? '#ffffff' : 'rgba(245, 245, 247, 0.7)',
                      textShadow: theme === 'light' ? '0 1px 3px rgba(0, 0, 0, 0.3), 0 0 8px rgba(0, 0, 0, 0.2)' : 'none',
                    }}
                  >
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </>
            ))}
          </Accordion>
        </motion.div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p
            className="text-sm"
            style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)' }}
          >
            {t("landing.faq.contact_prefix")}{" "}
            <a
              href="#contact"
              className="text-[#d4af37] hover:underline"
            >
              {t("landing.faq.contact_link")}
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
