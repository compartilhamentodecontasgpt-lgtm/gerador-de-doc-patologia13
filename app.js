/* BTX IA PWA — front-end
   IMPORTANTE: não coloque a chave aqui. A chave fica no Cloudflare Worker como segredo (OPENAI_API_KEY).
*/
const WORKER_BASE_URL = ""; // <-- COLE AQUI a URL do seu Worker. Ex.: "https://btx-aprox.seuuser.workers.dev"
const DEFAULT_MODEL = "gpt-5-nano"; // modelo padrão (pode ajustar no Worker também)

const $ = (id) => document.getElementById(id);

function setStatus(msg){ $("status").textContent = msg; }
function setOut(msg){ $("out").textContent = msg || ""; }

async function callAI(prompt){
  if(!WORKER_BASE_URL){
    throw new Error("Falta configurar WORKER_BASE_URL no app.js (URL do seu Worker).");
  }

  const url = WORKER_BASE_URL.replace(/\/$/,'') + "/api";
  const payload = { input: prompt, model: DEFAULT_MODEL };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type":"application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(()=> ({}));
  if(!res.ok){
    const msg = data?.error?.message || data?.message || ("Erro HTTP " + res.status);
    throw new Error(msg);
  }

  // data.text vindo do Worker (string pronta)
  return data.text || "";
}

function bind(){
  $("btnRun").addEventListener("click", async ()=>{
    const prompt = $("prompt").value.trim();
    if(!prompt){
      setOut("");
      setStatus("Escreve a pergunta primeiro 🙂");
      $("prompt").focus();
      return;
    }

    $("btnRun").disabled = true;
    setStatus("Consultando IA…");
    setOut("");

    try{
      const ans = await callAI(prompt);
      setOut(ans || "(sem resposta)");
      setStatus("Ok.");
    }catch(e){
      setOut("ERRO: " + (e?.message || e));
      setStatus("Falhou.");
    }finally{
      $("btnRun").disabled = false;
    }
  });

  $("btnClear").addEventListener("click", ()=>{
    $("prompt").value = "";
    setOut("");
    setStatus("Pronto.");
    $("prompt").focus();
  });
}

async function registerSW(){
  if(!("serviceWorker" in navigator)) return;
  try{
    await navigator.serviceWorker.register("./sw.js");
  }catch(e){
    // silencioso
  }
}

bind();
registerSW();
