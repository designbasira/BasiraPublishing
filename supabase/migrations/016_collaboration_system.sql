-- ========================================
-- Migration 016: Collaboration System
-- COLLAB-001 à COLLAB-004: Système de collaboration complet
-- ========================================

-- ============================================================================
-- Table: teams - Équipes
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    logo_url TEXT,
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Paramètres
    settings JSONB DEFAULT '{}',

    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Table: team_members - Membres d'équipe avec rôles
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Rôle: admin, editor, viewer
    role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),

    -- Permissions spécifiques (override du rôle)
    custom_permissions JSONB DEFAULT '{}',

    -- Statut d'invitation
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
    invited_by UUID REFERENCES auth.users(id),
    invited_at TIMESTAMPTZ DEFAULT NOW(),
    joined_at TIMESTAMPTZ,

    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Contrainte d'unicité
    CONSTRAINT unique_team_member UNIQUE (team_id, user_id)
);

-- ============================================================================
-- Table: team_projects - Association équipe-projet
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.team_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,

    -- Permissions par défaut pour ce projet
    default_role TEXT DEFAULT 'viewer',

    created_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT unique_team_project UNIQUE (team_id, project_id)
);

-- ============================================================================
-- Table: comments - Commentaires sur les contenus
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Contexte du commentaire
    entity_type TEXT NOT NULL CHECK (entity_type IN ('draft', 'scheduled_post', 'post', 'media')),
    entity_id UUID NOT NULL,

    -- Contenu
    content TEXT NOT NULL,

    -- Réponse à un autre commentaire
    parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,

    -- Mentions (@user)
    mentions UUID[] DEFAULT '{}',

    -- Statut
    is_resolved BOOLEAN DEFAULT FALSE,
    resolved_by UUID REFERENCES auth.users(id),
    resolved_at TIMESTAMPTZ,

    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- ============================================================================
-- Table: approval_workflows - Workflows d'approbation
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.approval_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,

    -- Configuration du workflow
    -- steps: [{ role: 'editor', action: 'review' }, { role: 'admin', action: 'approve' }]
    steps JSONB NOT NULL DEFAULT '[]',

    -- Conditions d'activation
    auto_apply BOOLEAN DEFAULT FALSE,
    conditions JSONB DEFAULT '{}', -- ex: { platforms: ['instagram'], media_type: ['video'] }

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Table: approval_requests - Demandes d'approbation
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.approval_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID REFERENCES public.approval_workflows(id) ON DELETE SET NULL,

    -- Contenu à approuver
    entity_type TEXT NOT NULL CHECK (entity_type IN ('draft', 'scheduled_post')),
    entity_id UUID NOT NULL,

    -- Demandeur
    requested_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    requested_at TIMESTAMPTZ DEFAULT NOW(),

    -- Statut global
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),

    -- Étape actuelle (index dans le workflow)
    current_step INTEGER DEFAULT 0,

    -- Historique des approbations
    -- [{ step: 0, user_id: '...', action: 'approve', comment: '...', at: '...' }]
    approvals JSONB DEFAULT '[]',

    -- Priorité
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),

    -- Date limite
    deadline TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Table: team_notifications - Notifications d'équipe
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.team_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

    -- Type de notification
    type TEXT NOT NULL CHECK (type IN (
        'member_invited', 'member_joined', 'member_left',
        'comment_added', 'comment_mention', 'comment_resolved',
        'approval_requested', 'approval_approved', 'approval_rejected',
        'post_published', 'post_failed', 'post_scheduled'
    )),

    -- Données de la notification
    title TEXT NOT NULL,
    message TEXT,
    data JSONB DEFAULT '{}',

    -- Liens
    action_url TEXT,

    -- Statut
    read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Indexes
-- ============================================================================

-- Teams
CREATE INDEX IF NOT EXISTS idx_teams_owner_id ON public.teams(owner_id);
CREATE INDEX IF NOT EXISTS idx_teams_slug ON public.teams(slug);

-- Team members
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON public.team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON public.team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_status ON public.team_members(status);

-- Comments
CREATE INDEX IF NOT EXISTS idx_comments_entity ON public.comments(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON public.comments(parent_id);

-- Approval requests
CREATE INDEX IF NOT EXISTS idx_approval_requests_entity ON public.approval_requests(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_approval_requests_status ON public.approval_requests(status);
CREATE INDEX IF NOT EXISTS idx_approval_requests_requested_by ON public.approval_requests(requested_by);

-- Team notifications
CREATE INDEX IF NOT EXISTS idx_team_notifications_user_id ON public.team_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_team_notifications_team_id ON public.team_notifications(team_id);
CREATE INDEX IF NOT EXISTS idx_team_notifications_read ON public.team_notifications(read) WHERE read = FALSE;

-- ============================================================================
-- RLS Policies
-- ============================================================================

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_notifications ENABLE ROW LEVEL SECURITY;

-- Teams policies
CREATE POLICY "Users can view teams they belong to"
    ON public.teams FOR SELECT
    USING (
        owner_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.team_members
            WHERE team_members.team_id = teams.id
            AND team_members.user_id = auth.uid()
            AND team_members.status = 'active'
        )
    );

CREATE POLICY "Only owners can manage teams"
    ON public.teams FOR ALL
    USING (owner_id = auth.uid());

-- Team members policies
CREATE POLICY "Users can view members of their teams"
    ON public.team_members FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.teams
            WHERE teams.id = team_members.team_id
            AND (
                teams.owner_id = auth.uid() OR
                EXISTS (
                    SELECT 1 FROM public.team_members tm
                    WHERE tm.team_id = teams.id
                    AND tm.user_id = auth.uid()
                    AND tm.status = 'active'
                )
            )
        )
    );

CREATE POLICY "Admins can manage team members"
    ON public.team_members FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.teams
            WHERE teams.id = team_members.team_id
            AND teams.owner_id = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM public.team_members tm
            WHERE tm.team_id = team_members.team_id
            AND tm.user_id = auth.uid()
            AND tm.role = 'admin'
            AND tm.status = 'active'
        )
    );

-- Comments policies
CREATE POLICY "Users can view comments on accessible content"
    ON public.comments FOR SELECT
    USING (user_id = auth.uid() OR true); -- À affiner selon les besoins

CREATE POLICY "Users can create comments"
    ON public.comments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can edit their own comments"
    ON public.comments FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
    ON public.comments FOR DELETE
    USING (auth.uid() = user_id);

-- Approval workflows policies
CREATE POLICY "Team members can view workflows"
    ON public.approval_workflows FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.team_members
            WHERE team_members.team_id = approval_workflows.team_id
            AND team_members.user_id = auth.uid()
            AND team_members.status = 'active'
        )
    );

CREATE POLICY "Admins can manage workflows"
    ON public.approval_workflows FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.team_members
            WHERE team_members.team_id = approval_workflows.team_id
            AND team_members.user_id = auth.uid()
            AND team_members.role IN ('admin')
            AND team_members.status = 'active'
        )
    );

-- Approval requests policies
CREATE POLICY "Users can view their approval requests"
    ON public.approval_requests FOR SELECT
    USING (requested_by = auth.uid() OR true); -- À affiner

CREATE POLICY "Users can create approval requests"
    ON public.approval_requests FOR INSERT
    WITH CHECK (auth.uid() = requested_by);

-- Team notifications policies
CREATE POLICY "Users can view their notifications"
    ON public.team_notifications FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can update their notifications"
    ON public.team_notifications FOR UPDATE
    USING (user_id = auth.uid());

-- ============================================================================
-- Functions
-- ============================================================================

-- Fonction pour vérifier les permissions d'un utilisateur dans une équipe
CREATE OR REPLACE FUNCTION check_team_permission(
    p_user_id UUID,
    p_team_id UUID,
    p_permission TEXT
) RETURNS BOOLEAN AS $$
DECLARE
    v_role TEXT;
    v_custom_permissions JSONB;
BEGIN
    SELECT role, custom_permissions INTO v_role, v_custom_permissions
    FROM public.team_members
    WHERE team_id = p_team_id AND user_id = p_user_id AND status = 'active';

    IF v_role IS NULL THEN
        -- Vérifier si propriétaire
        IF EXISTS (SELECT 1 FROM public.teams WHERE id = p_team_id AND owner_id = p_user_id) THEN
            RETURN TRUE;
        END IF;
        RETURN FALSE;
    END IF;

    -- Vérifier permissions personnalisées
    IF v_custom_permissions ? p_permission THEN
        RETURN (v_custom_permissions->>p_permission)::BOOLEAN;
    END IF;

    -- Permissions par défaut selon le rôle
    CASE v_role
        WHEN 'admin' THEN RETURN TRUE;
        WHEN 'editor' THEN RETURN p_permission IN ('read', 'write', 'comment', 'submit_approval');
        WHEN 'viewer' THEN RETURN p_permission IN ('read', 'comment');
        ELSE RETURN FALSE;
    END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour inviter un membre
CREATE OR REPLACE FUNCTION invite_team_member(
    p_team_id UUID,
    p_email TEXT,
    p_role TEXT DEFAULT 'viewer'
) RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
    v_member_id UUID;
BEGIN
    -- Trouver l'utilisateur par email
    SELECT id INTO v_user_id FROM auth.users WHERE email = p_email;

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'User not found with email: %', p_email;
    END IF;

    -- Vérifier si déjà membre
    IF EXISTS (SELECT 1 FROM public.team_members WHERE team_id = p_team_id AND user_id = v_user_id) THEN
        RAISE EXCEPTION 'User is already a member of this team';
    END IF;

    -- Créer l'invitation
    INSERT INTO public.team_members (team_id, user_id, role, invited_by, status)
    VALUES (p_team_id, v_user_id, p_role, auth.uid(), 'pending')
    RETURNING id INTO v_member_id;

    -- Créer une notification
    INSERT INTO public.team_notifications (team_id, user_id, type, title, message, data)
    VALUES (
        p_team_id,
        v_user_id,
        'member_invited',
        'Invitation à rejoindre une équipe',
        'Vous avez été invité à rejoindre une équipe',
        jsonb_build_object('member_id', v_member_id, 'role', p_role)
    );

    RETURN v_member_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour accepter une invitation
CREATE OR REPLACE FUNCTION accept_team_invitation(p_member_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE public.team_members
    SET status = 'active', joined_at = NOW()
    WHERE id = p_member_id AND user_id = auth.uid() AND status = 'pending';

    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour soumettre une demande d'approbation
CREATE OR REPLACE FUNCTION submit_for_approval(
    p_entity_type TEXT,
    p_entity_id UUID,
    p_workflow_id UUID DEFAULT NULL,
    p_priority TEXT DEFAULT 'normal',
    p_deadline TIMESTAMPTZ DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    v_request_id UUID;
BEGIN
    INSERT INTO public.approval_requests (
        workflow_id, entity_type, entity_id, requested_by, priority, deadline
    )
    VALUES (p_workflow_id, p_entity_type, p_entity_id, auth.uid(), p_priority, p_deadline)
    RETURNING id INTO v_request_id;

    RETURN v_request_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour approuver/rejeter une demande
CREATE OR REPLACE FUNCTION process_approval(
    p_request_id UUID,
    p_action TEXT, -- 'approve' ou 'reject'
    p_comment TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
    v_request approval_requests%ROWTYPE;
    v_new_status TEXT;
BEGIN
    SELECT * INTO v_request FROM public.approval_requests WHERE id = p_request_id;

    IF v_request IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Ajouter l'approbation à l'historique
    UPDATE public.approval_requests
    SET
        approvals = approvals || jsonb_build_object(
            'step', v_request.current_step,
            'user_id', auth.uid(),
            'action', p_action,
            'comment', p_comment,
            'at', NOW()
        ),
        current_step = CASE WHEN p_action = 'approve' THEN current_step + 1 ELSE current_step END,
        status = CASE
            WHEN p_action = 'reject' THEN 'rejected'
            ELSE status
        END,
        updated_at = NOW()
    WHERE id = p_request_id;

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- Triggers
-- ============================================================================

-- Trigger pour updated_at
CREATE OR REPLACE FUNCTION update_collaboration_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_teams_updated_at
    BEFORE UPDATE ON public.teams
    FOR EACH ROW EXECUTE FUNCTION update_collaboration_updated_at();

CREATE TRIGGER trigger_team_members_updated_at
    BEFORE UPDATE ON public.team_members
    FOR EACH ROW EXECUTE FUNCTION update_collaboration_updated_at();

CREATE TRIGGER trigger_comments_updated_at
    BEFORE UPDATE ON public.comments
    FOR EACH ROW EXECUTE FUNCTION update_collaboration_updated_at();

CREATE TRIGGER trigger_approval_workflows_updated_at
    BEFORE UPDATE ON public.approval_workflows
    FOR EACH ROW EXECUTE FUNCTION update_collaboration_updated_at();

CREATE TRIGGER trigger_approval_requests_updated_at
    BEFORE UPDATE ON public.approval_requests
    FOR EACH ROW EXECUTE FUNCTION update_collaboration_updated_at();

-- ============================================================================
-- Vérification
-- ============================================================================
SELECT 'Migration 016 completed: Collaboration System' AS status;
