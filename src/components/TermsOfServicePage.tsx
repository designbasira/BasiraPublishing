/**
 * Page des Conditions d'Utilisation (Terms of Service)
 * Requise par TikTok et autres plateformes pour l'approbation de l'application
 */

export function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto bg-card rounded-lg border border-border p-8">
        <h1 className="text-3xl font-bold mb-6">Conditions d'Utilisation</h1>

        <div className="space-y-6 text-muted-foreground">
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">1. Acceptation des Conditions</h2>
            <p>
              En accédant et en utilisant BasiraPublishing (ci-après "l'Application", "le Service"),
              vous acceptez d'être lié par ces Conditions d'Utilisation. Si vous n'acceptez pas ces
              conditions, veuillez ne pas utiliser notre service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">2. Description du Service</h2>
            <p className="mb-2">
              BasiraPublishing est une plateforme de gestion de réseaux sociaux qui permet aux
              créateurs de contenu de:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Connecter leurs comptes de réseaux sociaux (Facebook, Instagram, TikTok, etc.)</li>
              <li>Créer, planifier et publier du contenu sur plusieurs plateformes</li>
              <li>Gérer et organiser leur bibliothèque de médias</li>
              <li>Analyser les performances de leurs publications</li>
              <li>Rechercher des mots-clés et tendances pour optimiser leur contenu</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">3. Inscription et Compte</h2>
            <p className="mb-2">Pour utiliser notre service, vous devez:</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Avoir au moins 13 ans (ou l'âge légal dans votre juridiction)</li>
              <li>Fournir des informations exactes et complètes lors de l'inscription</li>
              <li>Maintenir la sécurité de votre compte et de votre mot de passe</li>
              <li>Être responsable de toutes les activités effectuées sous votre compte</li>
              <li>Posséder les comptes de réseaux sociaux que vous connectez à notre plateforme</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">4. Utilisation Autorisée</h2>
            <p className="mb-2">Vous vous engagez à:</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Utiliser le service uniquement à des fins légales et légitimes</li>
              <li>Respecter les conditions d'utilisation de toutes les plateformes tierces connectées</li>
              <li>Ne pas publier de contenu illégal, offensant, diffamatoire ou portant atteinte aux droits d'autrui</li>
              <li>Ne pas utiliser le service pour du spam, du harcèlement ou toute activité malveillante</li>
              <li>Ne pas tenter d'accéder de manière non autorisée à nos systèmes ou réseaux</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">5. Contenu Utilisateur</h2>
            <p className="mb-2">
              Concernant le contenu que vous publiez via notre plateforme:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Vous conservez tous les droits de propriété intellectuelle sur votre contenu</li>
              <li>Vous accordez à BasiraPublishing une licence limitée pour traiter et publier votre contenu sur les plateformes que vous avez connectées</li>
              <li>Vous êtes seul responsable du contenu que vous publiez</li>
              <li>Vous garantissez posséder tous les droits nécessaires sur le contenu publié</li>
              <li>Les vidéos uploadées sont temporairement stockées puis supprimées après publication</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">6. Intégrations Tierces</h2>
            <p>
              Notre service s'intègre avec des plateformes tierces (Facebook, Instagram, TikTok, etc.).
              En connectant vos comptes, vous autorisez BasiraPublishing à accéder à ces comptes selon
              les permissions que vous accordez. Vous reconnaissez que ces plateformes ont leurs propres
              conditions d'utilisation que vous devez respecter. BasiraPublishing n'est pas responsable
              des modifications, suspensions ou interruptions de ces services tiers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">7. Propriété Intellectuelle</h2>
            <p>
              Le service BasiraPublishing, incluant son design, son code, ses fonctionnalités et sa
              marque, est la propriété exclusive de BasiraPublishing. Vous ne pouvez pas copier,
              modifier, distribuer ou utiliser ces éléments sans autorisation écrite préalable.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">8. Limitation de Responsabilité</h2>
            <p className="mb-2">
              BasiraPublishing est fourni "tel quel" sans garantie d'aucune sorte. Nous ne sommes pas
              responsables de:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Pertes de données ou de contenu</li>
              <li>Interruptions de service ou erreurs techniques</li>
              <li>Actions des plateformes tierces (suspensions de compte, changements d'API, etc.)</li>
              <li>Dommages indirects, accessoires ou consécutifs résultant de l'utilisation du service</li>
              <li>Perte de revenus, d'opportunités commerciales ou de réputation</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">9. Modifications du Service</h2>
            <p>
              Nous nous réservons le droit de modifier, suspendre ou interrompre tout ou partie du
              service à tout moment, avec ou sans préavis. Nous pouvons également modifier ces
              conditions d'utilisation. Les modifications entreront en vigueur dès leur publication
              sur cette page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">10. Résiliation</h2>
            <p>
              Vous pouvez cesser d'utiliser le service et supprimer votre compte à tout moment. Nous
              nous réservons le droit de suspendre ou de résilier votre compte en cas de violation de
              ces conditions, sans préavis ni responsabilité. En cas de résiliation, vos données seront
              supprimées conformément à notre politique de confidentialité.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">11. Loi Applicable</h2>
            <p>
              Ces conditions sont régies par les lois en vigueur dans votre juridiction. Tout litige
              sera résolu par les tribunaux compétents.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">12. Contact</h2>
            <p>
              Pour toute question concernant ces conditions d'utilisation, contactez-nous à:
              <strong> contact@basirapublishing.com</strong>
            </p>
          </section>

          <div className="mt-8 pt-6 border-t border-border text-sm">
            <p>Dernière mise à jour: 10 novembre 2025</p>
            <p className="mt-2">© 2025 BasiraPublishing. Tous droits réservés.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
