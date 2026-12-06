import { apiFetch } from '../../shared/lib/api'

function montarQuery({ busca, data, categoria, usuarioId } = {}) {
  const parametros = new URLSearchParams()

  if (busca) {
    parametros.set('busca', busca)
  }

  if (data) {
    parametros.set('data', data)
  }

  if (categoria) {
    parametros.set('categoria', categoria)
  }

  if (usuarioId) {
    parametros.set('usuarioId', usuarioId)
  }

  const query = parametros.toString()
  return query ? `?${query}` : ''
}

export async function listarAuditorias(filtros = {}) {
  return (await apiFetch(`/auditoria${montarQuery(filtros)}`)) || []
}

export async function consultarAuditoria(id) {
  return apiFetch(`/auditoria/${id}`)
}
