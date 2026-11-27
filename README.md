# Amigo Secreto — Clube do Livro Online

Aplicação web completa de **Amigo Secreto** com auto-cadastro por link, dicas de livros/presentes, restrições de pares, sorteio atômico no servidor (backtracking) e **sigilo absoluto em nível de banco de dados (Row Level Security)** — nem o organizador consegue ver quem tirou quem.

Pronta para rodar **100% online e gratuitamente** usando **Next.js (App Router) + Tailwind CSS + Supabase + Vercel**.

---

## Segurança e Garantias Implementadas
- **Sigilo absoluto (RLS):** na tabela `matches`, a política de `SELECT` permite leitura **apenas** quando `auth.uid() = giver_user_id`. Operações de `INSERT`, `UPDATE` e `DELETE` pelo cliente são totalmente bloqueadas.
- **Zero repetições e zero auto-sorteio:** constraints no PostgreSQL `UNIQUE (group_id, giver_id)`, `UNIQUE (group_id, receiver_id)` e `CHECK (giver_id <> receiver_id)`.
- **Sorteio 100% no servidor:** executado em `POST /api/groups/[id]/draw` usando `SUPABASE_SERVICE_ROLE_KEY` (somente servidor) com backtracking + heurística MRV + embaralhamento aleatório, gravando todos os pares e travando o grupo em uma única transação atômica via função SQL `commit_draw`.

---

## Guia Passo a Passo de Deploy (100% Gratuito)

### Passo 1 — Criar o projeto no Supabase
1. Acesse [supabase.com](https://supabase.com), crie uma conta gratuita e clique em **New Project**.
2. Escolha um nome (ex.: `amigo-secreto-clube`), defina uma senha forte para o banco e selecione a região mais próxima (ex.: **South America — São Paulo**).
3. Aguarde a criação do banco finalizar (~1 minuto).

### Passo 2 — Desativar confirmação de e-mail (Importante no plano gratuito)
O plano gratuito do Supabase tem limite baixo de envio de e-mails por hora no SMTP padrão. Para evitar que membros do clube fiquem bloqueados ao se cadastrar no mesmo dia:
1. No painel do Supabase, vá em **Authentication → Providers → Email**.
2. Desmarque a opção **Confirm email**.
3. Clique em **Save**.

### Passo 3 — Rodar o script SQL no Supabase
1. No menu lateral do Supabase, clique em **SQL Editor → New query**.
2. Abra o arquivo [`supabase/schema.sql`](./supabase/schema.sql) deste repositório, copie **todo o conteúdo** e cole no editor.
3. Clique em **Run** (ou `Ctrl + Enter`).
4. Confirme que apareceu `Success. No rows returned`. Isso cria as tabelas (`groups`, `participants`, `restrictions`, `matches`), todas as constraints `UNIQUE`/`CHECK`, as políticas de RLS e as funções `get_group_invite_info` e `commit_draw`.

### Passo 4 — Copiar as 3 chaves do Supabase
1. Vá em **Project Settings → API** (ou **Data API / API Keys**).
2. Anote os três valores abaixo (eles serão usados na Vercel e no seu `.env.local` se rodar localmente):
   - `NEXT_PUBLIC_SUPABASE_URL` → **Project URL**
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → chave pública **anon**
   - `SUPABASE_SERVICE_ROLE_KEY` → chave secreta **service_role** *(nunca compartilhe nem exponha no frontend)*

### Passo 5 — Subir o código para o GitHub
No terminal, dentro da pasta `C:\Projetos\amigo-secreto-clube-do-livro`:

```bash
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/amigo-secreto-clube-do-livro.git
git push -u origin main
```

### Passo 6 — Conectar na Vercel e publicar
1. Acesse [vercel.com](https://vercel.com) com sua conta do GitHub e clique em **Add New → Project**.
2. Selecione o repositório `amigo-secreto-clube-do-livro` e clique em **Import**.
3. Na seção **Environment Variables**, adicione as 3 variáveis exatamente com estes nomes:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Clique em **Deploy**. Em ~1 minuto seu link público estará no ar!

---

## Rodar Localmente (Opcional)

1. Copie `.env.example` para `.env.local` e preencha com as 3 chaves do Supabase.
2. Instale as dependências e rode o servidor de desenvolvimento:

```bash
npm install
npm run dev
```

3. Rodar testes unitários e verificação de tipos:

```bash
npm test
npm run typecheck
npm run build
```
