# Sistema de Manutenção de Equipamentos

## Descrição

Sistema web interno para controle da manutenção de equipamentos de uma empresa, substituindo planilhas e registros manuais.

Funcionalidades:

- Login com e-mail e senha (Firebase Authentication), logout, recuperação de senha e proteção das páginas.
- Dashboard com equipamentos ativos, em manutenção, manutenções preventivas e ordens em aberto, calculados a partir do banco.
- Cadastro de equipamentos (nome, patrimônio, categoria, local, data de aquisição, status e foto) com pesquisa.
- Cadastro de categorias, locais (endereço preenchido pelo ViaCEP) e técnicos.
- Ordens de serviço: abrir, alterar status, concluir manutenção e consultar histórico.
- Histórico de manutenções por equipamento e geral, com filtros.
- Upload da foto do equipamento no Supabase Storage.
- Perfis de acesso: **Administrador** (acesso total) e **Técnico** (visualiza equipamentos e atualiza ordens de serviço).

## Tecnologias utilizadas

- **Front-end:** HTML5, CSS3, Bootstrap 5, JavaScript (ES6+)
- **Back-end:** Node.js, Express
- **Banco de dados:** Supabase PostgreSQL
- **ORM:** Prisma
- **Autenticação:** Firebase Authentication
- **Arquivos:** Supabase Storage
- **API externa:** ViaCEP
- **Testes:** Postman (`docs/postman_collection.json`)
- **Deploy:** Render (API) e Firebase Hosting (front-end)
- **Versionamento:** Git e GitHub

## Estrutura do projeto

```
frontend/
├── css/            estilos
├── js/             scripts de cada página (auth.js, firebase.js e config.js são compartilhados)
├── images/
├── pages/          uma pasta por tela
├── login.html
└── index.html

backend/
├── config/         conexão com Prisma, Firebase Admin e Supabase
├── controllers/    recebem a requisição e devolvem a resposta
├── routes/         rotas da API
├── services/       regras de negócio e acesso ao banco
├── models/         validação e formatação dos dados
├── prisma/         schema e migrations
├── middleware/     autenticação, permissões, upload e erros
└── app.js          ponto de entrada da API

docs/               coleção do Postman
```

## Instruções de execução

### 1. Banco de dados e Storage (Supabase)

1. Crie um projeto no Supabase.
2. Em **Project Settings > Database**, copie as connection strings (pooler na porta 6543 e conexão direta na porta 5432).
3. Em **Storage**, crie um bucket **público** chamado `equipments`.
4. Em **Project Settings > API**, copie a URL do projeto e a `service_role key`.

### 2. Firebase

1. No console do Firebase, ative **Authentication > E-mail/senha**.
2. Em **Configurações do projeto > Contas de serviço**, gere uma nova chave privada (usada pelo backend).

### 3. Backend

```bash
cd backend
cp .env.example .env      # preencha com os dados do Supabase e do Firebase
npm install
npx prisma migrate deploy # cria as tabelas no Supabase
npm run dev
```

A API sobe em `http://localhost:3000`. O e-mail definido em `ADMIN_EMAIL` vira administrador no primeiro login. Os demais usuários entram como técnicos e o administrador pode alterar o perfil na tela de Usuários.

### 4. Front-end

Abra a pasta `frontend` com o Live Server do VS Code (porta 5500) e acesse `login.html`.

O endereço da API fica em `frontend/js/config.js`: local usa `localhost:3000`, publicado usa a URL do Render.

### 5. Deploy

**API no Render:** crie um Web Service a partir do repositório (o `render.yaml` já tem a configuração), com Root Directory `backend`, Build Command `npm install && npx prisma migrate deploy` e Start Command `npm start`. Cadastre as variáveis do `.env` no painel. Depois, atualize `PRODUCTION_API` em `frontend/js/config.js` com a URL gerada.

**Front-end no Firebase Hosting:**

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

Adicione o domínio do Hosting em **Authentication > Settings > Authorized domains** e na variável `CORS_ORIGIN` do Render.

## Links

- Front-end: https://maintenance-system-22aad.web.app
- API: https://maintenance-system-api-iiwz.onrender.com

## Autor

Gustavo Henrique da Silva Holek
