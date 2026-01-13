// Cloudflare Worker — BTX IA proxy para OpenAI
// Configure o segredo OPENAI_API_KEY em: Settings > Variables and Secrets (tipo: Secret)
//
// Rotas:
//  - POST /api  { input: string, model?: string }
//
// Observação: CORS liberado para facilitar GitHub Pages. Se quiser travar, eu te mostro como.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (url.pathname === "/api" && request.method === "POST") {
      try {
        const body = await request.json();
        const input = String(body?.input || "").trim();
        const model = String(body?.model || "gpt-5-nano");

        if (!input) {
          return json({ error: { message: "Campo 'input' vazio." } }, 400);
        }
        if (!env.OPENAI_API_KEY) {
          return json({ error: { message: "Segredo OPENAI_API_KEY não configurado no Worker." } }, 500);
        }

        // Chamada para Responses API
        const upstream = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model,
            input
          })
        });

        const data = await upstream.json().catch(() => ({}));

        if (!upstream.ok) {
          return json({ error: { message: data?.error?.message || ("Erro OpenAI " + upstream.status), raw: data } }, upstream.status);
        }

        // Tenta extrair texto de forma robusta
        const text = extractText(data);
        return json({ text }, 200);
      } catch (e) {
        return json({ error: { message: e?.message || String(e) } }, 500);
      }
    }

    return new Response("BTX IA Worker ok. Use POST /api", { status: 200, headers: corsHeaders() });
  }
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}

function extractText(data) {
  // Respostas podem vir em formatos diferentes; tentamos o mais comum
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text;

  // fallback: percorrer output
  const out = data?.output;
  if (Array.isArray(out)) {
    let acc = "";
    for (const item of out) {
      const content = item?.content;
      if (Array.isArray(content)) {
        for (const c of content) {
          if (c?.type === "output_text" && typeof c?.text === "string") acc += c.text;
          if (c?.type === "text" && typeof c?.text === "string") acc += c.text;
        }
      }
    }
    if (acc.trim()) return acc.trim();
  }

  // último recurso
  try { return JSON.stringify(data, null, 2); } catch { return String(data); }
}
