import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useTranslation } from "react-i18next";
import { Instagram, Youtube, Twitter, MessageCircle, Send, CheckCircle2, XCircle, RefreshCw, Plus } from "lucide-react";

const connectedAccounts = [
  { id: 1, platform: "Instagram", username: "@mycompany", icon: Instagram, connected: true, followers: "125K", color: "#d4af37" },
  { id: 2, platform: "TikTok", username: "@mycompany_official", icon: MessageCircle, connected: true, followers: "89K", color: "#ffd700" },
  { id: 3, platform: "YouTube", username: "My Company Channel", icon: Youtube, connected: true, followers: "45K", color: "#b8860b" },
  { id: 4, platform: "X (Twitter)", username: "@mycompany", icon: Twitter, connected: false, followers: "0", color: "#9d8044" },
  { id: 5, platform: "Telegram", username: "@mycompany_news", icon: Send, connected: true, followers: "12K", color: "#f5e6c8" },
];

export function ConnectedAccountsPage() {
  const { t } = useTranslation();
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-gold-gradient mb-2">{t('dashboard.pages.accounts.title')}</h1>
          <p className="text-muted-foreground">{t('dashboard.pages.accounts.subtitle')}</p>
        </div>
        <Button className="gold-gradient hover:gold-glow">
          <Plus className="w-4 h-4 mr-2" />
          {t('dashboard.pages.accounts.add_account')}
        </Button>
      </motion.div>

      <div className="space-y-4">
        {connectedAccounts.map((account, index) => {
          const Icon = account.icon;
          return (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-6 card-luxury hover:gold-border-glow transition-all duration-300">
                <div className="flex items-center gap-6">
                  {/* Platform Icon */}
                  <div className="p-4 rounded-xl bg-accent/10" style={{ boxShadow: `0 0 20px ${account.color}20` }}>
                    <Icon className="w-8 h-8" style={{ color: account.color }} />
                  </div>

                  {/* Account Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3>{account.platform}</h3>
                      {account.connected ? (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {t('dashboard.pages.accounts.status.connected')}
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                          <XCircle className="w-3 h-3 mr-1" />
                          {t('dashboard.pages.accounts.status.disconnected')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{account.username}</p>
                    {account.connected && (
                      <p className="text-sm text-gold mt-1">{account.followers} {t('dashboard.pages.accounts.followers')}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {account.connected ? (
                      <>
                        <Button variant="outline" size="sm" className="border-gold/30 hover:bg-gold/10">
                          <RefreshCw className="w-4 h-4 mr-2" />
                          {t('dashboard.pages.accounts.actions.refresh')}
                        </Button>
                        <Button variant="outline" size="sm" className="border-red-500/30 hover:bg-red-500/10 text-red-400">
                          {t('dashboard.pages.accounts.actions.disconnect')}
                        </Button>
                      </>
                    ) : (
                      <Button className="gold-gradient hover:gold-glow">
                        {t('dashboard.pages.accounts.actions.connect')}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Additional Info for Connected Accounts */}
                {account.connected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 pt-4 border-t border-border"
                  >
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">{t('dashboard.pages.accounts.info.last_connection')}</p>
                        <p>{t('dashboard.pages.accounts.info.ago', { count: 2, unit: t('dashboard.pages.accounts.info.hours') })}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">{t('dashboard.pages.accounts.info.posts')}</p>
                        <p>{Math.floor(Math.random() * 100 + 50)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">{t('dashboard.pages.accounts.info.api_status')}</p>
                        <p className="text-green-400">{t('dashboard.pages.accounts.info.active')}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Help Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8"
      >
        <Card className="p-6 card-luxury border-gold/20">
          <h3 className="text-gold mb-3">{t('dashboard.pages.accounts.help.title')}</h3>
          <p className="text-muted-foreground mb-4">
            {t('dashboard.pages.accounts.help.description')}
          </p>
          <Button variant="outline" className="border-gold/30 hover:bg-gold/10">
            {t('dashboard.pages.accounts.help.button')}
          </Button>
        </Card>
      </motion.div>
    </div>
  );
}
