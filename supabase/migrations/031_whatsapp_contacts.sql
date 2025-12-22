-- ========================================
-- Migration 031: WhatsApp Contacts & Broadcast Lists
-- ========================================
-- Description: Tables pour gérer les contacts WhatsApp et les listes de diffusion
-- Date: 2025-12-23
-- Author: Claude Code
-- ========================================

-- Table des contacts WhatsApp
CREATE TABLE IF NOT EXISTS whatsapp_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  phone_number TEXT NOT NULL,
  name TEXT,
  tags TEXT[] DEFAULT '{}',
  opt_in BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Contrainte: un utilisateur ne peut pas avoir le même numéro deux fois
  UNIQUE(user_id, phone_number)
);

-- Table des listes de diffusion WhatsApp
CREATE TABLE IF NOT EXISTS whatsapp_broadcast_lists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  contact_ids UUID[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_user
  ON whatsapp_contacts(user_id);

CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_project
  ON whatsapp_contacts(project_id);

CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_phone
  ON whatsapp_contacts(phone_number);

CREATE INDEX IF NOT EXISTS idx_whatsapp_broadcast_lists_user
  ON whatsapp_broadcast_lists(user_id);

CREATE INDEX IF NOT EXISTS idx_whatsapp_broadcast_lists_project
  ON whatsapp_broadcast_lists(project_id);

-- Trigger pour updated_at automatique
CREATE OR REPLACE FUNCTION update_whatsapp_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER whatsapp_contacts_updated_at
  BEFORE UPDATE ON whatsapp_contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_whatsapp_updated_at();

CREATE TRIGGER whatsapp_broadcast_lists_updated_at
  BEFORE UPDATE ON whatsapp_broadcast_lists
  FOR EACH ROW
  EXECUTE FUNCTION update_whatsapp_updated_at();

-- Row Level Security (RLS)
ALTER TABLE whatsapp_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_broadcast_lists ENABLE ROW LEVEL SECURITY;

-- Policies pour whatsapp_contacts
CREATE POLICY "Users can view their own contacts"
  ON whatsapp_contacts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own contacts"
  ON whatsapp_contacts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own contacts"
  ON whatsapp_contacts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own contacts"
  ON whatsapp_contacts FOR DELETE
  USING (auth.uid() = user_id);

-- Policies pour whatsapp_broadcast_lists
CREATE POLICY "Users can view their own broadcast lists"
  ON whatsapp_broadcast_lists FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own broadcast lists"
  ON whatsapp_broadcast_lists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own broadcast lists"
  ON whatsapp_broadcast_lists FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own broadcast lists"
  ON whatsapp_broadcast_lists FOR DELETE
  USING (auth.uid() = user_id);

-- Fonction helper pour obtenir les contacts d'une liste
CREATE OR REPLACE FUNCTION get_broadcast_list_contacts(list_id UUID)
RETURNS TABLE (
  id UUID,
  phone_number TEXT,
  name TEXT,
  opt_in BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    wc.id,
    wc.phone_number,
    wc.name,
    wc.opt_in
  FROM whatsapp_contacts wc
  WHERE wc.id = ANY(
    SELECT unnest(contact_ids)
    FROM whatsapp_broadcast_lists
    WHERE whatsapp_broadcast_lists.id = list_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction helper pour valider un numéro de téléphone
CREATE OR REPLACE FUNCTION validate_phone_number(phone TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  -- Le numéro doit commencer par + et contenir entre 10 et 15 chiffres
  RETURN phone ~ '^\+[1-9]\d{9,14}$';
END;
$$ LANGUAGE plpgsql;

-- Contrainte de validation sur phone_number
ALTER TABLE whatsapp_contacts
  ADD CONSTRAINT valid_phone_number
  CHECK (validate_phone_number(phone_number));

-- Commentaires pour documentation
COMMENT ON TABLE whatsapp_contacts IS 'Contacts WhatsApp avec numéros de téléphone validés';
COMMENT ON TABLE whatsapp_broadcast_lists IS 'Listes de diffusion pour envoyer des messages WhatsApp groupés';
COMMENT ON COLUMN whatsapp_contacts.phone_number IS 'Numéro au format international (+33612345678)';
COMMENT ON COLUMN whatsapp_contacts.opt_in IS 'Consentement pour recevoir des messages (RGPD)';
COMMENT ON COLUMN whatsapp_broadcast_lists.contact_ids IS 'Array d''IDs de contacts (whatsapp_contacts.id)';

-- Vérification
SELECT 'WhatsApp tables created successfully' AS status;
