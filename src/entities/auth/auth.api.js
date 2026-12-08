import { apiFetch } from '../../shared/lib/api'

export function solicitarRedefinicaoSenha(email) {
  return apiFetch('/auth/solicitacoes-redefinicao', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim() }),
  })
}
