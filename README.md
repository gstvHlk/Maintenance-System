# Sistema de Manutenção de Equipamentos

Projeto aplicado da turma ADS2026-2.

## Sobre o projeto

A ideia do sistema veio de um cenário bem comum: uma empresa que controla a manutenção dos equipamentos em planilha e papel. Com isso fica difícil achar as informações, não tem histórico das manutenções e ninguém tem números para tomar decisão.

O sistema que eu desenvolvi resolve isso de forma simples. Ele permite cadastrar os equipamentos, saber onde cada um está, abrir ordens de serviço e ver todo o histórico de manutenção.

O que dá para fazer nele:

- Entrar com e-mail e senha, sair e recuperar a senha. As páginas só abrem para quem está logado.
- Ver no dashboard quantos equipamentos estão ativos, quantos estão em manutenção, quantas manutenções preventivas foram feitas e quantas ordens estão abertas. Tudo vem direto do banco.
- Cadastrar, editar, excluir e pesquisar equipamentos, com nome, patrimônio, categoria, local, data de aquisição, status e foto.
- Cadastrar categorias, técnicos e locais. No local, é só digitar o CEP que o endereço se preenche sozinho pelo ViaCEP.
- Abrir ordens de serviço, mudar o status e concluir a manutenção. Quando abro uma ordem, o equipamento passa para "em manutenção", e quando concluo, ele volta para "ativo".
- Consultar o histórico de cada equipamento ou o histórico geral, com filtros.
- Guardar a foto de cada equipamento no Supabase Storage.
- Separar o acesso em dois perfis: o **Administrador** pode tudo, e o **Técnico** só vê os equipamentos e atualiza as ordens de serviço.

## Tecnologias

- **Front-end:** HTML5, CSS3, Bootstrap 5 e JavaScript
- **Back-end:** Node.js com Express
- **Banco de dados:** PostgreSQL no Supabase
- **ORM:** Prisma
- **Login:** Firebase Authentication
- **Fotos:** Supabase Storage
- **API externa:** ViaCEP
- **Testes da API:** Postman (a coleção está em `docs/postman_collection.json`)
- **Publicação:** API no Render e front no Firebase Hosting
- **Versionamento:** Git e GitHub

## Como o projeto está organizado

Separei em front-end e back-end. O back segue o padrão MVC, em camadas: a rota recebe a requisição, o controller valida e responde, e o service conversa com o banco.

```
frontend/
├── css/            estilos
├── js/             um script por página (auth.js, firebase.js e config.js são usados por todas)
├── images/
├── pages/          uma pasta para cada tela
├── login.html
└── index.html

backend/
├── config/         conexão com o Prisma, o Firebase Admin e o Supabase
├── controllers/    recebem a requisição e devolvem a resposta
├── routes/         rotas da API
├── services/       regras do sistema e acesso ao banco
├── models/         validação dos dados
├── prisma/         schema e migrations
├── middleware/     login, permissões, upload e tratamento de erros
└── app.js          onde a API começa

docs/               coleção do Postman
```

## Como rodar na sua máquina

### 1. Supabase (banco e fotos)

1. Crie um projeto no Supabase.
2. Clique em **Connect** e copie as duas connection strings: a do pooler na porta 6543 e a da porta 5432.
3. Em **Storage**, crie um bucket **público** com o nome `equipments`.
4. Em **Project Settings > API Keys**, copie a URL do projeto e a chave `service_role`.

### 2. Firebase (login)

1. No console do Firebase, ative **Authentication > E-mail/senha**.
2. Em **Configurações do projeto > Contas de serviço**, gere uma chave privada. Ela é usada pelo backend.

### 3. Back-end

```bash
cd backend
cp .env.example .env      # preencha com os dados do Supabase e do Firebase
npm install
npx prisma migrate deploy # cria as tabelas no Supabase
npm run dev
```

A API roda em `http://localhost:3000`. Quem entrar com o e-mail que está em `ADMIN_EMAIL` vira administrador no primeiro login. Os outros entram como técnicos, e o administrador pode mudar o perfil na tela de Usuários.

### 4. Front-end

Abra a pasta `frontend` com o Live Server do VS Code (porta 5500) e acesse o `login.html`.

O endereço da API fica no `frontend/js/config.js`. Rodando local, ele usa o `localhost:3000`, e publicado ele usa o endereço do Render.

### 5. Publicação

**API no Render:** criei um Web Service ligado a este repositório, com Root Directory `backend`, Build Command `npm install && npx prisma migrate deploy` e Start Command `npm start`. As variáveis do `.env` vão em *Environment Variables*. O arquivo `render.yaml` também tem essa configuração.

**Front no Firebase Hosting:**

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

O domínio do Hosting precisa estar em **Authentication > Settings > Authorized domains** e na variável `CORS_ORIGIN` do Render.

## Links

- Sistema publicado: https://maintenance-system-22aad.web.app
- API: https://maintenance-system-api-iiwz.onrender.com

A API está no plano grátis do Render, então ela "dorme" quando fica parada. O primeiro acesso pode demorar uns 50 segundos.

## Autor

Gustavo Henrique da Silva Holek
