# Nintendo Pulse (Serverless Vercel)

Uma plataforma premium de curadoria de notícias focada no ecossistema Nintendo (Switch, Switch 2, Pokémon, Mario, etc). Desenvolvida com Vue 3, Vite e funções Serverless na Vercel.

## 🚀 Arquitetura Serverless
O projeto abandonou a infraestrutura Node/Express tradicional (que exige um servidor 24/7) e agora funciona em **Serverless via Vercel**.
- **Frontend:** Vue 3 + Vite.
- **Backend (API):** Serverless Functions em `/api` executadas sob demanda.
- **Cron:** Gerenciado pelo Vercel Cron.
- **Storage:** Flexível (JSON local em dev, Vercel Blob em prod).

## 🛠 Tecnologias Principais
- Vue 3 + Vite
- Vercel Serverless Functions (`/api/*`)
- Vercel Blob Storage
- RSS Parser & Cheerio
- Integração com Google Gemini (IA)
- Integração com Discord (Webhooks)

## 📦 Como rodar localmente

1. Clone o repositório e instale as dependências:
   ```bash
   npm install
   ```

2. Crie e configure seu `.env`:
   ```bash
   cp .env.example .env
   ```

3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
   *Nota: O Vite iniciará em `localhost:5173`. Como não temos mais um backend Express rodando em porta separada, os endpoints `/api` são resolvidos nativamente em produção, mas localmente você pode usar `vercel dev` para emular as serverless functions ou adaptar o roteamento.*

## ☁️ Deploy na Vercel

1. Suba o projeto para um repositório Git.
2. Importe o projeto no painel da Vercel.
3. Nas variáveis de ambiente, adicione o conteúdo do seu `.env`.
   - **Crucial:** Defina `STORAGE_DRIVER=vercel-blob` em produção.
4. Adicione um Vercel Blob ao seu projeto.
5. O Deploy fará automaticamente o hook no `vercel.json` configurando os rewrites e o Cron.

## 🛡️ Endpoints da API

- `GET /api/news` - Retorna as últimas notícias persistidas e o status do sistema.
- `POST /api/force-run` - Dispara o pipeline inteiro (Protegido por Bearer `CRON_SECRET`).
- `GET /api/cron-news` - Rota oficial para ser chamada pelo Vercel Cron Job (Protegido).

## ✨ Checklist de Produção
- [ ] Chave Gemini Válida configurada.
- [ ] Webhook do Discord configurado.
- [ ] `CRON_SECRET` complexo gerado e configurado.
- [ ] Vercel Blob criado no dashboard e linkado ao projeto.
- [ ] Variável `STORAGE_DRIVER=vercel-blob` configurada.

---
*Criado para a melhor experiência dos fãs da Nintendo.*
