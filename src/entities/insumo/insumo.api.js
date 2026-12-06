import { apiFetch } from '../../shared/lib/api'
import { unidadeDaApi } from '../../shared/lib/unidades'

// O estoque minimo ainda nao faz parte do contrato do backend,
// entao ele fica guardado localmente por insumo.
const CHAVE_METADADOS = 'wmw:insumos:metadados'

function paraNumero(valor, padrao = 0) {
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : padrao
}

function paraTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : ''
}

// Mantem apenas os campos que ainda fazem parte do front.
// O fornecedor/contato tambem ficam locais porque o backend nao os possui.
function sanitizarMetadados(registro = {}) {
  const limpo = { limite: paraNumero(registro.limite) }
  const fornecedor = paraTexto(registro.fornecedor)
  const contato = paraTexto(registro.contato)

  if (fornecedor) {
    limpo.fornecedor = fornecedor
  }

  if (contato) {
    limpo.contato = contato
  }

  return limpo
}

let metadadosSanitizados = false

function lerMetadados() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_METADADOS) || '{}')
    const metadados = dados && typeof dados === 'object' ? dados : {}

    if (!metadadosSanitizados) {
      metadadosSanitizados = true
      let alterou = false

      Object.keys(metadados).forEach((id) => {
        const registro = metadados[id] && typeof metadados[id] === 'object'
          ? metadados[id]
          : {}
        const limpo = sanitizarMetadados(registro)

        // Descarta campos antigos (como categoria) e normaliza os valores.
        if (JSON.stringify(registro) !== JSON.stringify(limpo)) {
          metadados[id] = limpo
          alterou = true
        }
      })

      if (alterou) {
        localStorage.setItem(CHAVE_METADADOS, JSON.stringify(metadados))
      }
    }

    return metadados
  } catch {
    return {}
  }
}

function gravarMetadados(id, insumo) {
  if (id === null || id === undefined) {
    return
  }

  const metadados = lerMetadados()

  metadados[id] = sanitizarMetadados(insumo)

  localStorage.setItem(CHAVE_METADADOS, JSON.stringify(metadados))
}

function paraInsumo(dto, alerta) {
  const metadados = lerMetadados()[dto.id] || {}
  const temAlerta = Boolean(alerta)

  return {
    id: dto.id,
    nome: dto.nome,
    unidade: unidadeDaApi(dto.unidadeMedida),
    saldo: paraNumero(dto.saldo),
    perda: paraNumero(dto.percentualPerda),
    ativo: dto.ativo !== false,
    limite: temAlerta ? paraNumero(alerta.quantidadeMinima) : paraNumero(metadados.limite),
    alertaAtivo: temAlerta ? alerta.ativo !== false : true,
    fornecedor: metadados.fornecedor || '',
    contato: metadados.contato || '',
  }
}

export async function listarInsumos() {
  const [insumos, alertas] = await Promise.all([
    apiFetch('/insumo').then((res) => res || []),
    apiFetch('/alertas').then((res) => res || []).catch(() => []),
  ])

  const alertasPorInsumo = new Map(
    alertas.map((alerta) => [alerta.insumoId, alerta]),
  )

  return insumos.map((dto) => paraInsumo(dto, alertasPorInsumo.get(dto.id)))
}

export async function salvarInsumo(insumo) {
  const dadosBase = {
    nome: insumo.nome,
    unidadeMedida: insumo.unidade,
    percentualPerda: Math.round(paraNumero(insumo.perda)),
  }

  const resposta = insumo.id
    ? await apiFetch(`/insumo/${insumo.id}`, {
        method: 'PUT',
        body: JSON.stringify(dadosBase),
      })
    : await apiFetch('/insumo', {
        method: 'POST',
        body: JSON.stringify({
          ...dadosBase,
          // O backend aplica a perda sobre o saldo bruto.
          saldoInicial: paraNumero(insumo.saldo),
        }),
      })

      let alertaSalvo = null
      const limite = paraNumero(insumo.limite, -1)
      if (limite >= 0) {
      alertaSalvo = await apiFetch(`/alertas/${resposta.id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantidadeMinima: limite }),
    })
  }

  gravarMetadados(resposta.id, insumo)

  return paraInsumo(resposta, alertaSalvo)
}

function motivoDaApi(motivo) {
  return String(motivo || 'Outro').toUpperCase()
}

export async function registrarMovimentacao(movimentacao) {
  const observacao = movimentacao.justificativa?.trim() || null

  if (movimentacao.tipo === 'Ajuste') {
    return apiFetch('/estoque/ajustes', {
      method: 'POST',
      body: JSON.stringify({
        insumoId: movimentacao.insumoId,
        novoSaldo: paraNumero(movimentacao.novoSaldo),
        observacao,
      }),
    })
  }

  if (movimentacao.tipo === 'Entrada') {
    return apiFetch('/estoque/entradas', {
      method: 'POST',
      body: JSON.stringify({
        insumoId: movimentacao.insumoId,
        quantidadeBruta: paraNumero(movimentacao.quantidade),
        motivo: motivoDaApi(movimentacao.motivo || 'Compra'),
        observacao,
      }),
    })
  }

  return apiFetch('/estoque/saidas', {
    method: 'POST',
    body: JSON.stringify({
      insumoId: movimentacao.insumoId,
      quantidade: paraNumero(movimentacao.quantidade),
      motivo: motivoDaApi(movimentacao.motivo || 'Quebra'),
      observacao,
    }),
  })
}

export async function desativarInsumo(id) {
  await apiFetch(`/insumo/${id}`, { method: 'DELETE' })
}

export async function listarMovimentacoes(id) {
  return apiFetch(`/insumo/${id}/movimentacoes`)
}
