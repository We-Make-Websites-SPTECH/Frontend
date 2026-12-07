import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'

const raiz = process.cwd()
const pastaResultados = join(raiz, 'test-results')
const pastaEvidencias = join(raiz, 'evidencias')
const pastaVideos = join(pastaEvidencias, 'videos')
const pastaPrints = join(pastaEvidencias, 'prints')

mkdirSync(pastaVideos, { recursive: true })
mkdirSync(pastaPrints, { recursive: true })

const json = JSON.parse(readFileSync(join(pastaResultados, 'results.json'), 'utf8'))

function listarTestes(suite, arquivoPai = '—') {
  const arquivo = suite.file || arquivoPai
  const itens = []

  for (const spec of suite.specs ?? []) {
    for (const teste of spec.tests ?? []) {
      const resultados = teste.results ?? []
      const ultimo = resultados.at(-1) ?? {}
      itens.push({
        titulo: spec.title,
        arquivo,
        status: ultimo.status ?? 'unknown',
        duracao: resultados.reduce((total, r) => total + (r.duration ?? 0), 0),
        video: (ultimo.attachments ?? []).find((a) => a.name === 'video')?.path ?? null,
      })
    }
  }

  for (const filho of suite.suites ?? []) {
    itens.push(...listarTestes(filho, arquivo))
  }

  return itens
}

const testes = (json.suites ?? []).flatMap((suite) => listarTestes(suite))

const total = testes.length
const aprovados = testes.filter((t) => t.status === 'passed').length
const falhas = testes.filter((t) => t.status === 'failed' || t.status === 'timedOut').length
const taxaSucesso = total ? Math.round((aprovados / total) * 100) : 0
const duracaoTotal = testes.reduce((soma, t) => soma + t.duracao, 0)

// Copia os vídeos para uma pasta amigável da entrega
for (const arquivo of existsSync(pastaVideos) ? readdirSync(pastaVideos) : []) {
  if (arquivo.endsWith('.webm')) rmSync(join(pastaVideos, arquivo))
}

function slug(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

testes.forEach((teste, indice) => {
  if (!teste.video || !existsSync(teste.video)) return

  const nome = `${String(indice + 1).padStart(2, '0')}-${slug(teste.titulo)}.webm`
  copyFileSync(teste.video, join(pastaVideos, nome))
  teste.videoRelativo = `videos/${nome}`
})

const prints = existsSync(pastaPrints)
  ? readdirSync(pastaPrints).filter((f) => f.endsWith('.png')).sort()
  : []

const data = new Date().toLocaleString('pt-BR')
const escapar = (texto = '') =>
  String(texto).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c])

const rotuloStatus = (status) =>
  ({ passed: 'Aprovado', failed: 'Falhou', timedOut: 'Tempo esgotado', skipped: 'Ignorado' })[status]
  || status

const cobertura = [
  'Login com credenciais válidas',
  'Listagem de estoque',
  'Cadastro de insumo',
  'Busca de insumo',
  'Movimentação de entrada (estoque)',
  'Listagem atualizada e persistência',
  'Logout',
  'Login com credenciais inválidas (cenário negativo)',
]

const linhas = testes.map((t, i) => `
  <tr>
    <td>${i + 1}</td>
    <td>${escapar(t.titulo)}</td>
    <td>${escapar(t.arquivo)}</td>
    <td><span class="status ${t.status === 'passed' ? 'ok' : 'falha'}">
      ${escapar(rotuloStatus(t.status))}
    </span></td>
    <td>${(t.duracao / 1000).toFixed(1)} s</td>
    <td>${t.videoRelativo
      ? `<a class="link" href="${t.videoRelativo}" target="_blank">Ver vídeo</a>`
      : '—'}</td>
  </tr>`).join('')

const galeria = prints.map((arquivo, i) => `
  <a class="print" href="prints/${arquivo}" target="_blank">
    <img src="prints/${arquivo}" alt="Print ${i + 1}: ${escapar(arquivo)}" loading="lazy" />
    <span>${escapar(arquivo.replace(/\.png$/, ''))}</span>
  </a>`).join('')

const checklist = cobertura.map((item) => `<li>✓ ${escapar(item)}</li>`).join('')

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Evidências E2E | Primarella</title>
<style>
  :root {
    --verde: #104547; --vermelho: #ae2f2b; --fundo: #f0eee4;
    --superficie: #fffdf5; --texto: #104547; --secundario: #5a7070;
    --borda: #d1d5ca; --ok: #27815d; --alerta: #c9433e;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--fundo); color: var(--texto);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  header { background: var(--verde); color: #fffdf5; padding: 30px 34px; }
  header small { letter-spacing: .14em; font-weight: 700; opacity: .8; }
  header h1 { margin: 8px 0 6px; font-size: 30px; }
  header p { margin: 0; opacity: .85; }
  main { max-width: 1180px; margin: 0 auto; padding: 28px 24px 60px; }
  .cards { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
  .card {
    background: var(--superficie); border: 1px solid var(--borda);
    border-radius: 14px; padding: 16px;
  }
  .card small { color: var(--secundario); font-weight: 700; font-size: 11px; text-transform: uppercase; }
  .card strong { display: block; margin-top: 8px; font-size: 28px; }
  .barra { height: 10px; margin: 22px 0 8px; background: #ddd8c9; border-radius: 999px; overflow: hidden; }
  .barra span { display: block; height: 100%; background: var(--ok); }
  .barra-label { color: var(--secundario); font-size: 13px; margin: 0 0 22px; }
  section { margin-top: 22px; }
  h2 { font-size: 19px; margin: 0 0 12px; }
  table {
    width: 100%; border-collapse: collapse; background: var(--superficie);
    border: 1px solid var(--borda); border-radius: 12px; overflow: hidden;
  }
  th, td { padding: 12px; border-bottom: 1px solid var(--borda); text-align: left; font-size: 14px; }
  th { background: #e7e4d8; font-size: 12px; letter-spacing: .05em; text-transform: uppercase; }
  tr:last-child td { border-bottom: none; }
  .status { padding: 4px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .status.ok { background: #d9f0e4; color: var(--ok); }
  .status.falha { background: #f7dcdb; color: var(--alerta); }
  .link { color: var(--vermelho); font-weight: 700; }
  .duas-colunas { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .painel {
    background: var(--superficie); border: 1px solid var(--borda);
    border-radius: 14px; padding: 18px;
  }
  .painel ul { margin: 0; padding-left: 4px; list-style: none; }
  .painel li { padding: 6px 0; color: var(--ok); font-weight: 600; }
  .galeria { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .print {
    background: var(--superficie); border: 1px solid var(--borda);
    border-radius: 12px; overflow: hidden; text-decoration: none; color: var(--texto);
  }
  .print img { width: 100%; display: block; border-bottom: 1px solid var(--borda); }
  .print span { display: block; padding: 9px 11px; font-size: 12px; font-weight: 600; }
  footer { margin-top: 28px; display: flex; gap: 16px; flex-wrap: wrap; }
  footer a {
    background: var(--vermelho); color: #fffdf5; text-decoration: none;
    font-weight: 700; padding: 11px 16px; border-radius: 9px;
  }
  @media (max-width: 900px) {
    .cards { grid-template-columns: repeat(3, 1fr); }
    .duas-colunas, .galeria { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<header>
  <small>PRIMARELLA · QUALIDADE</small>
  <h1>Evidências dos testes E2E</h1>
  <p>Relatório gerado em ${data}</p>
</header>
<main>
  <div class="cards">
    <div class="card"><small>Testes</small><strong>${total}</strong></div>
    <div class="card"><small>Aprovados</small><strong>${aprovados}</strong></div>
    <div class="card"><small>Falhas</small><strong>${falhas}</strong></div>
    <div class="card"><small>Taxa de sucesso</small><strong>${taxaSucesso}%</strong></div>
    <div class="card"><small>Duração</small><strong>${(duracaoTotal / 1000).toFixed(1)}s</strong></div>
    <div class="card"><small>Evidências</small><strong>${prints.length} prints</strong></div>
  </div>

  <div class="barra"><span style="width: ${taxaSucesso}%"></span></div>
  <p class="barra-label">${aprovados} de ${total} testes aprovados · ${testes.filter((t) => t.videoRelativo).length} vídeos gravados</p>

  <section>
    <h2>Resultados por teste</h2>
    <table>
      <thead>
        <tr><th>#</th><th>Teste</th><th>Arquivo</th><th>Status</th><th>Duração</th><th>Vídeo</th></tr>
      </thead>
      <tbody>${linhas}</tbody>
    </table>
  </section>

  <section class="duas-colunas">
    <div class="painel">
      <h2>Cobertura funcional</h2>
      <ul>${checklist}</ul>
    </div>
    <div class="painel">
      <h2>Como reproduzir</h2>
      <p><code>npm run test:e2e:evidencias</code></p>
      <p>Depois abra <code>evidencias/kpis.html</code>.</p>
      <p>O relatório interativo do Playwright, com vídeos e traces, fica em
        <code>playwright-report/index.html</code>.</p>
    </div>
  </section>

  <section>
    <h2>Prints das etapas</h2>
    <div class="galeria">${galeria}</div>
  </section>

  <footer>
    <a href="../playwright-report/index.html" target="_blank">Abrir relatório do Playwright</a>
    <a href="videos/" target="_blank">Pasta de vídeos</a>
  </footer>
</main>
</body>
</html>`

writeFileSync(join(pastaEvidencias, 'kpis.html'), html)

const resumo = `# Resumo dos testes E2E

Gerado em ${data}.

| Métrica | Valor |
|---|---|
| Testes | ${total} |
| Aprovados | ${aprovados} |
| Falhas | ${falhas} |
| Taxa de sucesso | ${taxaSucesso}% |
| Duração total | ${(duracaoTotal / 1000).toFixed(1)} s |
| Prints | ${prints.length} |

## Testes

| # | Teste | Arquivo | Status | Duração |
|---|---|---|---|---|
${testes.map((t, i) => `| ${i + 1} | ${t.titulo} | ${t.arquivo} | ${rotuloStatus(t.status)} | ${(t.duracao / 1000).toFixed(1)} s |`).join('\n')}

## Evidências

- Dashboard: \`evidencias/kpis.html\`
- Relatório Playwright: \`playwright-report/index.html\`
- Vídeos: \`evidencias/videos/\`
- Prints: \`evidencias/prints/\`
`

writeFileSync(join(pastaEvidencias, 'resumo.md'), resumo)

console.log(`KPIs gerados: ${aprovados}/${total} aprovados (${taxaSucesso}%).`)
console.log('Arquivos: evidencias/kpis.html e evidencias/resumo.md')