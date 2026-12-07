import { useEffect, useMemo, useState } from 'react'
import { consultarAuditoria, listarAuditorias } from '../../../entities/auditoria/auditoria.api'
import { hojeISO } from './formato'
import { rotuloAcao, rotuloCategoria, rotuloResultado } from './rotulos'

export function useAuditoria({ ativo }) {
  const [registros, setRegistros] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [carregando, setCarregando] = useState(false)
  const [carregado, setCarregado] = useState(false)
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)
  const [detalheResumo, setDetalheResumo] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [detalheCarregando, setDetalheCarregando] = useState(false)
  const [detalheErro, setDetalheErro] = useState('')
  const [versaoDetalhe, setVersaoDetalhe] = useState(0)
  const [filtros, setFiltros] = useState({
    data: hojeISO(),
    categoria: '',
    usuarioId: '',
    busca: '',
  })

  useEffect(() => {
    if (!ativo) {
      return undefined
    }

    let cancelado = false

    setCarregando(true)
    setErro('')

    listarAuditorias({
      data: filtros.data || undefined,
      categoria: filtros.categoria || undefined,
    })
      .then((lista) => {
        if (!cancelado) {
          setRegistros(lista)
        }
      })
      .catch((falha) => {
        if (!cancelado) {
          console.error('Não foi possível carregar a auditoria.', falha)
          setErro(falha.message || 'Não foi possível carregar a auditoria.')
        }
      })
      .finally(() => {
        if (!cancelado) {
          setCarregando(false)
          setCarregado(true)
        }
      })

    return () => {
      cancelado = true
    }
  }, [ativo, filtros.data, filtros.categoria, versao])

  // Mantém os usuários já vistos para que o filtro continue útil ao trocar a data.
  useEffect(() => {
    if (!registros.length) {
      return
    }

    setUsuarios((atuais) => {
      const mapa = new Map(atuais.map((usuario) => [usuario.id, usuario]))

      registros.forEach((registro) => {
        if (registro.usuarioId !== null && registro.usuarioId !== undefined) {
          mapa.set(registro.usuarioId, {
            id: registro.usuarioId,
            nome: registro.usuarioNome || `Usuário ${registro.usuarioId}`,
          })
        }
      })

      return [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    })
  }, [registros])

  const registrosFiltrados = useMemo(() => {
    const termo = filtros.busca.trim().toLowerCase()

    return registros.filter((registro) => {
      if (filtros.usuarioId && String(registro.usuarioId) !== String(filtros.usuarioId)) {
        return false
      }

      if (!termo) {
        return true
      }

      const texto = [
        registro.usuarioNome,
        registro.descricao,
        rotuloCategoria(registro.categoria),
        rotuloAcao(registro.acao),
        rotuloResultado(registro.resultado),
        registro.acao,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return texto.includes(termo)
    })
  }, [registros, filtros.busca, filtros.usuarioId])

  function atualizarFiltro(campo, valor) {
    setFiltros((atual) => ({ ...atual, [campo]: valor }))
  }

  function recarregar() {
    setVersao((atual) => atual + 1)
  }

  useEffect(() => {
    if (!detalheResumo) {
      return undefined
    }

    let cancelado = false

    setDetalheCarregando(true)
    setDetalheErro('')

    consultarAuditoria(detalheResumo.id)
      .then((registro) => {
        if (!cancelado) {
          setDetalhe(registro)
        }
      })
      .catch((falha) => {
        if (!cancelado) {
          console.error('Não foi possível carregar o detalhe da auditoria.', falha)
          setDetalheErro(falha.message || 'Não foi possível carregar o detalhe.')
        }
      })
      .finally(() => {
        if (!cancelado) {
          setDetalheCarregando(false)
        }
      })

    return () => {
      cancelado = true
    }
  }, [detalheResumo, versaoDetalhe])

  function abrirDetalhe(registro) {
    setDetalheResumo(registro)
    setDetalhe(null)
    setDetalheErro('')
  }

  function fecharDetalhe() {
    setDetalheResumo(null)
    setDetalhe(null)
    setDetalheErro('')
  }

  function recarregarDetalhe() {
    setVersaoDetalhe((atual) => atual + 1)
  }

  return {
    registros,
    registrosFiltrados,
    usuarios,
    filtros,
    carregando,
    carregado,
    erro,
    atualizarFiltro,
    recarregar,
    detalheResumo,
    detalhe,
    detalheCarregando,
    detalheErro,
    abrirDetalhe,
    fecharDetalhe,
    recarregarDetalhe,
  }
}
