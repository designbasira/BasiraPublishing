/**
 * Page d'Instructions de Suppression des Données
 * Requise par Facebook pour l'approbation de l'application
 */

import { Trash2, Shield, CheckCircle } from 'lucide-react';

export function DataDeletionPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto bg-card rounded-lg border border-border p-8">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-gold" />
          <h1 className="text-3xl font-bold">Suppression des Données Utilisateur</h1>
        </div>

        <div className="space-y-6 text-muted-foreground">
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">
              Demande de Suppression des Données
            </h2>
            <p>
              Conformément au RGPD et aux politiques de Facebook, vous avez le droit de demander
              la suppression complète de toutes vos données de notre application.
            </p>
          </section>

          <section className="bg-secondary/50 p-6 rounded-lg border border-border">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-gold" />
              Méthodes de Suppression
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">1. Suppression via l'Application</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4">
                  <li>Connectez-vous à votre compte BasiraPublishing</li>
                  <li>Accédez à "Paramètres" → "Comptes Connectés"</li>
                  <li>Cliquez sur le bouton "Déconnecter" à côté de chaque compte social</li>
                  <li>Allez dans "Paramètres" → "Compte"</li>
                  <li>Cliquez sur "Supprimer mon compte"</li>
                  <li>Confirmez la suppression</li>
                </ol>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">2. Suppression par Email</h3>
                <p className="mb-2">Envoyez un email à:</p>
                <div className="bg-background p-3 rounded border border-border">
                  <strong className="text-gold">privacy@basirapublishing.com</strong>
                </div>
                <p className="mt-2 mb-2">Incluez les informations suivantes:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Votre adresse email de compte</li>
                  <li>Votre nom d'utilisateur Facebook</li>
                  <li>Objet: "Demande de suppression de données"</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">
                  3. Révocation via Facebook
                </h3>
                <ol className="list-decimal list-inside space-y-2 ml-4">
                  <li>Allez sur Facebook.com</li>
                  <li>Paramètres → Sécurité et connexion</li>
                  <li>Trouvez "Applications et sites web"</li>
                  <li>Recherchez "BasiraPublishing"</li>
                  <li>Cliquez sur "Supprimer"</li>
                </ol>
                <p className="mt-2 text-sm italic">
                  Note: Cela révoque l'accès mais ne supprime pas les données existantes.
                  Utilisez la méthode 1 ou 2 pour une suppression complète.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-gold" />
              Données Supprimées
            </h2>
            <p className="mb-2">
              Lors de la suppression de votre compte, les données suivantes sont définitivement
              effacées:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Informations de profil (nom, email, photo)</li>
              <li>Tous les tokens d'accès aux réseaux sociaux</li>
              <li>Historique des publications</li>
              <li>Statistiques et analyses</li>
              <li>Paramètres et préférences</li>
              <li>Médias téléchargés</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Délai de Suppression</h2>
            <div className="bg-gold/10 border border-gold/30 rounded-lg p-4">
              <p>
                <strong className="text-gold">Délai maximum: 30 jours</strong>
              </p>
              <p className="mt-2 text-sm">
                Toutes vos données seront supprimées de nos serveurs dans un délai maximal de 30 jours
                suivant votre demande. Vous recevrez un email de confirmation une fois la suppression
                effectuée.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Données Conservées</h2>
            <p>
              Nous pouvons conserver certaines informations anonymisées à des fins de statistiques
              agrégées et d'amélioration du service, conformément à nos obligations légales. Ces
              données ne peuvent pas être utilisées pour vous identifier.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">Questions</h2>
            <p>
              Pour toute question concernant la suppression de vos données, contactez notre équipe
              de confidentialité:
            </p>
            <div className="mt-3 p-4 bg-secondary/50 rounded-lg border border-border">
              <p><strong>Email:</strong> privacy@basirapublishing.com</p>
              <p className="mt-1"><strong>Délai de réponse:</strong> 48 heures ouvrées</p>
            </div>
          </section>

          <div className="mt-8 pt-6 border-t border-border text-sm">
            <p>Dernière mise à jour: 6 janvier 2025</p>
            <p className="mt-2">© 2025 BasiraPublishing. Tous droits réservés.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
