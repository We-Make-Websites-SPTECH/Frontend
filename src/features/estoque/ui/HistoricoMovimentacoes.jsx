import { Clock } from 'lucide-react'
import { formatarDataHoraCurta } from '../../auditoria/model/formato'
import styles from '../../../pages/estoque/style.module.css'

function ItemHistorico({ item, oculto = false }) {
  return (
    <span
      className={`${styles.historicoItem} ${oculto ? styles.historicoCopia : ''}`}
      aria-hidden={oculto || undefined}
    >
      <b>{item.usuarioNome || 'Usuário'}</b>{' '}
      <span className={styles.historicoDetalhe}>
        {item.descricao || 'Movimentação de estoque'} ·{' '}
        {formatarDataHoraCurta(item.dataHora)}
      </span>
    </span>
  )
}

function HistoricoMovimentacoes({
  historico = [],
  carregando = false,
  erro = '',
  aoRecarregar,
}) {
  const temItens = historico.length > 0

  let mensagem = 'Nenhuma movimentação registrada hoje'

  if (carregando) {
    mensagem = 'Carregando movimentações...'
  } else if (erro) {
    mensagem = 'Não foi possível carregar o histórico.'
  }

  return (
    <section
      className={styles.historico}
      aria-label="Histórico recente de movimentações de estoque"
    >
      <span className={styles.historicoTitulo}>
        <Clock size={15} />
        Histórico
      </span>

      {temItens ? (
        <div className={styles.historicoJanela} tabIndex={0}>
          <div
            className={styles.historicoTrilho}
            style={{ animationDuration: `${historico.length * 7}s` }}
          >
            {historico.map((item) => (
              <ItemHistorico key={item.id} item={item} />
            ))}
            {historico.map((item) => (
              <ItemHistorico key={`copia-${item.id}`} item={item} oculto />
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.historicoVazio} role="status">
          <span>{mensagem}</span>
          {erro && !carregando && aoRecarregar && (
            <button type="button" className={styles.botaoTexto} onClick={aoRecarregar}>
              Tentar novamente
            </button>
          )}
        </div>
      )}
    </section>
  )
}

export { HistoricoMovimentacoes }
