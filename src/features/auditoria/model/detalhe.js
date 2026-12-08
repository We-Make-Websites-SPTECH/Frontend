import { formatar } from '../../../shared/lib/formatar'

const ROTULOS_ENTIDADE = {
  usuario: 'Usuário',
  cargo: 'Cargo',
  permissao: 'Permissão',
  insumo: 'Insumo',
  produto: 'Produto',
  receita: 'Receita',
  movimentacao_estoque: 'Movimentação de estoque',
  importacao: 'Importação',
}

const ROTULOS_CAMPO = {
  nome: 'Nome',
  email: 'E-mail',
  ativo: 'Ativo',
  cargos: 'Cargos',
  permissoes: 'Permissões',
  descricao: 'Descrição',
  fixo: 'Fixo',
  unidade_medida: 'Unidade de medida',
  percentual_perda: 'Percentual de perda',
  quantidade_atual: 'Quantidade atual',
  saldo_inicial_informado: 'Saldo inicial',
  tipo: 'Tipo',
  motivo: 'Motivo',
  quantidade: 'Quantidade',
  observacao: 'Observação',
  quantidade_anterior: 'Quantidade anterior',
  quantidade_nova: 'Quantidade nova',
  nome_arquivo: 'Arquivo',
  data_referencia: 'Data de referência',
  origem: 'Origem',
  total_linhas: 'Total de linhas',
  validas: 'Linhas válidas',
  invalidas: 'Linhas inválidas',
  processadas: 'Processadas',
  status: 'Status',
  ingredientes: 'Ingredientes',
  adicionados: 'Adicionados',
  alterados: 'Alterados',
  removidos: 'Removidos',
  insumos: 'Insumos',
  linhas: 'Linhas com falha',
  erro_codigo: 'Código do erro',
  erro_mensagem: 'Mensagem',
  quantidade_efetivada: 'Quantidade efetivada',
  tamanho: 'Tamanho',
}

const VALORES = {
  origem: {
    API: 'Sistema',
    TXT: 'Importação TXT',
    MANUAL: 'Manual',
  },
  tipo: {
    ENTRADA: 'Entrada',
    SAIDA: 'Saída',
  },
  motivo: {
    CONSUMO_PRODUTO: 'Consumo de produto',
    VENDA: 'Venda',
    COMPRA: 'Compra',
    QUEBRA: 'Quebra',
    AJUSTE: 'Ajuste',
    OUTRO: 'Outro',
    CANCELAMENTO_VENDA: 'Cancelamento de venda',
    SALDO_INICIAL: 'Saldo inicial',
  },
  status: {
    PREVIA: 'Prévia',
    PROCESSANDO: 'Processando',
    CONCLUIDO: 'Concluído',
    PENDENTE: 'Pendente',
    PROCESSADA: 'Processada',
    INVALIDA: 'Inválida',
  },
}

function humanizar(chave) {
  const texto = String(chave || '').replace(/_/g, ' ')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function rotuloEntidade(entidade) {
  return ROTULOS_ENTIDADE[entidade] || humanizar(entidade) || '—'
}

export function rotuloOrigem(origem) {
  return VALORES.origem[origem] || origem || '—'
}

export function rotuloCampo(campo) {
  return ROTULOS_CAMPO[campo] || humanizar(campo)
}

export function ehCampoTecnico(campo) {
  return campo === 'id' || String(campo).endsWith('_id')
}

export function lerJson(valor) {
  if (!valor) {
    return null
  }

  if (typeof valor === 'object') {
    return valor
  }

  try {
    return JSON.parse(valor)
  } catch {
    return null
  }
}

export function chavesComparacao(antes, depois) {
  const chaves = []

  ;[antes, depois].forEach((origem) => {
    Object.keys(origem || {}).forEach((chave) => {
      if (!ehCampoTecnico(chave) && !chaves.includes(chave)) {
        chaves.push(chave)
      }
    })
  })

  return chaves
}

export function valorMudou(antes, depois) {
  return JSON.stringify(antes ?? null) !== JSON.stringify(depois ?? null)
}

export function ehListaSimples(valor) {
  return Array.isArray(valor)
    && valor.every((item) => item === null || typeof item !== 'object')
}

export function alinharListas(antes, depois) {
  const listaAntes = Array.isArray(antes) ? antes : []
  const listaDepois = Array.isArray(depois) ? depois : []
  const pendentes = [...listaDepois]
  const linhas = []

  listaAntes.forEach((item) => {
    const indice = pendentes.indexOf(item)

    if (indice >= 0) {
      pendentes.splice(indice, 1)
    }

    linhas.push({ antes: item, depois: indice >= 0 ? item : null })
  })

  pendentes.forEach((item) => {
    linhas.push({ antes: null, depois: item })
  })

  return linhas
}

function paraData(valor) {
  if (Array.isArray(valor)) {
    const [ano, mes = 1, dia = 1] = valor
    return new Date(ano, mes - 1, dia)
  }

  if (typeof valor === 'string') {
    const somenteData = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor)

    if (somenteData) {
      return new Date(Number(somenteData[1]), Number(somenteData[2]) - 1, Number(somenteData[3]))
    }
  }

  return new Date(valor)
}

function formatarData(valor) {
  const data = paraData(valor)

  if (Number.isNaN(data.getTime())) {
    return String(valor)
  }

  return data.toLocaleDateString('pt-BR')
}

function valorEscalar(campo, valor) {
  if (VALORES[campo]?.[valor]) {
    return VALORES[campo][valor]
  }

  if (campo === 'data_referencia') {
    return formatarData(valor)
  }

  if (typeof valor === 'number') {
    return formatar(valor)
  }

  return String(valor)
}

function valorObjeto(objeto) {
  return Object.entries(objeto || {})
    .filter(([chave]) => !ehCampoTecnico(chave))
    .map(([chave, valor]) => {
      const legivel = valorLegivel(chave, valor)
      return `${rotuloCampo(chave)}: ${Array.isArray(legivel) ? legivel.join(', ') : legivel}`
    })
    .join(' · ')
}

function valorItem(campo, item) {
  if (item && typeof item === 'object') {
    if (['ingredientes', 'adicionados', 'alterados', 'removidos'].includes(campo)) {
      const nome = item.insumo_nome || 'Ingrediente'
      const unidade = item.unidade_medida || ''
      const nova = item.quantidade ?? item.quantidade_nova
      const anterior = item.quantidade_anterior
      let texto = nome

      if (nova !== undefined && nova !== null) {
        texto += ` · ${formatar(nova)} ${unidade}`.trimEnd()
      }

      if (anterior !== undefined && anterior !== null) {
        texto += nova !== undefined && nova !== null
          ? ` (antes: ${formatar(anterior)} ${unidade})`.trimEnd()
          : ` · ${formatar(anterior)} ${unidade}`.trimEnd()
      }

      return texto
    }

    if (campo === 'insumos') {
      const nome = item.insumo_nome || 'Insumo'
      const unidade = item.unidade_medida || ''
      const quantidade = item.quantidade_efetivada
      const atual = quantidade !== undefined && quantidade !== null
        ? ` · ${formatar(quantidade)} ${unidade}`.trimEnd()
        : ''

      return `${nome}${atual}`
    }

    if (campo === 'linhas') {
      return item.erro_mensagem || item.erro_codigo || 'Linha com falha'
    }

    return valorObjeto(item)
  }

  return valorEscalar(campo, item)
}

export function valorLegivel(campo, valor) {
  if (valor === null || valor === undefined || valor === '') {
    return '—'
  }

  if (typeof valor === 'boolean') {
    return valor ? 'Sim' : 'Não'
  }

  if (Array.isArray(valor)) {
    if (!valor.length) {
      return 'Nenhum'
    }

    return valor.map((item) => valorItem(campo, item))
  }

  if (typeof valor === 'object') {
    return valorObjeto(valor)
  }

  return valorEscalar(campo, valor)
}
