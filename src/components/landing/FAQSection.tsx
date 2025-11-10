import { motion } from "motion/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

const faqs = [
  {
    question: "Comment fonctionne l'essai gratuit de 14 jours ?",
    answer:
      "Vous pouvez essayer BasiraPublishing Premium gratuitement pendant 14 jours sans fournir de carte bancaire. Vous aurez accès à toutes les fonctionnalités Premium sans aucune limitation. À la fin de la période d'essai, vous pourrez choisir de continuer avec un abonnement payant ou revenir au plan gratuit.",
  },
  {
    question: "Sur quels réseaux sociaux puis-je publier ?",
    answer:
      "BasiraPublishing vous permet de publier sur 12 plateformes différentes : Instagram, TikTok, YouTube, Twitter/X, Facebook, LinkedIn, Pinterest, Snapchat, WhatsApp, Threads, Reddit et Telegram. Nous ajoutons régulièrement de nouvelles plateformes.",
  },
  {
    question: "Comment fonctionnent les projets thématiques ?",
    answer:
      "Les projets vous permettent d'organiser vos comptes sociaux par thématique. Par exemple, vous pouvez créer un projet 'Parfums' avec vos comptes Instagram, TikTok et YouTube dédiés aux parfums, et un projet 'Sport' avec d'autres comptes. Lors de la publication, vous choisissez le projet et le contenu est publié uniquement sur les comptes associés.",
  },
  {
    question: "Puis-je annuler mon abonnement à tout moment ?",
    answer:
      "Oui, absolument. Vous pouvez annuler votre abonnement à tout moment depuis les paramètres de votre compte. Il n'y a aucun engagement de durée et aucuns frais d'annulation. Votre accès aux fonctionnalités Premium restera actif jusqu'à la fin de la période déjà payée.",
  },
  {
    question: "Les analytics sont-elles en temps réel ?",
    answer:
      "Oui, nos analytics sont mises à jour en temps réel pour la plupart des métriques. Vous pouvez suivre l'engagement, la portée, les impressions et le nombre de followers en direct. Certaines plateformes peuvent avoir un léger délai de synchronisation selon leurs API.",
  },
  {
    question: "Combien de comptes sociaux puis-je connecter ?",
    answer:
      "Avec le plan Free, vous pouvez connecter jusqu'à 3 comptes sociaux. Le plan Premium vous permet de connecter un nombre illimité de comptes sur toutes les plateformes supportées. Vous pouvez avoir plusieurs comptes par plateforme.",
  },
  {
    question: "Mes données sont-elles sécurisées ?",
    answer:
      "Absolument. Nous utilisons un chiffrement de niveau bancaire pour protéger vos données. Vos identifiants de connexion aux réseaux sociaux sont stockés de manière sécurisée et nous ne partageons jamais vos informations avec des tiers. Nous sommes conformes au RGPD.",
  },
  {
    question: "Puis-je programmer des publications à l'avance ?",
    answer:
      "Oui, la planification de posts est incluse dans le plan Premium. Vous pouvez programmer vos publications pour n'importe quelle date et heure future. Notre système publiera automatiquement votre contenu au moment choisi sur toutes les plateformes sélectionnées.",
  },
];

export function FAQSection() {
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
          <h2 className="mb-4 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
            Questions fréquentes
          </h2>
          <p className="text-[#F5F5F7]/70">
            Tout ce que vous devez savoir sur BasiraPublishing
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-6 backdrop-blur-sm"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-b border-[#d4af37]/10 last:border-0"
              >
                <AccordionTrigger className="text-left text-[#F5F5F7] hover:text-[#d4af37] transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-[#F5F5F7]/70 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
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
          <p className="text-sm text-[#F5F5F7]/70">
            Vous avez d'autres questions ?{" "}
            <a
              href="#contact"
              className="text-[#d4af37] hover:underline"
            >
              Contactez-nous
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
