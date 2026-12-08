# Primarella — Controle de estoque

Aplicação de front-end em React para o controle de estoque da pizzaria. A interface consome a API do backend (login, insumos, alertas, movimentações, cardápio, vendas, indicadores e auditoria); preferências como tema e metadados de insumo ficam no `localStorage`.

## Executar

```bash
npm install
npm run dev
```

## Organização

A estrutura segue as camadas apresentadas no material de Arquitetura Front-end:

- `app`: inicialização, navegação principal e composição da aplicação.
- `pages`: telas completas, com foco na apresentação e nas interações da interface.
- `widgets`: espaço para blocos reutilizáveis maiores.
- `features`: regras e ações do usuário, organizadas por estoque, cardápio e vendas. Os hooks `use...` fazem o papel de ViewModel.
- `entities`: modelos do domínio e acesso aos dados (Model), com integração à API.
- `shared`: estilos e funções reutilizadas.

## Testes end-to-end (Playwright)

A suíte cobre o fluxo principal de estoque e um cenário negativo de login, gerando vídeos, prints, relatório HTML e um dashboard de KPIs.

### Fluxo coberto

1. Login com credenciais válidas.
2. Listagem de estoque.
3. Cadastro de um insumo (`TESTE E2E <timestamp>`).
4. Atualização da listagem e busca pelo insumo.
5. Movimentação de entrada e atualização do saldo.
6. Persistência após recarregar a página.
7. Logout.
8. Login com credenciais inválidas (mensagem de erro).

### Pré-requisitos

- Backend rodando em `http://localhost:8080`.
- Dependências instaladas e navegador do Playwright baixado:

```bash
npm install
npx playwright install chromium
```

- Usuário de teste cadastrado:

```bash
curl -X POST http://localhost:8080/auth/cadastro \
  -H "Content-Type: application/json" \
  -d '{"nome":"Usuario E2E","email":"e2e.estoque@primarella.test","senha":"Teste@123"}'
```

### Comandos

```bash
npm run test:e2e            # executa a suíte
npm run test:e2e:headed     # mostra o navegador durante a execução
npm run test:e2e:ui         # modo interativo do Playwright
npm run test:e2e:evidencias # executa e gera o dashboard de KPIs
npm run test:e2e:kpis       # apenas regenera o dashboard
npm run test:e2e:report     # abre o relatório HTML do Playwright
```

O Playwright sobe o Vite automaticamente na porta `5173` (`webServer` do `playwright.config.js`). Se você já estiver com `npm run dev` aberto, ele reaproveita o servidor.

### Estrutura dos testes

```text
playwright.config.js      # navegador, vídeo, prints, trace e relatórios
e2e/estoque.spec.js       # login e listagem
e2e/fluxo-estoque.spec.js # fluxo principal completo
e2e/login-invalido.spec.js# cenário negativo
scripts/gerar-kpis.mjs    # dashboard de KPIs e cópia dos vídeos
```

### Evidências geradas

- `playwright-report/index.html`: relatório interativo com vídeos e traces.
- `test-results/`: vídeos, screenshots de falha e traces (ignorados no Git).
- `evidencias/prints/`: prints de cada etapa.
- `evidencias/videos/`: cópia dos vídeos com nomes legíveis.
- `evidencias/kpis.html`: dashboard com total de testes, taxa de sucesso, duração, cobertura e galeria.
- `evidencias/resumo.md`: resumo em Markdown para anexar na entrega.

Os testes criam insumos com nome único a cada execução. Para limpar os registros de teste do banco:

```sql
DELETE a FROM alerta_estoque_baixo a
  JOIN insumo i ON i.id = a.insumo_id WHERE i.nome LIKE 'TESTE E2E%';
DELETE m FROM movimentacao_estoque m
  JOIN insumo i ON i.id = m.insumo_id WHERE i.nome LIKE 'TESTE E2E%';
DELETE FROM insumo WHERE nome LIKE 'TESTE E2E%';
```

### Apresentação

1. Suba backend e frontend e navegue pelo sistema.
2. Rode `npm run test:e2e:headed` para mostrar a automação.
3. Abra `evidencias/kpis.html` e o relatório do Playwright para demonstrar a cobertura.
