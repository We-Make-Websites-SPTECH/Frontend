import { Search } from 'lucide-react'
import { hojeISO, formatarDataHora } from '../features/auditoria/model/formato'
import {
  OPCOES_CATEGORIA,
  rotuloAcao,
  rotuloCategoria,
  rotuloResultado,
} from '../features/auditoria/model/rotulos'
import DetalheAuditoria from '../features/auditoria/ui/DetalheAuditoria'
import styles from './auditoria/style.module.css'

function classeResultado(resultado) {
  if (resultado === 'FALHA') {
    return styles.badgeFalha
  }

  if (resultado === 'SUCESSO') {
    return styles.badgeSucesso
  }

  return styles.badgeNeutro
}

function Auditoria({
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
}) {
  const total = registrosFiltrados.length
  const emEspera = carregando || !carregado

  function abrirComTeclado(evento, registro) {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault()
      abrirDetalhe(registro)
    }
  }

  return (
    <section className={styles.conteudo}>
      <div className={styles.cabecalhoPagina}>
        <div>
          <small>ADMINISTRAÇÃO / AUDITORIA</small>
          <h1>Auditoria</h1>
          <p>Cada alteração tem uma história e um responsável.</p>
        </div>
      </div>

      <div className={styles.cartao}>
        <div className={styles.tituloCartao}>
          <h2>Rastreabilidade da operação</h2>
          <span className={styles.contador}>
            {emEspera
              ? 'Carregando...'
              : `${total} ${total === 1 ? 'registro' : 'registros'}`}
          </span>
        </div>

        <div className={styles.ferramentas}>
          <div className={styles.pesquisa}>
            <Search size={17} />
            <input
              type="search"
              placeholder="Pesquisar ação, usuário ou entidade..."
              aria-label="Pesquisar registros de auditoria"
              value={filtros.busca}
              onChange={(evento) => atualizarFiltro('busca', evento.target.value)}
            />
          </div>

          <div className={styles.filtrosCampos}>
            <label>
              <span>Data</span>
              <input
                type="date"
                value={filtros.data}
                max={hojeISO()}
                onChange={(evento) => atualizarFiltro('data', evento.target.value)}
              />
            </label>
            <label>
              <span>Categoria</span>
              <select
                value={filtros.categoria}
                onChange={(evento) => atualizarFiltro('categoria', evento.target.value)}
              >
                <option value="">Todas</option>
                {OPCOES_CATEGORIA.map((opcao) => (
                  <option key={opcao.valor} value={opcao.valor}>
                    {opcao.rotulo}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Quem fez</span>
              <select
                value={filtros.usuarioId}
                onChange={(evento) => atualizarFiltro('usuarioId', evento.target.value)}
              >
                <option value="">Todos</option>
                {usuarios.map((usuario) => (
                  <option key={usuario.id} value={usuario.id}>
                    {usuario.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {erro ? (
          <div className={styles.erro} role="alert">
            <p>{erro}</p>
            <button type="button" className={styles.botaoSecundario} onClick={recarregar}>
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className={styles.tabelaResponsiva}>
            <table>
              <caption className="somenteLeitor">Registros de auditoria</caption>
              <thead>
                <tr>
                  <th scope="col">Data / hora</th>
                  <th scope="col">Usuário</th>
                  <th scope="col" className={styles.celulaCentro}>Categoria</th>
                  <th scope="col" className={styles.celulaCentro}>Ação</th>
                  <th scope="col" className={styles.celulaCentro}>Resultado</th>
                  <th scope="col">Detalhe</th>
                </tr>
              </thead>
              <tbody>
                {!emEspera && registrosFiltrados.map((registro) => (
                  <tr
                    key={registro.id}
                    className={styles.linhaClicavel}
                    tabIndex={0}
                    title="Clique para ver os detalhes"
                    onClick={() => abrirDetalhe(registro)}
                    onKeyDown={(evento) => abrirComTeclado(evento, registro)}
                  >
                    <td className={styles.dataHora}>{formatarDataHora(registro.dataHora)}</td>
                    <td>
                      <b>{registro.usuarioNome || 'Usuário'}</b>
                    </td>
                    <td className={styles.celulaCentro}>
                      <span className={styles.categoriaTexto}>
                        {rotuloCategoria(registro.categoria)}
                      </span>
                    </td>
                    <td className={styles.celulaCentro}>
                      <span className={`${styles.badge} ${styles.badgeAcao}`}>
                        {rotuloAcao(registro.acao)}
                      </span>
                    </td>
                    <td className={styles.celulaCentro}>
                      <span className={`${styles.badge} ${classeResultado(registro.resultado)}`}>
                        {rotuloResultado(registro.resultado)}
                      </span>
                    </td>
                    <td className={styles.detalhe}>{registro.descricao}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {emEspera ? (
              <div className={styles.vazio} role="status">Carregando registros...</div>
            ) : !registrosFiltrados.length && (
              <div className={styles.vazio}>Nenhum registro nesta data com esses filtros.</div>
            )}
          </div>
        )}
      </div>

      {detalheResumo && (
        <DetalheAuditoria
          resumo={detalheResumo}
          detalhe={detalhe}
          carregando={detalheCarregando}
          erro={detalheErro}
          aoFechar={fecharDetalhe}
          aoTentarNovamente={recarregarDetalhe}
        />
      )}
    </section>
  )
}

export default Auditoria
