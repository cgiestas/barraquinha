<div align="center">

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" width="180" height="120" role="img" aria-label="Logo Barraquinha">
  <!-- Sombra suave ao fundo -->
  <ellipse cx="90" cy="108" rx="56" ry="7" fill="#24382c" fill-opacity="0.14"/>
  <!-- Balcão da barraquinha -->
  <rect x="34" y="66" width="112" height="36" rx="8" fill="#fffdf9" stroke="#24382c" stroke-width="2.5"/>
  <rect x="44" y="75" width="92" height="18" rx="4" fill="#f8f4ec"/>
  <!-- Detalhes decorativos no balcão -->
  <circle cx="62" cy="84" r="5" fill="#e6653e"/>
  <circle cx="76" cy="84" r="5" fill="#f0d96f"/>
  <rect x="90" y="79" width="34" height="10" rx="5" fill="#3e9864" fill-opacity="0.25"/>
  <!-- Toldo listrado -->
  <path d="M24 44 L36 20 L144 20 L156 44 Z" fill="#e6653e" stroke="#24382c" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M53 20 L48 44 L66 44 L69 20 Z" fill="#f0d96f"/>
  <path d="M85 20 L84 44 L96 44 L95 20 Z" fill="#fffdf9"/>
  <path d="M111 20 L114 44 L132 44 L127 20 Z" fill="#f0d96f"/>
  <!-- Ondas da barra do toldo -->
  <path d="M24 44 Q33 54 42 44 Q51 54 60 44 Q69 54 78 44 Q87 54 96 44 Q105 54 114 44 Q123 54 132 44 Q141 54 156 44" fill="none" stroke="#24382c" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Hastes laterais -->
  <line x1="38" y1="48" x2="38" y2="66" stroke="#24382c" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="142" y1="48" x2="142" y2="66" stroke="#24382c" stroke-width="2.5" stroke-linecap="round"/>
</svg>

# Barraquinha.

**Plataforma Comunitária de Exposição e Conexão para Feiras de Artesanato Local**

*CS1991 — Projeto Integrador II (2026/2) · DECSI / UFOP*  
*Aluna:* Christiane Barros Giestas Soares

</div>

---

## Sobre o Projeto

As feiras de artesanato local têm papel essencial na economia criativa, na geração de renda familiar e na preservação cultural, mas muitos expositores dependem quase exclusivamente do movimento presencial nos dias e horários da feira.

O **Barraquinha** é uma aplicação web responsiva (*mobile-first*) com viés extensionista criada para conectar artesãos locais aos visitantes da comunidade: permite divulgar catálogos de peças artesanais, sinalizar presença e horários em feiras e abrir contato direto com os expositores (como WhatsApp e redes sociais), **sem gateway de pagamento ou intermediação financeira**.

---

## Funcionalidades Implementadas

* **Passeio pelas barraquinhas e catálogo:** navegação entre expositores, busca por nome de barraquinha, cidade, categoria ou peça, e filtragem por categoria na vitrine.
* **Conta e autenticação de artesão:** cadastro e login com senha criptografada (`bcryptjs`) e token JWT, garantindo edição restrita ao próprio expositor.
* **Gestão de peças (CRUD) e upload de fotos:** adicionar, editar e remover produtos com envio de imagens armazenadas no servidor.
* **Perfil, agenda de feira e contatos:** edição de bio, localização, links sociais e WhatsApp (com mensagem pré-preenchida por peça), além da sinalização de dias, horários e local da feira.
* **Temas e acessibilidade visual:** alternância persistente entre modo claro e escuro em todas as telas e extração dinâmica de paleta de cores a partir da peça escolhida.

---

## Arquitetura e Tecnologias

O sistema é dividido em duas aplicações que se comunicam via API REST:

* **Frontend:** React, TypeScript, Vite, React Router e Tailwind CSS.
* **Backend:** Node.js, Express, SQLite (`sqlite` / `sqlite3`), JWT (`jsonwebtoken`), `bcryptjs` e upload de arquivos com `multer`.

```text
barraquinha/
├── barraquinha_backend/       # API REST + SQLite + uploads de imagens
│   ├── src/
│   │   ├── database.js        # Criação e conexão com barraquinha.db
│   │   ├── middleware/auth.js # Verificação do token JWT
│   │   ├── routes/            # Rotas de auth, artesãos e produtos
│   │   └── server.js          # Servidor Express, /api/upload e seed inicial
│   └── package.json
└── src/                       # Aplicação web React (frontend)
    ├── pages/                 # Home, Vitrine, Cadastro, Login e Configurações
    ├── components/            # Menu lateral, SVG da barraquinha e seletores
    ├── services/api.ts        # Cliente HTTP para comunicação com o backend
    └── App.tsx
```

---

## Como Rodar Localmente

### Pré-requisitos
* **Node.js** (versão 18+ ou 22+) e **npm** instalados.

### 1. Subir o Backend (`porta 3001`)

```bash
cd barraquinha_backend
npm install
npm run dev
```

O servidor iniciará em `http://localhost:3001` e criará automaticamente o banco `barraquinha.db` e a pasta `uploads/`. Para conferir os dados iniciais, acesse `http://localhost:3001/api/artesaos`.

### 2. Subir o Frontend

Em outro terminal, na raiz do projeto frontend:

```bash
npm install
npm run dev
```

Opcionalmente, crie um arquivo `.env` na raiz do frontend caso queira apontar explicitamente para a API:

```env
VITE_API_URL=http://localhost:3001/api
```

---

## Implantação (Resumo)

* **Frontend (Vercel):** publicado como aplicação estática/SPA com Vite, configurando a variável de ambiente `VITE_API_URL` com a URL pública do backend + `/api` e redirecionamento para `index.html` em rotas do React Router.
* **Backend (Render):** publicado como *Web Service* Node.js a partir da pasta `barraquinha_backend` (`npm install` no build e `npm start` na execução), com a variável `JWT_SECRET` configurada.
* **Observações da camada gratuita:** instâncias gratuitas podem adormecer após períodos sem tráfego (causando demora na primeira requisição) e reiniciar o sistema de arquivos efêmero, o que deve ser considerado na demonstração e evolução do sistema.

---

## Contexto Acadêmico

Projeto desenvolvido individualmente na disciplina **CS1991 — Projeto Integrador II (UFOP, 2026/2)**, alinhado às etapas de Planejamento, Requisitos, Modelagem, Desenvolvimento/Testes e Implantação/Apresentação.