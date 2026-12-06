import { useEffect, useState } from 'react'
import { listarAuditorias } from '../../../entities/auditoria/auditoria.api'
import { hojeISO } from '../../auditoria/model/formato'

// Historico do dia exibido no ticker da pagina de estoque.
// A auditoria traz apenas movimentacoes manuais (entrada, saida, quebra e ajuste).
export function useHistoricoEstoque({ ativo }) {
  const [historico, setHistorico] = useState([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    if (!ativo) {
      return undefined
    }

    let cancelado = false

    setCarregando(true)
    setErro('')

    listarAuditorias({ categoria: 'ESTOQUE', data: hojeISO() })
      .then((lista) => {
        if (!cancelado) {
          setHistorico(lista || [])
        }
      })
      .catch((falha) => {
        if (!cancelado) {
          console.error('Não foi possível carregar o histórico de estoque.', falha)
          setErro(falha.message || 'Não foi possível carregar o histórico.')
        }
      })
      .finally(() => {
        if (!cancelado) {
          setCarregando(false)
        }
      })

    return () => {
      cancelado = true
    }
  }, [ativo, versao])

  function recarregar() {
    setVersao((atual) => atual + 1)
  }

  return {
    historico,
    carregandoHistorico: carregando,
    erroHistorico: erro,
    recarregarHistorico: recarregar,
  }
}
