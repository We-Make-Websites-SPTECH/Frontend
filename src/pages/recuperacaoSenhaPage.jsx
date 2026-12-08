import { useEffect, useRef, useState } from 'react'
import { Lock, Mail } from 'lucide-react'
import { solicitarRedefinicaoSenha } from '../entities/auth/auth.api'
import { ApiError } from '../shared/lib/api'
import styles from '../app/app.module.css'

function RecuperacaoSenhaPage() {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [segundosRestantes, setSegundosRestantes] = useState(0)
  const envioEmAndamento = useRef(false)

  useEffect(() => {
    if (segundosRestantes <= 0) return

    const temporizador = window.setTimeout(() => {
      setSegundosRestantes((atual) => Math.max(0, atual - 1))
    }, 1000)

    return () => window.clearTimeout(temporizador)
  }, [segundosRestantes])

  async function enviar(evento) {
    evento.preventDefault()
    if (envioEmAndamento.current || segundosRestantes > 0) return

    setErro('')
    setMensagem('')
    envioEmAndamento.current = true
    setEnviando(true)

    try {
      await solicitarRedefinicaoSenha(email)
      setMensagem('Se houver uma conta ativa associada a este e-mail, o administrador será notificado.')
      setSegundosRestantes(60)
    } catch (falha) {
      if (falha instanceof ApiError && falha.status === 400) {
        setErro('Informe um e-mail válido com até 255 caracteres.')
      } else if (falha instanceof ApiError && falha.status === 429) {
        setErro('Aguarde 60 segundos antes de enviar outra solicitação.')
        setSegundosRestantes(60)
      } else if (falha instanceof ApiError && falha.status === 0) {
        setErro('Não foi possível conectar ao servidor.')
      } else {
        setErro('Não foi possível enviar a solicitação. Tente novamente mais tarde.')
        if (falha instanceof ApiError && falha.status === 503) {
          setSegundosRestantes(60)
        }
      }
    } finally {
      envioEmAndamento.current = false
      setEnviando(false)
    }
  }

  return (
    <main className={styles.telaLogin}>
      <section className={styles.cartaoLogin} aria-labelledby="titulo-recuperacao">
        <div className={styles.logoLogin}>Primarella</div>
        <h1 id="titulo-recuperacao">Redefinição de senha</h1>
        <p className={styles.ajudaLogin}>
          Informe seu e-mail cadastrado. O administrador será notificado para ajudar na alteração da senha.
        </p>

        <form onSubmit={enviar} aria-busy={enviando}>
          {mensagem && (
            <p className={styles.mensagemSucesso} role="status">{mensagem}</p>
          )}
          {erro && (
            <p className={styles.mensagemErro} role="alert">{erro}</p>
          )}

          <div className={styles.campoLogin}>
            <label htmlFor="email-recuperacao">E-mail</label>
            <div className={styles.entradaLogin}>
              <Mail size={17} aria-hidden="true" />
              <input
                id="email-recuperacao"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                maxLength={255}
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                onBlur={() => setEmail((atual) => atual.trim())}
                disabled={enviando}
                required
              />
            </div>
          </div>

          <button
            className={styles.botaoPrimario}
            type="submit"
            disabled={enviando || segundosRestantes > 0}
          >
            {enviando
              ? 'Enviando...'
              : segundosRestantes > 0
                ? `Aguarde ${segundosRestantes}s`
                : 'Enviar solicitação'}
          </button>
        </form>

        <a className={`${styles.botaoTexto} ${styles.voltarLogin}`} href="#/login">
          Voltar ao login
        </a>
        <p className={styles.rodapeLogin}>
          <Lock size={12} aria-hidden="true" />
          Acesso restrito à equipe Primarella
        </p>
      </section>
    </main>
  )
}

export default RecuperacaoSenhaPage
