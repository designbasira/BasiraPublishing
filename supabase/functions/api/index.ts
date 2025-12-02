// ========================================
// BasiraPublishing Public API
// Edge Function for REST API access
// ========================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-api-key, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

// Response helper
function jsonResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function errorResponse(message: string, status = 400, code?: string) {
  return jsonResponse({ error: message, code: code || "ERROR" }, status);
}

// ========================================
// API Key Validation
// ========================================
async function validateApiKey(
  supabase: any,
  apiKey: string
): Promise<{ valid: boolean; userId?: string; scopes?: string[]; keyId?: string }> {
  if (!apiKey || !apiKey.startsWith("bp_")) {
    return { valid: false };
  }

  // Extract prefix for lookup
  const keyPrefix = apiKey.substring(0, 11); // bp_xxxxxxxx

  // Hash the full key to compare
  const encoder = new TextEncoder();
  const data = encoder.encode(apiKey);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const keyHash = Array.from(new Uint8Array(hashBuffer), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");

  // Find the key in database
  const { data: keyData, error } = await supabase
    .from("api_keys")
    .select("id, user_id, scopes, is_active, expires_at")
    .eq("key_prefix", keyPrefix)
    .eq("key_hash", keyHash)
    .single();

  if (error || !keyData) {
    return { valid: false };
  }

  // Check if key is active
  if (!keyData.is_active) {
    return { valid: false };
  }

  // Check expiration
  if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
    return { valid: false };
  }

  // Update last_used_at
  await supabase
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", keyData.id);

  return {
    valid: true,
    userId: keyData.user_id,
    scopes: keyData.scopes,
    keyId: keyData.id,
  };
}

// Check if scope is allowed
function hasScope(scopes: string[], required: string): boolean {
  if (scopes.includes("*")) return true;
  if (required === "read") return scopes.includes("read");
  if (required === "write") return scopes.includes("write") || scopes.includes("read");
  if (required === "delete") return scopes.includes("delete");
  return false;
}

// ========================================
// API Routes
// ========================================

// GET /api/projects - List user's projects
async function getProjects(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, description, cover_image, created_at, updated_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return errorResponse("Failed to fetch projects", 500);
  }

  return jsonResponse({ projects: data, count: data.length });
}

// GET /api/projects/:id - Get single project
async function getProject(supabase: any, userId: string, projectId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select(`
      id, name, description, cover_image, created_at, updated_at,
      social_connections (
        id, platform, username, connected, followers_count, posts_count
      )
    `)
    .eq("id", projectId)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    return errorResponse("Project not found", 404);
  }

  return jsonResponse({ project: data });
}

// POST /api/projects - Create project
async function createProject(supabase: any, userId: string, body: any) {
  const { name, description } = body;

  if (!name) {
    return errorResponse("Project name is required", 400);
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({
      user_id: userId,
      name,
      description: description || null,
    })
    .select()
    .single();

  if (error) {
    return errorResponse("Failed to create project", 500);
  }

  return jsonResponse({ project: data }, 201);
}

// PUT /api/projects/:id - Update project
async function updateProject(
  supabase: any,
  userId: string,
  projectId: string,
  body: any
) {
  const { name, description } = body;

  const { data, error } = await supabase
    .from("projects")
    .update({
      name,
      description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error || !data) {
    return errorResponse("Project not found or update failed", 404);
  }

  return jsonResponse({ project: data });
}

// DELETE /api/projects/:id - Delete project
async function deleteProject(supabase: any, userId: string, projectId: string) {
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", userId);

  if (error) {
    return errorResponse("Failed to delete project", 500);
  }

  return jsonResponse({ success: true, message: "Project deleted" });
}

// GET /api/accounts - List connected accounts
async function getAccounts(supabase: any, userId: string, projectId?: string) {
  let query = supabase
    .from("social_connections")
    .select("id, platform, username, connected, followers_count, posts_count, project_id, last_sync_at")
    .eq("user_id", userId);

  if (projectId) {
    query = query.eq("project_id", projectId);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) {
    return errorResponse("Failed to fetch accounts", 500);
  }

  return jsonResponse({ accounts: data, count: data.length });
}

// GET /api/accounts/:id - Get single account
async function getAccount(supabase: any, userId: string, accountId: string) {
  const { data, error } = await supabase
    .from("social_connections")
    .select("*")
    .eq("id", accountId)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    return errorResponse("Account not found", 404);
  }

  // Remove sensitive data
  const { access_token, refresh_token, ...safeData } = data;

  return jsonResponse({ account: safeData });
}

// GET /api/posts - List scheduled posts
async function getPosts(supabase: any, userId: string, params: URLSearchParams) {
  const projectId = params.get("project_id");
  const status = params.get("status"); // draft, scheduled, published, failed
  const limit = parseInt(params.get("limit") || "50");
  const offset = parseInt(params.get("offset") || "0");

  let query = supabase
    .from("scheduled_posts")
    .select("id, content, platforms, scheduled_at, status, project_id, created_at")
    .eq("user_id", userId);

  if (projectId) query = query.eq("project_id", projectId);
  if (status) query = query.eq("status", status);

  const { data, error } = await query
    .order("scheduled_at", { ascending: true })
    .range(offset, offset + limit - 1);

  if (error) {
    return errorResponse("Failed to fetch posts", 500);
  }

  return jsonResponse({ posts: data, count: data.length, limit, offset });
}

// POST /api/posts - Create scheduled post
async function createPost(supabase: any, userId: string, body: any) {
  const { content, platforms, scheduled_at, project_id, media_urls } = body;

  if (!content) {
    return errorResponse("Post content is required", 400);
  }

  if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
    return errorResponse("At least one platform is required", 400);
  }

  const { data, error } = await supabase
    .from("scheduled_posts")
    .insert({
      user_id: userId,
      content,
      platforms,
      scheduled_at: scheduled_at || null,
      project_id: project_id || null,
      media_urls: media_urls || [],
      status: scheduled_at ? "scheduled" : "draft",
    })
    .select()
    .single();

  if (error) {
    return errorResponse("Failed to create post: " + error.message, 500);
  }

  return jsonResponse({ post: data }, 201);
}

// DELETE /api/posts/:id - Delete post
async function deletePost(supabase: any, userId: string, postId: string) {
  const { error } = await supabase
    .from("scheduled_posts")
    .delete()
    .eq("id", postId)
    .eq("user_id", userId);

  if (error) {
    return errorResponse("Failed to delete post", 500);
  }

  return jsonResponse({ success: true, message: "Post deleted" });
}

// GET /api/analytics - Get analytics summary
async function getAnalytics(supabase: any, userId: string, params: URLSearchParams) {
  const projectId = params.get("project_id");
  const platform = params.get("platform");

  let query = supabase
    .from("social_connections")
    .select("platform, followers_count, posts_count, engagement_rate, last_sync_at")
    .eq("user_id", userId)
    .eq("connected", true);

  if (projectId) query = query.eq("project_id", projectId);
  if (platform) query = query.eq("platform", platform);

  const { data, error } = await query;

  if (error) {
    return errorResponse("Failed to fetch analytics", 500);
  }

  // Calculate totals
  const totals = {
    total_followers: 0,
    total_posts: 0,
    platforms_connected: data.length,
  };

  data.forEach((account: any) => {
    totals.total_followers += parseInt(account.followers_count || "0");
    totals.total_posts += parseInt(account.posts_count || "0");
  });

  return jsonResponse({
    analytics: {
      totals,
      by_platform: data,
    },
  });
}

// GET /api/me - Get current user info (based on API key)
async function getMe(supabase: any, userId: string) {
  const { data: user } = await supabase.auth.admin.getUserById(userId);

  if (!user?.user) {
    return errorResponse("User not found", 404);
  }

  return jsonResponse({
    user: {
      id: user.user.id,
      email: user.user.email,
      created_at: user.user.created_at,
    },
  });
}

// ========================================
// Main Handler
// ========================================
serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get API key from header
    const apiKey = req.headers.get("x-api-key") || req.headers.get("authorization")?.replace("Bearer ", "");

    if (!apiKey) {
      return errorResponse("API key required. Use x-api-key header or Bearer token.", 401, "UNAUTHORIZED");
    }

    // Validate API key
    const keyValidation = await validateApiKey(supabase, apiKey);

    if (!keyValidation.valid) {
      return errorResponse("Invalid or expired API key", 401, "INVALID_API_KEY");
    }

    const userId = keyValidation.userId!;
    const scopes = keyValidation.scopes!;

    // Parse URL
    const url = new URL(req.url);
    const pathParts = url.pathname.split("/").filter(Boolean);

    // Remove 'api' prefix if present
    if (pathParts[0] === "api") {
      pathParts.shift();
    }

    const resource = pathParts[0];
    const resourceId = pathParts[1];
    const method = req.method;

    // Parse body for POST/PUT
    let body = {};
    if (method === "POST" || method === "PUT") {
      try {
        body = await req.json();
      } catch {
        body = {};
      }
    }

    // Route requests
    switch (resource) {
      case "me":
        if (method === "GET") {
          return await getMe(supabase, userId);
        }
        break;

      case "projects":
        if (method === "GET" && !resourceId) {
          if (!hasScope(scopes, "read")) return errorResponse("Read scope required", 403);
          return await getProjects(supabase, userId);
        }
        if (method === "GET" && resourceId) {
          if (!hasScope(scopes, "read")) return errorResponse("Read scope required", 403);
          return await getProject(supabase, userId, resourceId);
        }
        if (method === "POST") {
          if (!hasScope(scopes, "write")) return errorResponse("Write scope required", 403);
          return await createProject(supabase, userId, body);
        }
        if (method === "PUT" && resourceId) {
          if (!hasScope(scopes, "write")) return errorResponse("Write scope required", 403);
          return await updateProject(supabase, userId, resourceId, body);
        }
        if (method === "DELETE" && resourceId) {
          if (!hasScope(scopes, "delete")) return errorResponse("Delete scope required", 403);
          return await deleteProject(supabase, userId, resourceId);
        }
        break;

      case "accounts":
        if (method === "GET" && !resourceId) {
          if (!hasScope(scopes, "read")) return errorResponse("Read scope required", 403);
          return await getAccounts(supabase, userId, url.searchParams.get("project_id") || undefined);
        }
        if (method === "GET" && resourceId) {
          if (!hasScope(scopes, "read")) return errorResponse("Read scope required", 403);
          return await getAccount(supabase, userId, resourceId);
        }
        break;

      case "posts":
        if (method === "GET") {
          if (!hasScope(scopes, "read")) return errorResponse("Read scope required", 403);
          return await getPosts(supabase, userId, url.searchParams);
        }
        if (method === "POST") {
          if (!hasScope(scopes, "write")) return errorResponse("Write scope required", 403);
          return await createPost(supabase, userId, body);
        }
        if (method === "DELETE" && resourceId) {
          if (!hasScope(scopes, "delete")) return errorResponse("Delete scope required", 403);
          return await deletePost(supabase, userId, resourceId);
        }
        break;

      case "analytics":
        if (method === "GET") {
          if (!hasScope(scopes, "read")) return errorResponse("Read scope required", 403);
          return await getAnalytics(supabase, userId, url.searchParams);
        }
        break;

      default:
        // API documentation endpoint
        if (!resource || resource === "" || resource === "docs") {
          return jsonResponse({
            name: "BasiraPublishing API",
            version: "1.0.0",
            documentation: "https://basirapublishing.com/docs/api",
            endpoints: {
              "GET /api/me": "Get current user info",
              "GET /api/projects": "List all projects",
              "GET /api/projects/:id": "Get single project with accounts",
              "POST /api/projects": "Create new project",
              "PUT /api/projects/:id": "Update project",
              "DELETE /api/projects/:id": "Delete project",
              "GET /api/accounts": "List connected social accounts",
              "GET /api/accounts/:id": "Get single account details",
              "GET /api/posts": "List scheduled posts",
              "POST /api/posts": "Create scheduled post",
              "DELETE /api/posts/:id": "Delete post",
              "GET /api/analytics": "Get analytics summary",
            },
            authentication: "Include API key in x-api-key header or as Bearer token",
            scopes: {
              read: "Read projects, accounts, posts, analytics",
              write: "Create and update projects and posts",
              delete: "Delete projects and posts",
            },
          });
        }
    }

    return errorResponse("Endpoint not found", 404, "NOT_FOUND");
  } catch (error: any) {
    console.error("API Error:", error);
    return errorResponse("Internal server error: " + error.message, 500, "INTERNAL_ERROR");
  }
});
