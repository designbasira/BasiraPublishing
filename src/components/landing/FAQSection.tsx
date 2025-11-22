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
              color: theme === 'light' ? '#d19c05' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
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
          className="rounded-2xl border p-6"
          style={{
            border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
            backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.65)' : 'rgba(19, 19, 26, 0.5)',
            backdropFilter: 'blur(12px)',
          }}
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
                      color: theme === 'light' ? '#111111' : '#F5F5F7',
                    }}
                  >
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent
                    className="text-sm leading-relaxed"
                    style={{
                      color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)',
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
