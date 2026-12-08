import { test, expect } from '@playwright/test'

test('login com credenciais inválidas exibe mensagem de erro', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('E-mail', { exact: true }).fill('naoexiste@primarella.test')
  await page.getByLabel('Senha', { exact: true }).fill('SenhaErrada123')
  await page.getByRole('button', { name: 'Entrar' }).click()

  await expect(page.getByRole('alert')).toHaveText('E-mail ou senha inválidos.')
  await expect(page.getByRole('tab', { name: 'Login' })).toBeVisible()

  await page.screenshot({
    path: 'evidencias/prints/05-login-invalido.png',
  })
})
