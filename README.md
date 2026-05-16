# Missões da Ayla

Sistema gamificado de tarefas e recompensas para uma criança de 8 anos. Dois aplicativos sincronizados em tempo real: **tablet da Ayla** (`/`) e **celular do pai** (`/pai`).

## O que tem nesta Fase 1 (MVP)

- **Tela da Ayla** (`/`) — tablet
  - Header colorido com nível, XP, moedas, sequência
  - Anel de progresso das missões do dia
  - 3 abas: **Missões** (diárias / semanais / quinzenais), **Prêmios**, **Progresso**
  - Marcar tarefa → fica `pendente` aguardando aprovação do pai
  - Confirmação antes de resgatar prêmio
  - Conquistas (badges) na aba Progresso

- **Tela do Pai** (`/pai`) — celular, com PIN
  - Lista de aprovações pendentes (✓ aprovar / ✕ rejeitar)
  - Visão do dia de hoje (status de cada tarefa)
  - Botão **Bônus do pai** (dar XP extra fora da lista)
  - **Dia especial** (sequência não zera em feriados/viagens)
  - Histórico dos últimos 7 dias (tarefas aprovadas + bônus)
  - Bloquear sessão a qualquer momento

- **Realtime** — qualquer mudança aparece nos dois dispositivos sem precisar atualizar

---

## Passo a passo de setup

### 1. Instalar dependências

```powershell
npm install
```

### 2. Criar o projeto no Supabase

1. Acesse https://supabase.com e crie uma conta gratuita
2. **New project** → escolha região mais próxima (South America - São Paulo)
3. Anote a senha do banco (não vamos usar direto, mas Supabase pede)
4. Aguarde o projeto provisionar (~2 min)

### 3. Rodar as migrations no Supabase

1. No painel do Supabase, vá em **SQL Editor**
2. Cole o conteúdo de `supabase/migrations/001_initial_schema.sql` e clique **Run**
3. Depois cole o conteúdo de `supabase/seed.sql` e clique **Run**

### 4. (Opcional) Habilitar Storage para fotos

Necessário só se quiser usar comprovação por foto:

1. Painel Supabase → **Storage** → **New bucket**
2. Nome: `proof-photos`
3. Marque **Public bucket**
4. Crie

### 5. Copiar as chaves do Supabase

1. Painel Supabase → **Project Settings** → **API**
2. Copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 6. Criar `.env.local`

Copie o arquivo `.env.local.example` para `.env.local` e preencha:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://seuprojeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
NEXT_PUBLIC_PAI_PIN=1234
NEXT_PUBLIC_CHILD_NAME=Ayla Pinheiro
NEXT_PUBLIC_TZ=America/Manaus
```

> ⚠️ **Mude o PIN!** Não deixe 1234. Escolha 4-6 dígitos que a Ayla não vai adivinhar.

### 7. Rodar localmente

```powershell
npm run dev
```

Abra:
- http://localhost:3000 — tela da Ayla
- http://localhost:3000/pai — painel do pai (vai pedir o PIN)

---

## Deploy no Vercel

1. Crie conta em https://vercel.com (login com GitHub)
2. Suba este projeto pro GitHub
3. No Vercel: **Add New → Project** → selecione o repositório
4. Em **Environment Variables**, cole as mesmas variáveis do `.env.local`
5. **Deploy**
6. Você vai receber uma URL `https://seu-projeto.vercel.app`
   - Tablet da Ayla: `https://seu-projeto.vercel.app`
   - Seu celular: `https://seu-projeto.vercel.app/pai`

### Instalar como app no tablet

1. Abra a URL no Chrome/Safari do tablet
2. Menu → **Adicionar à tela inicial**
3. Vira um ícone como app nativo (PWA)

---

## Como usar no dia a dia

1. **Ayla** abre o tablet, vê as missões do dia, marca o que fez (vira ⏳ pendente)
2. **Você** abre seu celular, vê as pendentes, aprova (✓) ou pede pra refazer (✕)
3. Ao aprovar, ela ganha XP **e** moedas (mesma quantidade)
4. Ela troca moedas por prêmios na aba **Prêmios**
5. Se completar **todas** as diárias num dia, a sequência sobe +1
6. Em viagem/feriado, ative **Dia especial** no painel do pai pra preservar a sequência
7. Quer reconhecer algo fora da lista? Botão **Bônus do pai** dá XP extra

---

## Fase 2 (já planejada, ainda não implementada)

O schema já está preparado para:

- **Comprovação por foto** — campo `photo_url` em `completions`, bucket `proof-photos` criado
- **Conquistas automáticas** — tabela `achievements` já populada; falta o gatilho que desbloqueia (ex: "7 dias seguidos")
- **Relatórios com filtro de data** — view do pai mostra só últimos 7 dias; falta tela de relatório completo
- **Modal de level up** — calcula nível mas não tem animação ao subir
- **Animação +XP flutuante** — keyframe `float-up` definido, falta engatar
- **CRUD de tarefas e prêmios na tela do pai** — schema permite, falta UI
- **Reset automático** — agora os períodos viram chave (`yyyy-MM-dd`, `yyyy-Www`, `yyyy-BWxx`); reset é implícito porque as tarefas do dia/semana/quinzena novos não têm `completions` registrados

---

## Estrutura

```
app-ayla/
├── app/
│   ├── layout.tsx           # raiz + fontes Fredoka/Nunito
│   ├── globals.css          # tailwind + tema
│   ├── page.tsx             # tela Ayla
│   └── pai/page.tsx         # tela pai (com PinGate)
├── components/
│   ├── SetupGuard.tsx       # avisa se Supabase não está configurado
│   ├── PinGate.tsx          # PIN da tela do pai
│   ├── ayla/                # componentes da tela Ayla
│   └── pai/                 # componentes do painel do pai
├── lib/
│   ├── env.ts               # variáveis de ambiente
│   ├── types.ts             # tipos TS
│   ├── periods.ts           # chaves de período (daily/weekly/biweekly)
│   ├── levels.ts            # cálculo de nível
│   ├── queries.ts           # leituras + mutações no Supabase
│   └── supabase/client.ts   # cliente Supabase browser
├── supabase/
│   ├── migrations/001_initial_schema.sql
│   └── seed.sql
└── public/manifest.json     # PWA
```

---

## Troubleshooting

**"🚧 Configuração pendente"** — você não criou `.env.local` ou as chaves estão erradas.

**Tarefas não aparecem** — você não rodou `seed.sql`. Volte na etapa 3.

**Realtime não funciona** — confira que as tabelas estão na publication. O SQL da migration já faz isso, mas se executou em pedaços talvez tenha pulado.

**PIN não funciona** — limpe o `localStorage` do navegador ou redefina `NEXT_PUBLIC_PAI_PIN` no `.env.local` e rode `npm run dev` de novo.

**Erros de tipo no TS** — rode `npm install` de novo. Se persistir, delete `.next/` e tente.
