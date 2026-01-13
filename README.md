# BTX IA PWA (Opção 2 — GitHub Pages + Cloudflare Worker)

Este projeto é um **PWA simples** com um botão de IA.
A **chave da OpenAI fica no Cloudflare Worker** (segredo), então **não vaza no navegador**.

## 1) Subir o PWA no GitHub Pages
1. Crie um repositório (ex.: `btx-ia-pwa`)
2. Envie os arquivos da pasta raiz (index.html, app.js, style.css, etc.)
3. Ative GitHub Pages (Settings → Pages → Deploy from branch)

## 2) Criar o Worker (proxy)
No Cloudflare:
1. Workers & Pages → Create → Worker
2. Cole o conteúdo de `worker/worker.js` no editor
3. Em **Settings → Variables and Secrets**
   - Add → **Secret**
   - Nome: `OPENAI_API_KEY`
   - Valor: cole sua chave `sk-proj-...`
4. Clique em **Deploy**.

## 3) Ligar o PWA ao Worker
Abra `app.js` e ajuste:

```js
const WORKER_BASE_URL = "https://SEU-WORKER.workers.dev";
```

Depois faça commit/push no GitHub (ou reupload) e teste.

## Dica de segurança (opcional)
Hoje o Worker permite `Access-Control-Allow-Origin: *`.
Quando estiver pronto pra produção, dá pra travar para só aceitar seu domínio do GitHub Pages.
