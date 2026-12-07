import { apiFetch } from '../../shared/lib/api'

// Todas as chamadas abaixo exigem o header Usuario-Id, enviado automaticamente
// pelo apiFetch a partir do usuário logado. O backend responde 403 se não for Administrador.

export const CARGO_ADMINISTRADOR = 'Administrador'

export function ehAdministrador(cargos) {
  return Array.isArray(cargos) && cargos.some((cargo) => cargo?.nome === CARGO_ADMINISTRADOR)
}

export function listarUsuarios() {
  return apiFetch('/usuarios')
}

export function criarUsuario({ nome, email, senha, cargoIds }) {
  return apiFetch('/usuarios', { method: 'POST', body: JSON.stringify({ nome, email, senha, cargoIds }) })
}

export function atualizarUsuario(id, { nome, email, senha, cargoIds }) {
  const corpo = { nome, email, cargoIds }
  if (senha) corpo.senha = senha
  return apiFetch(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(corpo) })
}

export function alterarStatusUsuario(id, ativo) {
  return apiFetch(`/usuarios/${id}/status`, { method: 'PATCH', body: JSON.stringify({ ativo }) })
}

export function listarCargos() {
  return apiFetch('/cargos')
}

export function criarCargo({ nome, descricao, permissaoIds }) {
  return apiFetch('/cargos', { method: 'POST', body: JSON.stringify({ nome, descricao, permissaoIds }) })
}

export function atualizarCargo(id, { nome, descricao }) {
  return apiFetch(`/cargos/${id}`, { method: 'PUT', body: JSON.stringify({ nome, descricao }) })
}

export function atualizarPermissoesDoCargo(id, permissaoIds) {
  return apiFetch(`/cargos/${id}/permissoes`, { method: 'PUT', body: JSON.stringify({ permissaoIds }) })
}

export function listarPermissoes() {
  return apiFetch('/permissoes')
}
