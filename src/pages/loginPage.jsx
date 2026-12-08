import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import styles from '../app/app.module.css'

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')

function LoginPage({ aoEntrar }) {
  return (
    <main className={styles.telaLogin}>
      <section className={styles.cartaoLogin}>
        <div className={styles.logoLogin}>Primarella</div>
        <h1>Acesse sua conta</h1>
        <FormularioLogin aoEntrar={aoEntrar} />
        <p className={styles.rodapeLogin}>
          <Lock size={12} aria-hidden="true" />
          Acesso restrito à equipe Primarella
        </p>
      </section>
    </main>
  )
}

function CampoLogin({ id, label, icone: Icone, children }) {
  return (
    <div className={styles.campoLogin}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.entradaLogin}>
        <Icone size={17} aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}

function FormularioLogin({ aoEntrar }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [senhaVisivel, setSenhaVisivel] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      })
      if (!resposta.ok) {
        setErro('E-mail ou senha inválidos.')
        return
      }
      aoEntrar(await resposta.json())
    } catch {
      setErro('Não foi possível conectar ao servidor.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar}>
      {erro && <p className={styles.mensagemErro} role="alert">{erro}</p>}
      <CampoLogin id="email" label="E-mail" icone={Mail}>
        <input id="email" type="email" placeholder="seu@email.com" autoComplete="email"
          value={email} onChange={(evento) => setEmail(evento.target.value)} required />
      </CampoLogin>
      <CampoLogin id="senha" label="Senha" icone={Lock}>
        <input id="senha" type={senhaVisivel ? 'text' : 'password'} placeholder="Sua senha"
          autoComplete="current-password" value={senha}
          onChange={(evento) => setSenha(evento.target.value)} required />
        <button className={styles.mostrarSenha} type="button" onClick={() => setSenhaVisivel(!senhaVisivel)}
          aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}>
          {senhaVisivel ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </CampoLogin>
      <button className={styles.botaoPrimario} type="submit" disabled={enviando}>
        {enviando ? 'Entrando...' : 'Entrar'}
      </button>
      <a className={`${styles.botaoTexto} ${styles.esqueciSenha}`} href="#/recuperar-senha">
        Esqueci minha senha
      </a>
    </form>
  )
}

export default LoginPage
