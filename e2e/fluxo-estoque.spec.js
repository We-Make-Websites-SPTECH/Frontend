import { test, expect } from '@playwright/test'

const EMAIL = 'e2e.estoque@primarella.test'
const SENHA = 'Teste@123'

async function entrar(page) {
  await page.goto('/')
  await page.getByLabel('E-mail', { exact: true }).fill(EMAIL)
  await page.getByLabel('Senha', { exact: true }).fill(SENHA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { name: 'Estoque' })).toBeVisible()

  // O modal de estoque baixo pode aparecer no primeiro acesso do dia
  const modal = page.getByRole('dialog', { name: 'Estoque abaixo do limite' })
  await modal.waitFor({ state: 'visible', timeout: 2000 }).catch(() => {})
  if (await modal.isVisible()) {
    await modal.getByRole('button', { name: /Fechar notifica/ }).click()
  }
}

test('fluxo de estoque: cadastrar, movimentar e atualizar listagem', async ({ page }) => {
  const nome = `TESTE E2E ${Date.now()}`

  await entrar(page)

  // 1. Cadastrar insumo
  await page.getByRole('button', { name: 'Novo insumo' }).click()
  await expect(page.getByRole('heading', { name: 'Novo insumo' })).toBeVisible()

  await page.locator('#nome-insumo').fill(nome)
  await page.locator('#fornecedor-insumo').fill('Fornecedor E2E')
  await page.locator('#unidade-insumo').selectOption('un')
  await page.locator('#saldo-inicial').fill('50')
  await page.locator('#limite-insumo').fill('10')

  await page.screenshot({ path: 'evidencias/prints/01-novo-insumo.png' })

  await page.getByRole('button', { name: 'Salvar insumo' }).click()

  // 2. Listagem atualizada
  await expect(page.getByText('Insumo cadastrado.')).toBeVisible()
  const linha = page.getByRole('row', { name: new RegExp(nome) })
  await expect(linha).toBeVisible()
  await expect(linha).toContainText('50 un')

  await linha.scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'evidencias/prints/02-insumo-na-lista.png' })

  // 3. Buscar o insumo
  await page.getByPlaceholder('Pesquisar insumo...').fill(nome)
  await expect(page.locator('tbody tr')).toHaveCount(1)

  await page.screenshot({ path: 'evidencias/prints/03-busca.png' })

  // 4. Movimentação de entrada (+25)
  await page.getByRole('button', { name: 'Movimentar estoque' }).click()
  await expect(page.getByRole('heading', { name: 'Movimentar estoque' })).toBeVisible()

  await page.locator('#insumo-movimento').fill(nome)
  await page.getByRole('button', { name: new RegExp(nome) }).click()
  await page.locator('#quantidade-movimento').fill('25')
  await page.getByRole('button', { name: 'Confirmar entrada' }).click()

  // 5. Saldo atualizado
  await expect(page.getByText('Entrada registrada.')).toBeVisible()
  await expect(linha).toContainText('75 un')

  await page.screenshot({ path: 'evidencias/prints/04-saldo-atualizado.png' })

  // 6. Persistência após recarregar
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Estoque' })).toBeVisible()
  await expect(page.getByRole('row', { name: new RegExp(nome) })).toBeVisible()

  // 7. Logout
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page.getByRole('tab', { name: 'Login' })).toBeVisible()
})