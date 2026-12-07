import { test, expect } from '@playwright/test'

const EMAIL = 'e2e.estoque@primarella.test'
const SENHA = 'Teste@123'

test('login e listagem de estoque', async ({ page }) => {
  await page.goto('/')

  // Tela de login visível
  await expect(page.getByRole('tab', { name: 'Login' })).toBeVisible()

  await page.getByLabel('E-mail', { exact: true }).fill(EMAIL)
  await page.getByLabel('Senha', { exact: true }).fill(SENHA)
  await page.getByRole('button', { name: 'Entrar' }).click()

  // Entrou no painel
  await expect(page.getByRole('heading', { name: 'Estoque' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Seus insumos' })).toBeVisible()
})