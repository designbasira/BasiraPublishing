import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Mail, Phone, Send, CheckCircle, Building } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { useState } from "react";
import { toast } from "sonner";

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
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gold/10 via-gold/5 to-transparent border-b border-gold/20 py-16"
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <Mail className="w-10 h-10 text-gold" />
            <h1 className="text-gold-gradient">{t("legal.support.title")}</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {t("legal.support.subtitle")}
          </p>
        </div>
      </motion.div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Email Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 card-luxury h-full">
              <div className="flex items-start gap-4">
                <div className="bg-gold/10 p-3 rounded-lg">
                  <Mail className="w-6 h-6 text-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {t("legal.support.contact_methods.email.title")}
                  </h3>
                  <p className="text-foreground/90 font-medium mb-2">
                    {COMPANY_INFO.contact.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("legal.support.contact_methods.email.response")}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Phone Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 card-luxury h-full">
              <div className="flex items-start gap-4">
                <div className="bg-gold/10 p-3 rounded-lg">
                  <Phone className="w-6 h-6 text-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {t("legal.support.contact_methods.phone.title")}
                  </h3>
                  <p className="text-foreground/90 font-medium mb-2">
                    {COMPANY_INFO.contact.phone}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t("legal.support.contact_methods.phone.hours")}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-8 card-luxury">
            <h2 className="text-2xl font-bold text-gold mb-6 flex items-center gap-2">
              <Send className="w-6 h-6" />
              {t("legal.support.form.title")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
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
                  <label className="block text-sm font-medium text-foreground mb-2">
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
                <label className="block text-sm font-medium text-foreground mb-2">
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
                <label className="block text-sm font-medium text-foreground mb-2">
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
          </Card>
        </motion.div>

        {/* Company Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <Card className="p-8 card-luxury bg-gradient-to-br from-gold/5 to-transparent border-gold/30">
            <div className="flex items-start gap-4">
              <Building className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold text-gold mb-4">
                  {t("legal.support.company_info.title")}
                </h2>
                <div className="space-y-2 text-foreground/80">
                  <p className="font-semibold">{t("legal.support.company_info.company")}</p>
                  <p>{t("legal.support.company_info.address")}</p>
                  <p>{t("legal.support.company_info.business_number")}</p>
                  <p>{t("legal.support.company_info.representative")}</p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
