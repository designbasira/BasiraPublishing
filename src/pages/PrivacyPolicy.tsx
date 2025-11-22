/**
 * Privacy Policy Page
 * Page de politique de confidentialité pour BasiraPublishing
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Lock, Eye, UserCheck, FileText, Mail } from 'lucide-react';

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Retour à l'accueil</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Title */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Shield className="w-16 h-16 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Politique de Confidentialité
          </h1>
          <p className="text-lg text-gray-600">
            Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>

        {/* Content Sections */}
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Introduction</h2>
            <p className="text-gray-700 leading-relaxed">
              BasiraPublishing ("nous", "notre" ou "nos") s'engage à protéger votre vie privée.
              Cette politique de confidentialité explique comment nous collectons, utilisons,
              partageons et protégeons vos informations personnelles lorsque vous utilisez notre
              plateforme de gestion de réseaux sociaux.
            </p>
          </section>

          {/* Information We Collect */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Informations que nous collectons</h2>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  1. Informations de compte
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                  <li>Votre adresse email</li>
                  <li>Votre nom et prénom</li>
                  <li>Informations de profil (photo, biographie)</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  2. Informations des réseaux sociaux connectés
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                  <li>Identifiants de compte (YouTube, Facebook, Instagram, TikTok, etc.)</li>
                  <li>Jetons d'authentification OAuth</li>
                  <li>Informations de profil public de vos comptes connectés</li>
                  <li>Statistiques et métriques de vos publications</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  3. Contenu créé
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                  <li>Publications programmées et brouillons</li>
                  <li>Médias téléchargés (images, vidéos)</li>
                  <li>Calendrier de publication</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  4. Données d'utilisation
                </h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
                  <li>Pages visitées et fonctionnalités utilisées</li>
                  <li>Dates et heures d'accès</li>
                  <li>Type de navigateur et appareil</li>
                  <li>Adresse IP (anonymisée)</li>
                </ul>
              </div>
            </div>
          </section>

          {/* How We Use Your Information */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <FileText className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">
                Comment nous utilisons vos informations
              </h2>
            </div>

            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>
                <strong>Fournir nos services</strong> : Vous authentifier, gérer vos comptes
                de réseaux sociaux, programmer et publier du contenu
              </li>
              <li>
                <strong>Améliorer notre plateforme</strong> : Analyser l'utilisation pour
                développer de nouvelles fonctionnalités
              </li>
              <li>
                <strong>Support client</strong> : Répondre à vos questions et résoudre les problèmes
              </li>
              <li>
                <strong>Sécurité</strong> : Protéger contre les fraudes et abus
              </li>
              <li>
                <strong>Communications</strong> : Vous envoyer des notifications importantes
                concernant votre compte
              </li>
            </ul>
          </section>

          {/* Data Storage */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Stockage et sécurité des données</h2>
            </div>

            <div className="space-y-4 text-gray-700">
              <p>
                <strong>Hébergement sécurisé</strong> : Vos données sont stockées de manière
                sécurisée sur les serveurs Supabase avec chiffrement au repos et en transit.
              </p>

              <p>
                <strong>Row Level Security (RLS)</strong> : Nous utilisons des politiques de
                sécurité au niveau des lignes pour garantir que seul vous pouvez accéder à vos
                données personnelles.
              </p>

              <p>
                <strong>Connexions HTTPS</strong> : Toutes les communications entre votre
                navigateur et nos serveurs sont chiffrées via HTTPS/TLS.
              </p>

              <p>
                <strong>Jetons OAuth sécurisés</strong> : Les jetons d'accès aux réseaux sociaux
                sont stockés de manière chiffrée et ne sont jamais exposés dans le code client.
              </p>
            </div>
          </section>

          {/* Third-Party Services */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <UserCheck className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Services tiers</h2>
            </div>

            <p className="text-gray-700 mb-4">
              BasiraPublishing se connecte aux plateformes de réseaux sociaux suivantes :
            </p>

            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li><strong>YouTube</strong> (Google) - Pour gérer vos vidéos et chaînes</li>
              <li><strong>Facebook</strong> - Pour publier sur vos pages et profils</li>
              <li><strong>Instagram</strong> - Pour gérer vos publications Instagram</li>
              <li><strong>TikTok</strong> - Pour publier des vidéos TikTok</li>
              <li><strong>Twitter/X</strong> - Pour gérer vos tweets</li>
              <li><strong>LinkedIn</strong> - Pour vos publications professionnelles</li>
              <li><strong>Pinterest</strong> - Pour vos épingles</li>
              <li><strong>Snapchat</strong> - Pour vos stories</li>
              <li><strong>Threads</strong> - Pour vos publications Threads</li>
              <li><strong>WhatsApp Business</strong> - Pour vos messages professionnels</li>
              <li><strong>Telegram</strong> - Pour vos canaux Telegram</li>
              <li><strong>Reddit</strong> - Pour vos posts Reddit</li>
            </ul>

            <p className="text-gray-700 mt-4">
              Chaque plateforme a sa propre politique de confidentialité. Nous vous encourageons
              à les consulter.
            </p>
          </section>

          {/* Your Rights */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Vos droits</h2>
            </div>

            <p className="text-gray-700 mb-4">
              Conformément au RGPD et aux lois sur la protection des données, vous avez les droits suivants :
            </p>

            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>
                <strong>Droit d'accès</strong> : Accéder à toutes vos données personnelles
                via votre tableau de bord
              </li>
              <li>
                <strong>Droit de rectification</strong> : Modifier vos informations de profil
                à tout moment
              </li>
              <li>
                <strong>Droit à l'effacement</strong> : Supprimer votre compte et toutes vos
                données associées
              </li>
              <li>
                <strong>Droit à la portabilité</strong> : Exporter vos données dans un format
                lisible par machine
              </li>
              <li>
                <strong>Droit de révocation</strong> : Révoquer l'accès à vos comptes de
                réseaux sociaux à tout moment
              </li>
              <li>
                <strong>Droit d'opposition</strong> : Vous opposer au traitement de vos données
                pour certaines finalités
              </li>
            </ul>
          </section>

          {/* Data Retention */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Conservation des données</h2>

            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>
                <strong>Compte actif</strong> : Vos données sont conservées tant que votre
                compte est actif
              </li>
              <li>
                <strong>Suppression de compte</strong> : Toutes vos données sont supprimées
                dans les 30 jours suivant la suppression de votre compte
              </li>
              <li>
                <strong>Données de logs</strong> : Les logs d'accès sont conservés pendant 90 jours
                pour des raisons de sécurité
              </li>
            </ul>
          </section>

          {/* Cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Cookies et technologies similaires</h2>

            <p className="text-gray-700 mb-4">
              Nous utilisons des cookies et technologies similaires pour :
            </p>

            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li><strong>Cookies essentiels</strong> : Pour maintenir votre session connectée</li>
              <li><strong>Cookies de préférence</strong> : Pour mémoriser vos préférences (langue, thème)</li>
              <li><strong>Cookies d'analyse</strong> : Pour comprendre comment vous utilisez notre plateforme</li>
            </ul>

            <p className="text-gray-700 mt-4">
              Vous pouvez contrôler les cookies via les paramètres de votre navigateur.
            </p>
          </section>

          {/* Children Privacy */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Protection des mineurs</h2>

            <p className="text-gray-700">
              BasiraPublishing est destiné aux utilisateurs âgés de 18 ans et plus. Nous ne
              collectons pas sciemment d'informations personnelles auprès de mineurs de moins
              de 18 ans. Si vous êtes un parent ou tuteur et que vous pensez que votre enfant
              nous a fourni des informations personnelles, veuillez nous contacter.
            </p>
          </section>

          {/* Changes to Privacy Policy */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Modifications de cette politique
            </h2>

            <p className="text-gray-700">
              Nous pouvons mettre à jour cette politique de confidentialité de temps en temps.
              Nous vous informerons de tout changement en publiant la nouvelle politique sur
              cette page et en mettant à jour la date de "dernière mise à jour" en haut de cette page.
            </p>
          </section>

          {/* Contact */}
          <section className="bg-blue-50 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Nous contacter</h2>
            </div>

            <p className="text-gray-700 mb-4">
              Si vous avez des questions concernant cette politique de confidentialité ou
              souhaitez exercer vos droits, vous pouvez nous contacter :
            </p>

            <div className="space-y-2 text-gray-700">
              <p><strong>Email</strong> : privacy@basirapublishing.com</p>
              <p><strong>Site web</strong> : https://basirapublishing.com</p>
              <p><strong>Adresse</strong> : BasiraPublishing</p>
            </div>
          </section>

          {/* GDPR Compliance */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Conformité RGPD</h2>

            <p className="text-gray-700">
              BasiraPublishing est conforme au Règlement Général sur la Protection des Données
              (RGPD) de l'Union Européenne. Nous nous engageons à protéger vos données
              personnelles et à respecter vos droits en matière de confidentialité.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p>© {new Date().getFullYear()} BasiraPublishing. Tous droits réservés.</p>
        </div>
      </main>
    </div>
  );
}
