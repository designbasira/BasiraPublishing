import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { User, Bell, Shield, CreditCard, Users, Key, Moon, Sun } from "lucide-react";

export function SettingsPage() {
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-gold-gradient mb-2">Paramètres</h1>
        <p className="text-muted-foreground">Gérez vos préférences et votre compte</p>
      </motion.div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="profile" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold">
            <User className="w-4 h-4 mr-2" />
            Profil
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold">
            <Shield className="w-4 h-4 mr-2" />
            Sécurité
          </TabsTrigger>
          <TabsTrigger value="billing" className="data-[state=active]:bg-gold/10 data-[state=active]:text-gold">
            <CreditCard className="w-4 h-4 mr-2" />
            Abonnement
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold">Informations du Profil</h3>
              
              <div className="flex items-center gap-6 mb-6">
                <Avatar className="w-24 h-24 border-2 border-gold">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-gold/20 text-gold">MC</AvatarFallback>
                </Avatar>
                <div>
                  <Button className="gold-gradient hover:gold-glow mb-2">
                    Changer la photo
                  </Button>
                  <p className="text-sm text-muted-foreground">JPG, PNG ou GIF. Max 5MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input id="firstName" defaultValue="John" className="bg-secondary/50 border-border mt-2" />
                </div>
                <div>
                  <Label htmlFor="lastName">Nom</Label>
                  <Input id="lastName" defaultValue="Doe" className="bg-secondary/50 border-border mt-2" />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" defaultValue="john.doe@example.com" className="bg-secondary/50 border-border mt-2" />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="company">Entreprise</Label>
                  <Input id="company" defaultValue="My Company" className="bg-secondary/50 border-border mt-2" />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" className="border-gold/30">Annuler</Button>
                <Button className="gold-gradient hover:gold-glow">Enregistrer</Button>
              </div>
            </Card>

            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold">Préférences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4>Mode sombre</h4>
                    <p className="text-sm text-muted-foreground">Activer le thème sombre</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4>Langue</h4>
                    <p className="text-sm text-muted-foreground">Choisir la langue de l'interface</p>
                  </div>
                  <select className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground">
                    <option>Français</option>
                    <option>English</option>
                    <option>Español</option>
                  </select>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold">Préférences de Notifications</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="mb-4">Notifications par Email</h4>
                  <div className="space-y-3">
                    {[
                      "Publications programmées",
                      "Nouveaux commentaires",
                      "Mentions sur les réseaux",
                      "Rapports hebdomadaires",
                      "Mises à jour de l'application"
                    ].map((item) => (
                      <div key={item} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                        <span>{item}</span>
                        <Switch defaultChecked />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="mb-4">Notifications Push</h4>
                  <div className="space-y-3">
                    {[
                      "Alertes en temps réel",
                      "Statistiques importantes",
                      "Rappels de publication"
                    ].map((item) => (
                      <div key={item} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                        <span>{item}</span>
                        <Switch defaultChecked />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold">Changer le Mot de Passe</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                  <Input id="currentPassword" type="password" className="bg-secondary/50 border-border mt-2" />
                </div>
                <div>
                  <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                  <Input id="newPassword" type="password" className="bg-secondary/50 border-border mt-2" />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                  <Input id="confirmPassword" type="password" className="bg-secondary/50 border-border mt-2" />
                </div>
                <Button className="gold-gradient hover:gold-glow">Mettre à jour</Button>
              </div>
            </Card>

            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold">Authentification à Deux Facteurs</h3>
              <div className="flex items-center justify-between">
                <div>
                  <h4>Activer 2FA</h4>
                  <p className="text-sm text-muted-foreground">Ajouter une couche de sécurité supplémentaire</p>
                </div>
                <Switch />
              </div>
            </Card>

            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold flex items-center gap-2">
                <Key className="w-5 h-5" />
                Clés API
              </h3>
              <p className="text-muted-foreground mb-4">Gérez vos clés API pour les intégrations</p>
              <Button className="gold-gradient hover:gold-glow">Générer une nouvelle clé</Button>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="p-6 card-luxury border-gold/30 gold-glow">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-gold mb-2">Plan Premium</h3>
                  <p className="text-muted-foreground">Accès complet à toutes les fonctionnalités</p>
                </div>
                <div className="text-right">
                  <p className="text-gold-gradient">49€/mois</p>
                  <p className="text-sm text-muted-foreground">Facturation mensuelle</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1 border-gold/30">Changer de plan</Button>
                <Button className="flex-1 gold-gradient hover:gold-glow">Gérer l'abonnement</Button>
              </div>
            </Card>

            <Card className="p-6 card-luxury">
              <h3 className="mb-6 text-gold">Historique de Facturation</h3>
              <div className="space-y-3">
                {[
                  { date: "Oct 2025", amount: "49€", status: "Payé" },
                  { date: "Sep 2025", amount: "49€", status: "Payé" },
                  { date: "Août 2025", amount: "49€", status: "Payé" },
                ].map((invoice, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary/50"
                  >
                    <div>
                      <h4>{invoice.date}</h4>
                      <p className="text-sm text-muted-foreground">{invoice.status}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-gold">{invoice.amount}</span>
                      <Button variant="outline" size="sm" className="border-gold/30">
                        Télécharger
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
