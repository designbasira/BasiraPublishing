# Feature: Formulaire Inline pour Connexion des Comptes

## Problème Résolu

Le Dialog de Radix UI ne s'affichait pas correctement malgré les multiples tentatives de correction. Les logs montraient que l'état `dialogOpen` passait bien à `true`, mais le contenu du dialog n'apparaissait pas visuellement.

## Solution Implémentée

Remplacement du Dialog par un **formulaire inline qui s'étend** directement dans la carte du compte social.

### Avantages

1. **Affichage garanti** : Pas de problème de z-index ou de rendu
2. **Expérience utilisateur fluide** : Forme inline, pas de popup
3. **Design cohérent** : Intégré directement dans la carte existante
4. **Code plus simple** : Moins de complexité, pas de gestion de Dialog

### Implémentation

#### États

```typescript
const [expandedAccount, setExpandedAccount] = useState<number | null>(null);
const [usernameInput, setUsernameInput] = useState<Record<number, string>>({});
```

#### Animation avec Motion

```tsx
{!account.connected && expandedAccount === account.id && (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={{ opacity: 0, height: 0 }}
    className="mt-4 pt-4 border-t border-border"
  >
    {/* Formulaire */}
  </motion.div>
)}
```

#### Fonctionnalités

- ✅ Clic sur "Connecter" → Le formulaire s'étend
- ✅ Champ de saisie avec placeholder contextuel
- ✅ Support du clavier (Entrée pour valider)
- ✅ Boutons "Confirmer" et "Annuler"
- ✅ Animation fluide d'ouverture/fermeture
- ✅ Sauvegarde dans Supabase

### Design

- Bordure supérieure pour séparation visuelle
- Espacement cohérent avec le reste de la carte
- Focus state doré pour l'input
- Bouton "Confirmer" avec gradient doré
- Bouton "Annuler" avec style outline

### Workflow

1. User clique sur "Connecter"
2. Le formulaire s'étend sous la carte
3. User entre son nom d'utilisateur
4. User clique "Confirmer" ou appuie sur Entrée
5. Le post est sauvegardé dans Supabase
6. L'interface se met à jour avec le badge "Connecté"
7. Le formulaire se ferme automatiquement

## Prochaines Étapes

- [ ] Implémenter le vrai OAuth au lieu de juste un username
- [ ] Ajouter la validation OAuth pour chaque plateforme
- [ ] Récupérer les vraies données de profil via les APIs

## Notes Techniques

- Utilisation de `motion.div` pour l'animation
- State local pour chaque compte (Record<number, string>)
- Validation côté client avant soumission
- Support mode démo si Supabase non configuré

