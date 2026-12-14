# lumi
Informações reais do ONS traduzidas para uma linguagem infantil, com novidades diárias.

## Banco de dados local

Requer Docker. Na primeira vez, copie as credenciais de exemplo e suba o PostgreSQL 19:

```bash
cp .env.development.example .env.development
docker compose up -d
```

O banco fica em `localhost:5432` (banco, usuário e senha em `.env.development`).
