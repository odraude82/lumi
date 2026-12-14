# Lumi — Energia do Brasil para crianças

PWA educativo para crianças de **6 a 10 anos**. O mascote **Lumi** (uma lampadinha sorridente) convida a criança a descobrir como está a energia no Brasil usando **dados abertos e reais do ONS** (https://dados.ons.org.br/).

Idioma do projeto: **português do Brasil** (interface, textos, commits e PRs).

## Áreas do app

| Rota | Área | Conteúdo |
|---|---|---|
| `/energia-de-hoje` | Energia de hoje | Dados do ONS em linguagem infantil, novidade diária |
| `/aprenda-brincando` | Aprenda brincando | Jogos: solar, eólica, hidrelétrica, consumo consciente |
| `/minhas-conquistas` | Minhas conquistas | Medalhas, pontos, personagens, desafios |
| `/explorando-o-brasil` | Explorando o Brasil | Mapa de hidrelétricas, parques eólicos e usinas solares |
| `/curiosidades` | Curiosidades | Histórias curtas sobre ciência e sustentabilidade |

## Stack

- **Frontend** (`frontend/`): Angular, última versão, com standalone components, signals e SCSS, publicado como PWA.
- **Backend** (`backend/`): Java 21 + Spring Boot 3.
- **Banco**: PostgreSQL com migrações Flyway; ambiente local via `docker compose`.
- **Hospedagem do frontend**: Vercel.

## Comandos do frontend

```bash
cd frontend
npm install
npx ng serve          # http://localhost:4200
npx ng build          # saída em frontend/dist/frontend/browser
npx ng lint           # ESLint (angular-eslint + Vitest nos testes, inclusive smoke/)
npm run format        # formata com Prettier (format:check só verifica)
npm run test:smoke    # build + Vitest: home e áreas dão 200, endereço inexistente dá 404
```

O `npm install` instala um hook de pre-commit (Husky + lint-staged) que roda `eslint --fix` e `prettier --write` nos arquivos em stage e bloqueia o commit se sobrar erro. Para pular em casos excepcionais: `git commit --no-verify`.

## Comandos do backend

```bash
cd backend
./mvnw spring-boot:run    # http://localhost:8080 (lê ../.env.development; precisa do banco no Docker)
./mvnw verify             # compila e roda os testes (precisa do Docker)
```

Rotas da API ficam sob `/api/v1/`. `GET /api/v1/status` devolve data e hora do servidor (UTC) e a versão, o máximo de conexões e as conexões abertas do PostgreSQL.

### Testes E2E (regra obrigatória)

- **Toda rota da API precisa de um teste E2E** que acessa o servidor e o banco **de verdade**: `@SpringBootTest(webEnvironment = RANDOM_PORT)` com requisição HTTP real (`RestClient`) e PostgreSQL real via Testcontainers (`@Import(BancoDeTeste.class)`, mesma imagem do `compose.yaml`).
- Nada de mocks do banco, do servidor ou do controller (`MockMvc`, `@MockitoBean` etc.) nesses testes.
- Nome do arquivo: `<Rota>E2ETest.java`, no mesmo pacote da rota. Uma rota nova sem teste E2E não deve ser mesclada.

## Banco local (Docker)

```bash
cp .env.development.example .env.development   # só na primeira vez
docker compose up -d      # PostgreSQL 19 em localhost:5432 (só 127.0.0.1)
docker compose down       # para; os dados ficam no volume lumi-db-data
docker compose down -v    # para e apaga os dados
```

- As credenciais ficam em `.env.development`, que **não** vai para o git (o modelo versionado é `.env.development.example`).
- O volume é montado em `/var/lib/postgresql` (padrão do Postgres 18+), não em `/var/lib/postgresql/data`.

## Deploy (Vercel)

- O `vercel.json` na **raiz** instala e compila a partir de `frontend/` e publica `frontend/dist/frontend/browser` (o Angular gera a subpasta `browser/`).
- As rewrites de SPA mandam **só as rotas reais** (as áreas de `areas.ts`) para `/index.html`, para que funcionem ao recarregar a página. Qualquer outro endereço recebe 404 com `public/404.html`. Ao criar uma rota nova, incluí-la no `vercel.json` (o `test:smoke` acusa se faltar uma área).
- O **Root Directory** nas configurações da Vercel deve ficar **vazio**. Se estiver como `frontend`, o `vercel.json` da raiz é ignorado e o site dá 404.
- Todo merge na `main` gera um deploy automático.

## Arquitetura

- O app **nunca** chama o ONS diretamente. Um job agendado no backend baixa os arquivos do ONS, grava no PostgreSQL e o app consome uma API REST própria, somente leitura.
- Se o ONS estiver fora do ar, o app continua mostrando o último dado bom.
- Separar as tabelas brutas (fiéis ao ONS) das tabelas com conteúdo já pronto para crianças.
- Os textos infantis vêm de **templates com regras**, previsíveis e revisáveis. Não exibir para crianças texto gerado livremente sem revisão.
- Converter números em comparações concretas (lâmpadas, geladeiras, piscinas olímpicas, campos de futebol).

## Dados do ONS

- Portal em **CKAN**: `https://dados.ons.org.br/api/3/action/package_list` e `package_show?id=<dataset>`.
- Arquivos em S3 público (`https://ons-aws-prod-opendata.s3.amazonaws.com/dataset/...`), em CSV (separador `;`), Parquet e XLSX, geralmente um arquivo por ano ou mês. Cada dataset tem um dicionário de dados em JSON.
- Datasets centrais: `balanco-energia-subsistema` (geração horária por fonte, carga e intercâmbio), `ear-diario-por-subsistema` (nível dos reservatórios) e `capacidade-geracao` (cadastro de usinas).
- Os dados chegam com **defasagem de cerca de 2 dias**. Narrar como "o que aconteceu no Brasil", nunca como tempo real.
- Subsistemas: `N` (Norte), `NE` (Nordeste), `SE` (Sudeste/Centro-Oeste), `S` (Sul) e `SIN` (Brasil todo). Códigos e nomes vêm com espaços à direita: aplicar `trim`.
- O arquivo do período corrente é reescrito pelo ONS; a ingestão deve ser idempotente (**upsert** por subsistema e instante).
- `capacidade-geracao` não tem coordenadas, só o estado. Para pontos exatos no mapa, cruzar o código **CEG** com a base **SIGA da ANEEL**.

## Princípios (público infantil)

- **Nenhum dado pessoal no servidor** (ECA Digital, Lei 15.211/2025, e LGPD): sem login, sem anúncios, sem rastreamento. Progresso e conquistas ficam no aparelho (IndexedDB).
- **Offline em primeiro lugar**: muitas crianças usam tablet compartilhado ou internet limitada.
- **Acessibilidade**: textos e alvos de toque grandes, contraste alto, respeito a `prefers-reduced-motion`, `lang="pt-BR"`.
- **Sem recursos externos** no frontend (fontes, CDNs, analytics).
- **Gamificação saudável**: sem sequências que "quebram", sem notificações insistentes, sem punir ausência.
- Linguagem simples, frases curtas, tom alegre. Alinhar o conteúdo à BNCC (Ciências).

## Fluxo de trabalho

- Não fazer commit direto na `main`: criar branch (`feat/...`, `fix/...`), abrir PR com `gh` e mesclar (squash) só quando o usuário pedir.
- Mensagens de commit e descrições de PR em português.
