# Legal Pages Update - December 2025

## Summary

This document describes the recent updates to legal pages and company information for Facebook App Review compliance.

---

## Changes Made

### 1. Company Information Update

**File:** `src/config/company-info.ts`

Updated company information:
- **Legal Name:** Baraka Digital Web
- **Owner:** Saidou Soule
- **Phone:** +33757750439 (updated from Indonesian number)
- **Added URL:** `/legal-notice` for Legal Notice page

```typescript
export const COMPANY_INFO = {
  name: "BasiraPublishing",
  legalName: "Baraka Digital Web",
  owner: "Saidou Soule",
  // ...
}
```

---

### 2. New Legal Notice Page

**File:** `src/pages/legal/LegalNoticePage.tsx`

Created a new Legal Notice (Mentions Légales) page containing:

- **Publisher Information:** Baraka Digital Web
- **Publication Director:** Saidou Soule
- **Contact Details:** Email, phone, website
- **Hosting Information:** Vercel (web) + Supabase (database)
- **Intellectual Property Notice**
- **Liability Disclaimer**
- **Applicable Law Statement**

**Route:** `/legal-notice`

---

### 3. Footer Update

**Files:** `src/locales/fr.json`, `src/locales/en.json` (and all other locale files)

Updated footer:
- Added "Legal Notice" / "Mentions légales" link (first position in legal section)
- Updated copyright: `© 2025 BasiraPublishing - Baraka Digital Web (Saidou Soule). All rights reserved.`

---

### 4. Translations Added

Added translations for the Legal Notice page in all 9 languages:
- French (fr.json)
- English (en.json)
- Spanish (es.json)
- Italian (it.json)
- Portuguese Brazilian (pt-BR.json)
- Chinese (zh.json)
- Japanese (ja.json)
- Korean (ko.json)
- Indonesian (id.json)

**Translation keys added:**
```json
{
  "legal": {
    "legal_notice": {
      "title": "Legal Notice",
      "last_updated": "Last updated",
      "sections": {
        "publisher": { ... },
        "director": { ... },
        "contact": { ... },
        "hosting": { ... },
        "intellectual_property": { ... },
        "liability": { ... },
        "applicable_law": { ... }
      }
    }
  }
}
```

---

### 5. Phone Number Update

Updated phone number from `+6285775094497` (Indonesia) to `+33757750439` (France) in:
- `src/config/company-info.ts`
- All locale files (fr, en, es, it, pt-BR, zh, ja, ko, id)
- Documentation files

---

## Facebook App Review Compliance

These changes were made to satisfy Facebook's verification requirements:

> "We cannot verify that your professional website is associated with the business **Saidou Soule**, as its legal name must appear on the site."

**Resolution:**
- Added Legal Notice page with "Saidou Soule" and "Baraka Digital Web" prominently displayed
- Updated footer copyright to include business name
- Page accessible at: https://basirapublishing.com/legal-notice

---

## Files Modified

| File | Change |
|------|--------|
| `src/config/company-info.ts` | Added legalName, owner, updated phone |
| `src/pages/legal/LegalNoticePage.tsx` | New file - Legal Notice page |
| `src/App.tsx` | Added route for `/legal-notice` |
| `src/locales/fr.json` | Added legal_notice translations + footer update |
| `src/locales/en.json` | Added legal_notice translations + footer update |
| `src/locales/es.json` | Updated phone number |
| `src/locales/it.json` | Updated phone number |
| `src/locales/pt-BR.json` | Updated phone number |
| `src/locales/zh.json` | Updated phone number |
| `src/locales/ja.json` | Updated phone number |
| `src/locales/ko.json` | Updated phone number |
| `src/locales/id.json` | Updated phone number |

---

## Deployment

- **Build:** `npm run build`
- **Deploy:** `vercel --prod --yes`
- **Production URL:** https://basirapublishing.com

---

## Date

December 4, 2025
