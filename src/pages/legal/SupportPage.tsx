import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Mail, Phone, Send, Building } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { useState } from "react";
import { toast } from "sonner";
import { LegalPageLayout, LegalCard } from "../../components/legal/LegalPageLayout";

export function SupportPage() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulation d'envoi (à remplacer par un vrai endpoint)
    setTimeout(() => {
      toast.success(t("legal.support.form.success"));
      setFormData({ name: "", email: "", subject: "", message: "" });
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <LegalPageLayout
      title={t("legal.support.title")}
      subtitle={t("legal.support.subtitle")}
      icon={Mail}
    >
      {/* Contact Cards Grid */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Email Contact */}
        <LegalCard delay={0.1}>
          <div className="flex items-start gap-4">
            <div
              className="p-3 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 195, 39, 0.1)' }}
            >
              <Mail className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">
                {t("legal.support.contact_methods.email.title")}
              </h3>
              <p className="font-medium mb-2">
                {COMPANY_INFO.contact.email}
              </p>
              <p className="text-sm opacity-70">
                {t("legal.support.contact_methods.email.response")}
              </p>
            </div>
          </div>
        </LegalCard>

        {/* Phone Contact */}
        <LegalCard delay={0.2}>
          <div className="flex items-start gap-4">
            <div
              className="p-3 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 195, 39, 0.1)' }}
            >
              <Phone className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">
                {t("legal.support.contact_methods.phone.title")}
              </h3>
              <p className="font-medium mb-2">
                {COMPANY_INFO.contact.phone}
              </p>
              <p className="text-sm opacity-70">
                {t("legal.support.contact_methods.phone.hours")}
              </p>
            </div>
          </div>
        </LegalCard>
      </div>

      {/* Contact Form */}
      <LegalCard delay={0.3}>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2" style={{ color: 'var(--accent-primary)' }}>
          <Send className="w-6 h-6" />
          {t("legal.support.form.title")}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("legal.support.form.name")}
              </label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                {t("legal.support.form.email")}
              </label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              {t("legal.support.form.subject")}
            </label>
            <Input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              {t("legal.support.form.message")}
            </label>
            <Textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              required
              rows={6}
              className="w-full resize-none"
            />
          </div>
          <Button
            type="submit"
            className="gold-gradient w-full md:w-auto"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Send className="w-4 h-4 mr-2 animate-pulse" />
                {t("legal.support.form.sending")}
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                {t("legal.support.form.send")}
              </>
            )}
          </Button>
        </form>
      </LegalCard>

      {/* Company Info */}
      <LegalCard variant="highlight" icon={Building} title={t("legal.support.company_info.title")} delay={0.4}>
        <div className="space-y-2 opacity-80">
          <p className="font-semibold">{t("legal.support.company_info.company")}</p>
          <p>{t("legal.support.company_info.address")}</p>
          <p>{t("legal.support.company_info.business_number")}</p>
          <p>{t("legal.support.company_info.representative")}</p>
        </div>
      </LegalCard>
    </LegalPageLayout>
  );
}
