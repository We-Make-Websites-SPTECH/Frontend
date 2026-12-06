export const ROTULOS_CATEGORIA = {
  USUARIO_PERMISSAO: 'Usuários e permissões',
  CADASTRO_INSUMO: 'Cadastro de insumo',
  CADASTRO_PRODUTO: 'Cadastro de produto',
  RECEITA: 'Receita',
  ESTOQUE: 'Estoque',
  IMPORTACAO: 'Importação',
  ALERTAS: 'Alertas',
}

export const OPCOES_CATEGORIA = Object.entries(ROTULOS_CATEGORIA).map(
  ([valor, rotulo]) => ({ valor, rotulo }),
)

export const ROTULOS_ACAO = {
  CRIAR: 'Criou',
  ATUALIZAR: 'Atualizou',
  DESATIVAR: 'Desativou',
  REATIVAR: 'Reativou',
  ENTRADA: 'Entrada',
  SAIDA: 'Saída',
  AJUSTE: 'Ajuste',
  QUEBRA: 'Quebra',
  UPLOAD: 'Upload',
  CONFIRMAR: 'Confirmou',
  FALHA_PROCESSAMENTO: 'Falha no processamento',
}

export const ROTULOS_RESULTADO = {
  SUCESSO: 'Sucesso',
  FALHA: 'Falha',
}

export function rotuloCategoria(valor) {
  return ROTULOS_CATEGORIA[valor] || valor || '—'
}

export function rotuloAcao(valor) {
  return ROTULOS_ACAO[valor] || valor || '—'
}

export function rotuloResultado(valor) {
  return ROTULOS_RESULTADO[valor] || valor || '—'
}
