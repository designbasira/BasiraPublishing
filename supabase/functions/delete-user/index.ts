import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email } = await req.json()

    if (!email) {
      return new Response(
        JSON.stringify({ success: false, error: 'Email is required' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // Create Supabase admin client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // 1. Find user by email
    const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers()

    if (listError) {
      console.error('Error listing users:', listError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to find user' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const user = users.find(u => u.email?.toLowerCase() === email.toLowerCase())

    if (!user) {
      return new Response(
        JSON.stringify({ success: false, error: 'User not found', userNotFound: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      )
    }

    const userId = user.id

    // 2. Delete user data from all tables
    let deletionStats = {
      projects: 0,
      social_connections: 0,
      preferences: false,
      user_deleted: false
    }

    // Delete social connections
    const { data: deletedConnections } = await supabaseAdmin
      .from('social_connections')
      .delete()
      .eq('user_id', userId)
      .select('id')
    deletionStats.social_connections = deletedConnections?.length || 0

    // Delete projects
    const { data: deletedProjects } = await supabaseAdmin
      .from('projects')
      .delete()
      .eq('user_id', userId)
      .select('id')
    deletionStats.projects = deletedProjects?.length || 0

    // Delete user preferences
    const { error: prefsError } = await supabaseAdmin
      .from('user_preferences')
      .delete()
      .eq('user_id', userId)
    deletionStats.preferences = !prefsError

    // Delete API keys
    await supabaseAdmin
      .from('api_keys')
      .delete()
      .eq('user_id', userId)

    // Delete 2FA settings
    await supabaseAdmin
      .from('user_2fa_settings')
      .delete()
      .eq('user_id', userId)

    // Delete user profile
    await supabaseAdmin
      .from('user_profiles')
      .delete()
      .eq('id', userId)

    // Delete drafts
    await supabaseAdmin
      .from('drafts')
      .delete()
      .eq('user_id', userId)

    // Delete scheduled posts
    await supabaseAdmin
      .from('scheduled_posts')
      .delete()
      .eq('user_id', userId)

    // Delete notifications
    await supabaseAdmin
      .from('notifications')
      .delete()
      .eq('user_id', userId)

    // Delete keyword queries
    await supabaseAdmin
      .from('keyword_queries')
      .delete()
      .eq('user_id', userId)

    // 3. Delete the user from auth.users
    const { error: deleteUserError } = await supabaseAdmin.auth.admin.deleteUser(userId)

    if (deleteUserError) {
      console.error('Error deleting user:', deleteUserError)
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Failed to delete user account',
          dataDeleted: deletionStats
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    deletionStats.user_deleted = true

    return new Response(
      JSON.stringify({
        success: true,
        message: 'User and all data deleted successfully',
        data: deletionStats
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error) {
    console.error('Error in delete-user function:', error)
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
