/**
 * Page de Politique de Confidentialité
 * Requise par Facebook pour l'approbation de l'application
 */

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto bg-card rounded-lg border border-border p-8">
        <h1 className="text-3xl font-bold mb-6">Politique de Confidentialité</h1>

        <div className="space-y-6 text-muted-foreground">
          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">1. Introduction</h2>
            <p>
              Bienvenue sur BasiraPublishing (ci-après "l'Application"). Cette politique de confidentialité
              explique comment nous collectons, utilisons et protégeons vos informations personnelles
              lorsque vous utilisez notre plateforme de gestion de réseaux sociaux.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">2. Informations Collectées</h2>
            <p className="mb-2">Nous collectons les informations suivantes:</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Informations de profil public (nom, photo de profil, nom d'utilisateur)</li>
              <li>Informations des Pages Facebook et comptes Instagram que vous gérez</li>
              <li>Informations de votre compte TikTok (nom d'utilisateur, avatar, display name)</li>
              <li>Tokens d'accès pour publier du contenu en votre nom</li>
              <li>Contenu vidéo et métadonnées (légendes, paramètres de confidentialité)</li>
              <li>Statistiques de publication (likes, commentaires, partages, vues)</li>
              <li>Adresse email pour la gestion de votre compte</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">3. Utilisation des Données</h2>
            <p className="mb-2">Vos données sont utilisées pour:</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Publier du contenu sur vos Pages Facebook, comptes Instagram et TikTok connectés</li>
              <li>Uploader et publier des vidéos sur TikTok en votre nom</li>
              <li>Afficher les statistiques de vos publications</li>
              <li>Gérer vos comptes de réseaux sociaux connectés</li>
              <li>Planifier et programmer vos publications</li>
              <li>Améliorer notre service et votre expérience utilisateur</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">4. Partage des Données</h2>
            <p>
              Nous ne vendons jamais vos données personnelles. Vos informations sont uniquement
              partagées avec les plateformes de réseaux sociaux que vous avez explicitement connectées
              (Facebook, Instagram, TikTok, etc.) pour permettre la publication de contenu. Les vidéos
              uploadées sont temporairement stockées sur nos serveurs sécurisés avant d'être transférées
              aux plateformes de réseaux sociaux, puis supprimées.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">5. Sécurité</h2>
            <p>
              Nous utilisons des mesures de sécurité standard de l'industrie pour protéger vos données,
              incluant le chiffrement SSL/TLS, l'authentification OAuth 2.0, et le stockage sécurisé
              des tokens d'accès.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">6. Vos Droits</h2>
            <p className="mb-2">Vous avez le droit de:</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Accéder à vos données personnelles</li>
              <li>Corriger vos informations</li>
              <li>Supprimer votre compte et toutes vos données</li>
              <li>Révoquer l'accès à vos comptes de réseaux sociaux à tout moment</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">7. Conservation des Données</h2>
            <p>
              Nous conservons vos données tant que votre compte est actif. Lorsque vous supprimez votre
              compte ou révoquez l'accès, toutes vos données sont supprimées dans un délai de 30 jours.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">8. Cookies</h2>
            <p>
              Nous utilisons des cookies essentiels pour maintenir votre session et améliorer votre
              expérience. Vous pouvez gérer les cookies via les paramètres de votre navigateur.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">9. Modifications</h2>
            <p>
              Nous pouvons mettre à jour cette politique de temps en temps. Les modifications seront
              publiées sur cette page avec une date de mise à jour.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mb-3">10. Contact</h2>
            <p>
              Pour toute question concernant cette politique de confidentialité ou pour exercer vos
              droits, contactez-nous à: <strong>privacy@basirapublishing.com</strong>
            </p>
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
