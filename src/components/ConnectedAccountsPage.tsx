import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Instagram, Youtube, Twitter, MessageCircle, Send, CheckCircle2, XCircle, RefreshCw, Plus } from "lucide-react";
import { supabase } from "../lib/supabase";
import { oauthManager } from "../services/oauth/OAuthManager";

interface SocialAccount {
  id: number;
  platform: string;
  username: string;
  icon: any;
  connected: boolean;
  followers: string;
  color: string;
  dbId?: string;
}

const socialAccounts: SocialAccount[] = [
  { id: 1, platform: "Instagram", username: "", icon: Instagram, connected: false, followers: "0", color: "#d4af37" },
  { id: 2, platform: "TikTok", username: "", icon: MessageCircle, connected: false, followers: "0", color: "#ffd700" },
  { id: 3, platform: "YouTube", username: "", icon: Youtube, connected: false, followers: "0", color: "#b8860b" },
  { id: 4, platform: "X (Twitter)", username: "", icon: Twitter, connected: false, followers: "0", color: "#9d8044" },
  { id: 5, platform: "Telegram", username: "", icon: Send, connected: false, followers: "0", color: "#f5e6c8" },
];

export function ConnectedAccountsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>(socialAccounts);
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<SocialAccount | null>(null);
  const [username, setUsername] = useState("");

  // Load connections from Supabase on mount
  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        console.warn('Supabase not configured, using local state only');
        setAccounts(socialAccounts);
        return;
      }

      const { data, error } = await supabase
        .from('social_connections')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading connections:', error);
        // Fallback to template accounts if error
        setAccounts(socialAccounts);
        return;
      }

      // Merge Supabase data with template accounts
      const updatedAccounts = socialAccounts.map(template => {
        const connection = data?.find(c => c.platform === template.platform);
        if (connection) {
          return {
            ...template,
            connected: connection.connected,
            username: connection.username || '',
            followers: connection.followers_count || '0',
            dbId: connection.id,
          };
        }
        return template;
      });

      setAccounts(updatedAccounts);
    } catch (err) {
      console.error('Error in loadConnections:', err);
      // Fallback to template accounts
      setAccounts(socialAccounts);
    }
  };

  const handleConnect = async () => {
    if (!selectedAccount || !username.trim()) {
      return;
    }

    setLoading({ ...loading, [selectedAccount.id]: true });

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey) {
        // Insert or update connection - check if exists first
        const { data: existing } = await supabase
          .from('social_connections')
          .select('id')
          .eq('platform', selectedAccount.platform)
          .single();

        let error;
        if (existing) {
          // Update existing
          const { error: updateError } = await supabase
            .from('social_connections')
            .update({
              username: username.trim(),
              connected: true,
              followers_count: '0',
              last_sync_at: new Date().toISOString(),
            })
            .eq('platform', selectedAccount.platform);
          error = updateError;
        } else {
          // Insert new
          const { error: insertError } = await supabase
            .from('social_connections')
            .insert({
              platform: selectedAccount.platform,
              username: username.trim(),
              connected: true,
              followers_count: '0',
              last_sync_at: new Date().toISOString(),
            });
          error = insertError;
        }

        if (error) {
          console.error('Error connecting account:', error);
          alert('Erreur lors de la connexion. Veuillez réessayer.');
        } else {
          await loadConnections();
          alert(`${selectedAccount.platform} connecté avec succès !`);
          setDialogOpen(false);
          setUsername("");
          setSelectedAccount(null);
        }
      } else {
        // Local state only (demo mode)
        const updatedAccounts = accounts.map(acc => 
          acc.id === selectedAccount.id 
            ? { ...acc, connected: true, username: username.trim() }
            : acc
        );
        setAccounts(updatedAccounts);
        alert(`${selectedAccount.platform} connecté avec succès ! (Mode démo)`);
        setDialogOpen(false);
        setUsername("");
        setSelectedAccount(null);
      }
    } catch (err) {
      console.error('Error in handleConnect:', err);
      alert('Une erreur est survenue.');
    } finally {
      setLoading({ ...loading, [selectedAccount.id]: false });
    }
  };

  const openConnectDialog = (account: SocialAccount) => {
    console.log('Opening dialog for:', account.platform);
    console.log('Current dialogOpen state:', dialogOpen);
    setSelectedAccount(account);
    setDialogOpen(true);
    console.log('Dialog state updated, dialogOpen should now be true');
    // Force a re-render after state update
    setTimeout(() => {
      console.log('After timeout, dialogOpen should be:', true);
    }, 0);
  };

  const handleDisconnect = async (account: SocialAccount) => {
    if (!confirm(`Êtes-vous sûr de vouloir déconnecter ${account.platform} ?`)) {
      return;
    }

    setLoading({ ...loading, [account.id]: true });

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      // If Supabase is configured, delete from database
      if (supabaseUrl && supabaseKey) {
        const { error } = await supabase
          .from('social_connections')
          .delete()
          .eq('platform', account.platform);

        if (error) {
          console.error('Error disconnecting account:', error);
          alert('Erreur lors de la déconnexion.');
        } else {
          await loadConnections();
          alert(`${account.platform} déconnecté avec succès !`);
        }
      } else {
        // Local state only (demo mode)
        const updatedAccounts = accounts.map(acc => 
          acc.id === account.id 
            ? { ...acc, connected: false, username: '' }
            : acc
        );
        setAccounts(updatedAccounts);
        alert(`${account.platform} déconnecté avec succès ! (Mode démo)`);
      }
    } catch (err) {
      console.error('Error in handleDisconnect:', err);
      alert('Une erreur est survenue.');
    } finally {
      setLoading({ ...loading, [account.id]: false });
    }
  };

  const handleRefresh = async (account: SocialAccount) => {
    setLoading({ ...loading, [account.id]: true });

    try {
      const { error } = await supabase
        .from('social_connections')
        .update({ last_sync_at: new Date().toISOString() })
        .eq('platform', account.platform);

      if (error) {
        console.error('Error refreshing account:', error);
        alert('Erreur lors de l\'actualisation.');
      } else {
        await loadConnections();
      }
    } catch (err) {
      console.error('Error in handleRefresh:', err);
    } finally {
      setLoading({ ...loading, [account.id]: false });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-gold-gradient mb-2">Comptes Connectés</h1>
          <p className="text-muted-foreground">Gérez vos connexions aux réseaux sociaux</p>
        </div>
        <Button className="gold-gradient hover:gold-glow">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un compte
        </Button>
      </motion.div>

      <div className="space-y-4">
        {accounts.map((account, index) => {
          const Icon = account.icon;
          const isLoading = loading[account.id];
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
                          Connecté
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                          <XCircle className="w-3 h-3 mr-1" />
                          Déconnecté
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{account.username}</p>
                    {account.connected && (
                      <p className="text-sm text-gold mt-1">{account.followers} abonnés</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {account.connected ? (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-gold/30 hover:bg-gold/10"
                          onClick={() => handleRefresh(account)}
                          disabled={isLoading}
                        >
                          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                          Actualiser
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-red-500/30 hover:bg-red-500/10 text-red-400"
                          onClick={() => handleDisconnect(account)}
                          disabled={isLoading}
                        >
                          Déconnecter
                        </Button>
                      </>
                    ) : (
                      <Button 
                        className="gold-gradient hover:gold-glow"
                        onClick={() => openConnectDialog(account)}
                      >
                        Connecter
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
                        <p className="text-muted-foreground mb-1">Dernière connexion</p>
                        <p>Il y a 2 heures</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Publications</p>
                        <p>{Math.floor(Math.random() * 100 + 50)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Statut API</p>
                        <p className="text-green-400">Active</p>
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
          <h3 className="text-gold mb-3">💡 Besoin d'aide ?</h3>
          <p className="text-muted-foreground mb-4">
            Pour connecter un nouveau compte, assurez-vous d'avoir les autorisations nécessaires et suivez les instructions d'authentification OAuth.
          </p>
          <Button variant="outline" className="border-gold/30 hover:bg-gold/10">
            Voir la documentation
          </Button>
        </Card>
      </motion.div>

      {/* Connection Dialog */}
      {dialogOpen && selectedAccount && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-gold-gradient">
                Connecter {selectedAccount.platform}
              </DialogTitle>
              <DialogDescription>
                Entrez votre nom d'utilisateur pour {selectedAccount.platform}
              </DialogDescription>
            </DialogHeader>
          <div className="py-4 space-y-4">
            {selectedAccount && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/10">
                {(() => {
                  const Icon = selectedAccount.icon;
                  return <Icon className="w-6 h-6" style={{ color: selectedAccount.color }} />;
                })()}
                <div>
                  <p className="font-medium">{selectedAccount.platform}</p>
                  <p className="text-sm text-muted-foreground">Préparez-vous à vous connecter</p>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium">
                Nom d'utilisateur
              </label>
              <Input
                id="username"
                placeholder={`@votre_nom_${selectedAccount?.platform.toLowerCase()}`}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && username.trim()) {
                    handleConnect();
                  }
                }}
                className="focus:border-gold focus:ring-gold/50"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDialogOpen(false);
                setUsername("");
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={handleConnect}
              disabled={!username.trim() || loading[selectedAccount?.id || 0]}
              className="gold-gradient hover:gold-glow"
            >
              {loading[selectedAccount?.id || 0] ? 'Connexion...' : 'Connecter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      )}
    </div>
  );
}
