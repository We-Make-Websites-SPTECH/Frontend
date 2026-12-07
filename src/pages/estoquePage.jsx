import { ArrowRightLeft, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { HistoricoMovimentacoes } from '../features/estoque/ui/HistoricoMovimentacoes'
import { formatar } from '../shared/lib/formatar'
import { unidadeDaApi } from '../shared/lib/unidades'
import styles from './estoque/style.module.css'

const filtrosEstoque = [
  'Todos',
  'Abaixo do limite',
  'Dentro do limite',
  'Desativados',
]

function Estoque({
  estoque,
  abaixoDoLimite,
  indicadores,
  carregandoIndicadores,
  erroIndicadores,
  recarregarIndicadores,
  abrirMovimentacao,
  abrirNovoInsumo,
  editarInsumo,
  desativarInsumo,
  historico,
  carregandoHistorico,
  erroHistorico,
  recarregarHistorico,
  filtro,
  setFiltro,
}) {
  const [pesquisa, setPesquisa] = useState('')

  const maisConsumidos = Object.values((indicadores?.insumosMaisConsumidos || []).reduce((grupos, item) => {
    const unidade = unidadeDaApi(item.unidadeMedida)
    if (!grupos[unidade] || Number(item.quantidadeConsumida) > Number(grupos[unidade].quantidadeConsumida)) {
      grupos[unidade] = item
    }
    return grupos
  }, {}))

  const insumosFiltrados = useMemo(() => (
    estoque
      .filter((item) => item.nome.toLowerCase().includes(pesquisa.toLowerCase()))
      .filter((item) => {
        if (filtro === 'Abaixo do limite') {
          return item.ativo && item.saldo < item.limite
        }
        if (filtro === 'Dentro do limite') {
          return item.ativo && item.saldo >= item.limite
        }
        if (filtro === 'Desativados') {
          return !item.ativo
        }
        return true
      })
  ), [estoque, pesquisa, filtro])

  function statusDoInsumo(item) {
    if (!item.ativo) {
      return { classe: styles.statusDesativado, texto: 'Desativado' }
    }
    if (item.saldo < item.limite) {
      return { classe: styles.statusBaixo, texto: 'Estoque baixo' }
    }
    return { classe: styles.statusNormal, texto: 'Ativo' }
  }

  return (
    <section className={styles.conteudo}>
      <HistoricoMovimentacoes
        historico={historico}
        carregando={carregandoHistorico}
        erro={erroHistorico}
        aoRecarregar={recarregarHistorico}
      />

      <div className={styles.cabecalhoPagina}>
        <div>
          <small>OPERAÇÃO / ESTOQUE</small>
          <h1>Estoque</h1>
          <p>Acompanhe seus insumos e mantenha as compras organizadas.</p>
        </div>
        <div className={styles.acoesCabecalho}>
          <button className={styles.botaoSecundario} onClick={abrirMovimentacao}>
            <ArrowRightLeft size={17} />
            Movimentar estoque
          </button>
          <button className={styles.botaoPrimario} onClick={abrirNovoInsumo}>
            <Plus size={17} />
            Novo insumo
          </button>
        </div>
      </div>

      <div className={styles.indicadores}>
        <div>
          <small>Abaixo do limite</small>
          <strong>{abaixoDoLimite.length} insumos</strong>
          <span>precisam de atenção</span>
        </div>
        <div>
          <small>Mais consumido por unidade</small>
          {erroIndicadores ? (
            <>
              <strong>Indicador indisponível</strong>
              <button type="button" className={styles.botaoTexto} onClick={recarregarIndicadores}>Tentar novamente</button>
            </>
          ) : carregandoIndicadores ? (
            <>
              <strong>Carregando...</strong>
              <span>consultando indicadores</span>
            </>
          ) : maisConsumidos.length ? (
            <>
              {maisConsumidos.map((item) => <strong key={item.unidadeMedida}>
                {item.nome} · {formatar(item.quantidadeConsumida)} {unidadeDaApi(item.unidadeMedida)}
              </strong>)}
              <span>nos últimos 30 dias</span>
            </>
          ) : (
            <>
              <strong>Sem consumo</strong>
              <span>nenhum consumo registrado no período</span>
            </>
          )}
        </div>
      </div>

      <div className={styles.cartao}>
        <div className={styles.tituloCartao}>
          <div>
            <h2>Seus insumos</h2>
            <small>{estoque.length} cadastrados</small>
          </div>
          <span>Unidades de consumo</span>
        </div>

        <div className={styles.ferramentas}>
          <div className={styles.pesquisa}>
            <Search size={17} />
            <input
              placeholder="Pesquisar insumo..."
              value={pesquisa}
              onChange={(evento) => setPesquisa(evento.target.value)}
            />
          </div>
          <div className={styles.filtros}>
            {filtrosEstoque.map((opcao) => (
              <button
                key={opcao}
                className={filtro === opcao ? styles.filtroAtivo : ''}
                onClick={() => setFiltro(opcao)}
              >
                {opcao}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.tabelaResponsiva}>
          <table>
            <caption className="somenteLeitor">Insumos em estoque</caption>
            <thead>
              <tr>
                <th scope="col">INSUMO</th>
                <th scope="col">UNIDADE</th>
                <th scope="col">SALDO ATUAL</th>
                <th scope="col">LIMITE</th>
                <th scope="col">STATUS</th>
                <th scope="col">AÇÃO</th>
              </tr>
            </thead>
            <tbody>
              {insumosFiltrados.map((item) => {
                const status = statusDoInsumo(item)
                const nivel = Math.min(
                  100,
                  Math.max(4, item.saldo / Math.max(item.limite * 2, 1) * 100),
                )

                return (
                  <tr key={item.id}>
                    <td>
                      <b>{item.nome}</b>
                      {item.fornecedor && (
                        <small>Fornecedor: {item.fornecedor}</small>
                      )}
                    </td>
                    <td>{item.unidade}</td>
                    <td>
                      <b>{formatar(item.saldo)} {item.unidade}</b>
                      <div className={styles.barraNivel}>
                        <span style={{ width: `${nivel}%` }} />
                      </div>
                    </td>
                    <td>{formatar(item.limite)} {item.unidade}</td>
                    <td>
                      <span className={status.classe}>● {status.texto}</span>
                    </td>
                    <td>
                      <div className={styles.acoesTabela}>
                        {item.ativo && (
                          <button
                            className={styles.botaoTexto}
                            onClick={() => editarInsumo(item)}
                          >
                            Editar dados
                          </button>
                        )}
                        {item.ativo && (
                          <button
                            className={styles.botaoTexto}
                            onClick={() => {
                              if (window.confirm(`Desativar ${item.nome}?`)) {
                                desativarInsumo(item)
                              }
                            }}
                          >
                            Desativar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!insumosFiltrados.length && (
            <div className={styles.vazio}>Nenhum insumo encontrado.</div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Estoque
