export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: {
          "content-type": "application/json",
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "authorization, content-type",
          "access-control-allow-methods": "GET, POST, OPTIONS",
        },
      });
    if (request.method === "OPTIONS") return json({ ok: true });

    // Placeholder auth routes. OAuth apps and secrets are still needed:
    // create a GitHub OAuth app (callback: /auth/github/callback) and a
    // Google OAuth client (callback: /auth/google/callback), then set
    // GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GOOGLE_CLIENT_ID and
    // GOOGLE_CLIENT_SECRET in Cloudflare. Until then these routes redirect
    // to the providers with placeholder client IDs. For email, set
    // EMAIL_AUTH_URL to the real email/magic-link provider login URL.
    if (url.pathname === "/auth/github") {
      const target = new URL("https://github.com/login/oauth/authorize");
      target.searchParams.set("client_id", env?.GITHUB_CLIENT_ID || "PLACEHOLDER_GITHUB_CLIENT_ID");
      target.searchParams.set("redirect_uri", url.origin + "/auth/github/callback");
      target.searchParams.set("scope", "read:user user:email");
      target.searchParams.set("state", crypto.randomUUID());
      return Response.redirect(target.toString(), 302);
    }
    if (url.pathname === "/auth/google") {
      const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      target.searchParams.set("client_id", env?.GOOGLE_CLIENT_ID || "PLACEHOLDER_GOOGLE_CLIENT_ID");
      target.searchParams.set("redirect_uri", url.origin + "/auth/google/callback");
      target.searchParams.set("response_type", "code");
      target.searchParams.set("scope", "openid email profile");
      target.searchParams.set("state", crypto.randomUUID());
      return Response.redirect(target.toString(), 302);
    }
    if (url.pathname === "/auth/email") {
      const target = new URL(env?.EMAIL_AUTH_URL || "https://example.com/email-auth");
      target.searchParams.set("redirect_uri", url.origin + "/auth/email/callback");
      return Response.redirect(target.toString(), 302);
    }

    if (url.pathname === "/v1/keys" && request.method === "POST") {
      const apiKey = "palm_" + crypto.randomUUID();
      return json({ api_key: apiKey, key: apiKey });
    }
    if (url.pathname === "/v1/chat") {
      const auth = request.headers.get("authorization") || "";
      if (!auth.startsWith("Bearer palm_"))
        return json({ error: "invalid_api_key" }, 401);
      let body = {};
      try { body = await request.json(); } catch {}
      return json({
        id: "chatcmpl-" + crypto.randomUUID(),
        model: body.model || "palm-1",
        choices: [{ message: { role: "assistant", content: "Hello from PalmAI" } }],
      });
    }
    if (url.pathname === "/")
      return json({
        ok: true,
        service: "palmai-api",
        endpoints: [
          "POST /v1/keys",
          "POST /v1/chat",
          "GET /auth/github",
          "GET /auth/google",
          "GET /auth/email",
        ],
      });
    return json({ error: "not_found" }, 404);
  },
};
