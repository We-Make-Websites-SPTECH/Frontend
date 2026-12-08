import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import {
  alinharListas,
  chavesComparacao,
  ehListaSimples,
  lerJson,
  rotuloCampo,
  rotuloEntidade,
  rotuloOrigem,
  valorLegivel,
  valorMudou,
} from '../model/detalhe'
import { formatarDataHora } from '../model/formato'
import { rotuloAcao, rotuloCategoria, rotuloResultado } from '../model/rotulos'
import styles from './detalhe.module.css'

function classeResultado(resultado) {
  if (resultado === 'FALHA') {
    return styles.badgeFalha
  }

  if (resultado === 'SUCESSO') {
    return styles.badgeSucesso
  }

  return styles.badgeNeutro
}

function Valor({ valor }) {
  if (Array.isArray(valor)) {
    return (
      <ul className={styles.listaValores}>
        {valor.map((item, indice) => (
          <li key={`${item}-${indice}`}>{item}</li>
        ))}
      </ul>
    )
  }

  return <>{valor}</>
}

function normalizarSnapshot(valor, entidade) {
  if (ehListaSimples(valor) && entidade === 'cargo') {
    return { permissoes: valor }
  }

  return valor
}

function DetalheAuditoria({
  resumo,
  detalhe,
  carregando,
  erro,
  aoFechar,
  aoTentarNovamente,
}) {
  const painelRef = useRef(null)
  const fecharRef = useRef(null)
  const fecharCallback = useRef(aoFechar)
  fecharCallback.current = aoFechar

  useEffect(() => {
    // O scroll da aplicação está no <html>. Travar apenas o <body> cria um
    // novo scroller e quebra o `position: sticky` da sidebar ao rolar.
    const overflowAnterior = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    fecharRef.current?.focus()

    function aoTeclar(evento) {
      if (evento.key === 'Escape') {
        evento.preventDefault()
        fecharCallback.current()
        return
      }

      if (evento.key !== 'Tab' || !painelRef.current) {
        return
      }

      const focaveis = painelRef.current.querySelectorAll(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )

      if (!focaveis.length) {
        return
      }

      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]

      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault()
        ultimo.focus()
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault()
        primeiro.focus()
      }
    }

    document.addEventListener('keydown', aoTeclar)

    return () => {
      document.documentElement.style.overflow = overflowAnterior
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [])

  const exibido = detalhe || resumo || {}
  const camposAlterados = String(detalhe?.camposAlterados || '')
    .split(',')
    .map((campo) => campo.trim())
    .filter(Boolean)
  const antes = normalizarSnapshot(lerJson(detalhe?.dadosAnteriores), detalhe?.entidade)
  const depois = normalizarSnapshot(lerJson(detalhe?.dadosNovos), detalhe?.entidade)
  const chaves = chavesComparacao(antes, depois)

  return (
    <div
      className={styles.fundo}
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) {
          aoFechar()
        }
      }}
    >
      <aside
        className={styles.painel}
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalhe-auditoria"
      >
        <div className={styles.cabecalho}>
          <div>
            <small>Auditoria</small>
            <h2 id="titulo-detalhe-auditoria">Detalhe da auditoria</h2>
          </div>
          <button
            ref={fecharRef}
            type="button"
            className={styles.fechar}
            onClick={aoFechar}
            aria-label="Fechar detalhes"
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.corpo}>
          <section className={styles.resumo}>
            <div className={styles.badges}>
              <span className={`${styles.badge} ${classeResultado(exibido.resultado)}`}>
                {rotuloResultado(exibido.resultado)}
              </span>
              <span className={`${styles.badge} ${styles.badgeNeutro}`}>
                {rotuloCategoria(exibido.categoria)}
              </span>
              <span className={`${styles.badge} ${styles.badgeAcao}`}>
                {rotuloAcao(exibido.acao)}
              </span>
            </div>
            <p className={styles.descricao}>{exibido.descricao || '—'}</p>
            <span className={styles.dataHora}>{formatarDataHora(exibido.dataHora)}</span>
          </section>

          {erro ? (
            <div className={styles.erro} role="alert">
              <p>{erro}</p>
              <button type="button" className={styles.botaoSecundario} onClick={aoTentarNovamente}>
                Tentar novamente
              </button>
            </div>
          ) : carregando || !detalhe ? (
            <p className={styles.carregando} role="status">Carregando detalhes...</p>
          ) : (
            <>
              <section className={styles.secao}>
                <h3>Quem fez</h3>
                <dl className={styles.lista}>
                  <div>
                    <dt>Usuário</dt>
                    <dd>{detalhe.usuarioNome || '—'}</dd>
                  </div>
                  <div>
                    <dt>Origem</dt>
                    <dd>{rotuloOrigem(detalhe.origem)}</dd>
                  </div>
                </dl>
              </section>

              <section className={styles.secao}>
                <h3>Registro afetado</h3>
                <div className={styles.registroAfetado}>
                  <p className={styles.entidade}>{rotuloEntidade(detalhe.entidade)}</p>
                  {camposAlterados.length > 0 && (
                    <div className={styles.chips}>
                      {camposAlterados.map((campo) => (
                        <span key={campo}>{rotuloCampo(campo)}</span>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {detalhe.resultado === 'FALHA' && detalhe.motivoFalha && (
                <section className={`${styles.secao} ${styles.secaoFalha}`}>
                  <h3>Motivo da falha</h3>
                  <p>{detalhe.motivoFalha}</p>
                </section>
              )}

              {chaves.length > 0 && (
                <section className={styles.secao}>
                  <h3>Antes e depois</h3>
                  <div className={styles.tabelaResponsiva}>
                    <table className={styles.tabela}>
                      <thead>
                        <tr>
                          <th scope="col">Campo</th>
                          <th scope="col">Antes</th>
                          <th scope="col">Depois</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chaves.map((chave) => {
                          const brutoAntes = antes?.[chave]
                          const brutoDepois = depois?.[chave]
                          const mudou = valorMudou(brutoAntes, brutoDepois)
                          const compararPorLinha =
                            (ehListaSimples(brutoAntes) && brutoAntes.length > 0)
                            || (ehListaSimples(brutoDepois) && brutoDepois.length > 0)
                          const linhasLista = compararPorLinha
                            ? alinharListas(brutoAntes, brutoDepois)
                            : null

                          return (
                            <tr key={chave} className={mudou ? styles.linhaAlterada : ''}>
                              <th scope="row">{rotuloCampo(chave)}</th>
                              {linhasLista ? (
                                <>
                                  <td>
                                    <ul className={`${styles.listaValores} ${styles.listaAlinhada}`}>
                                      {linhasLista.map((linha, indice) => (
                                        <li key={`antes-${indice}`}>
                                          {valorLegivel(chave, linha.antes)}
                                        </li>
                                      ))}
                                    </ul>
                                  </td>
                                  <td>
                                    <ul className={`${styles.listaValores} ${styles.listaAlinhada}`}>
                                      {linhasLista.map((linha, indice) => (
                                        <li key={`depois-${indice}`}>
                                          {valorLegivel(chave, linha.depois)}
                                        </li>
                                      ))}
                                    </ul>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td><Valor valor={valorLegivel(chave, brutoAntes)} /></td>
                                  <td><Valor valor={valorLegivel(chave, brutoDepois)} /></td>
                                </>
                              )}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  )
}

export default DetalheAuditoria
