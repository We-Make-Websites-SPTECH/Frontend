import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Search, Users, ShieldCheck, X, Eye, EyeOff, UserPlus, Pencil, Power } from 'lucide-react'
import { ApiError } from '../shared/lib/api'
import {
  alterarStatusUsuario,
  atualizarCargo,
  atualizarPermissoesDoCargo,
  atualizarUsuario,
  criarCargo,
  criarUsuario,
  listarCargos,
  listarPermissoes,
  listarUsuarios,
} from '../entities/usuario/usuario.api'
import styles from './usuarios/style.module.css'

const secoes = [
  { id: 'usuarios', label: 'Usuários', icone: Users },
  { id: 'cargos', label: 'Cargos e permissões', icone: ShieldCheck },
]

function mensagemDeErro(falha, padrao) {
  if (falha instanceof ApiError && falha.status === 403) return 'Apenas administradores podem realizar esta ação.'
  return falha?.message || padrao
}

function alternarId(lista, id) {
  return lista.includes(id) ? lista.filter((atual) => atual !== id) : [...lista, id]
}

function UsuariosPage({ usuarioId }) {
  const [secao, setSecao] = useState('usuarios')
  const [usuarios, setUsuarios] = useState([])
  const [cargos, setCargos] = useState([])
  const [permissoes, setPermissoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState('')
  const [pesquisa, setPesquisa] = useState('')
  const [aviso, setAviso] = useState('')
  const [erroAcao, setErroAcao] = useState('')
  const [modalUsuario, setModalUsuario] = useState(null)
  const [modalCargo, setModalCargo] = useState(null)
  const [alterandoId, setAlterandoId] = useState(null)

  const carregar = useCallback(async () => {
    setErroCarga('')
    try {
      const [listaUsuarios, listaCargos, listaPermissoes] = await Promise.all([
        listarUsuarios(), listarCargos(), listarPermissoes(),
      ])
      setUsuarios(listaUsuarios || [])
      setCargos(listaCargos || [])
      setPermissoes(listaPermissoes || [])
    } catch (falha) {
      setErroCarga(mensagemDeErro(falha, 'Não foi possível carregar os dados de acesso.'))
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => { carregar() }, [carregar])

  const usuariosFiltrados = useMemo(() => usuarios.filter((usuario) => (
    `${usuario.nome} ${usuario.email}`.toLowerCase().includes(pesquisa.toLowerCase())
  )), [usuarios, pesquisa])

  function avisar(texto) {
    setErroAcao('')
    setAviso(texto)
  }

  async function alternarStatus(usuario) {
    setAviso('')
    setErroAcao('')
    setAlterandoId(usuario.id)
    try {
      await alterarStatusUsuario(usuario.id, !usuario.ativo)
      await carregar()
      avisar(usuario.ativo ? 'Usuário desativado.' : 'Usuário reativado.')
    } catch (falha) {
      setErroAcao(mensagemDeErro(falha, 'Não foi possível alterar o status do usuário.'))
    } finally {
      setAlterandoId(null)
    }
  }

  async function aoSalvarUsuario(texto) {
    setModalUsuario(null)
    await carregar()
    avisar(texto)
  }

  async function aoSalvarCargo(texto) {
    setModalCargo(null)
    await carregar()
    avisar(texto)
  }

  return (
    <section className={styles.conteudo}>
      <div className={styles.cabecalhoPagina}>
        <div>
          <small>ADMINISTRAÇÃO / ACESSOS</small>
          <h1>Usuários e permissões</h1>
          <p>Cadastre pessoas da equipe e organize o acesso ao sistema.</p>
        </div>
        {secao === 'usuarios' && (
          <button className={styles.botaoPrimario} type="button" disabled={carregando || !cargos.length}
            onClick={() => { setAviso(''); setModalUsuario({}) }}>
            <Plus size={17} /> Novo usuário
          </button>
        )}
        {secao === 'cargos' && (
          <button className={styles.botaoPrimario} type="button" disabled={carregando}
            onClick={() => { setAviso(''); setModalCargo({}) }}>
            <Plus size={17} /> Novo cargo
          </button>
        )}
      </div>

      <nav className={styles.abas} aria-label="Gerenciamento">
        {secoes.map(({ id, label, icone: Icone }) => (
          <button key={id} type="button" className={secao === id ? styles.abaAtiva : ''}
            onClick={() => setSecao(id)}>
            <Icone size={17} /> {label}
          </button>
        ))}
      </nav>

      {aviso && <p className={styles.avisoSucesso} role="status">{aviso}</p>}
      {erroAcao && <p className={styles.erro} role="alert">{erroAcao}</p>}
      {erroCarga && <p className={styles.erro} role="alert">{erroCarga}</p>}

      {secao === 'usuarios' && (
        <div className={styles.cartao}>
          <div className={styles.tituloCartao}>
            <div><h2>Equipe</h2><small>{usuarios.length} {usuarios.length === 1 ? 'usuário cadastrado' : 'usuários cadastrados'}</small></div>
          </div>
          <div className={styles.ferramentas}>
            <div className={styles.pesquisa}>
              <Search size={17} />
              <input aria-label="Pesquisar usuários" placeholder="Pesquisar por nome ou e-mail..."
                value={pesquisa} onChange={(evento) => setPesquisa(evento.target.value)} />
            </div>
          </div>
          {carregando ? (
            <div className={styles.vazio}><span>Carregando usuários...</span></div>
          ) : usuariosFiltrados.length ? (
            <div className={styles.tabelaResponsiva}>
              <table>
                <thead><tr><th>USUÁRIO</th><th>E-MAIL</th><th>CARGOS</th><th>STATUS</th><th>AÇÕES</th></tr></thead>
                <tbody>
                  {usuariosFiltrados.map((usuario) => (
                    <tr key={usuario.id}>
                      <td><b>{usuario.nome}</b></td>
                      <td>{usuario.email}</td>
                      <td>
                        <span className={styles.etiquetas}>
                          {(usuario.cargos || []).map((cargo) => <span key={cargo.id} className={styles.etiqueta}>{cargo.nome}</span>)}
                        </span>
                      </td>
                      <td><span className={usuario.ativo ? styles.statusAtivo : styles.statusInativo}>{usuario.ativo ? 'Ativo' : 'Inativo'}</span></td>
                      <td>
                        <span className={styles.acoesLinha}>
                          <button type="button" onClick={() => { setAviso(''); setModalUsuario(usuario) }}
                            aria-label={`Editar ${usuario.nome}`} title="Editar"><Pencil size={16} /></button>
                          <button type="button" onClick={() => alternarStatus(usuario)}
                            disabled={alterandoId === usuario.id || usuario.id === usuarioId}
                            aria-label={`${usuario.ativo ? 'Desativar' : 'Reativar'} ${usuario.nome}`}
                            title={usuario.id === usuarioId ? 'Você não pode desativar o próprio usuário' : (usuario.ativo ? 'Desativar' : 'Reativar')}>
                            <Power size={16} />
                          </button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.vazio}>
              <Users size={28} />
              <strong>{pesquisa ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'}</strong>
              <span>{pesquisa ? 'Tente pesquisar por outro nome ou e-mail.' : 'Use “Novo usuário” para cadastrar alguém da equipe.'}</span>
            </div>
          )}
        </div>
      )}

      {secao === 'cargos' && (
        <CargosEPermissoes cargos={cargos} permissoes={permissoes} carregando={carregando}
          aoEditar={(cargo) => { setAviso(''); setModalCargo(cargo) }}
          aoSalvarPermissoes={async (alteracoes) => {
            setAviso('')
            setErroAcao('')
            try {
              for (const { cargo, ids } of alteracoes) await atualizarPermissoesDoCargo(cargo.id, ids)
              await carregar()
              avisar(alteracoes.length === 1
                ? `Permissões do cargo ${alteracoes[0].cargo.nome} atualizadas.`
                : 'Permissões dos cargos atualizadas.')
              return true
            } catch (falha) {
              await carregar()
              setErroAcao(mensagemDeErro(falha, 'Não foi possível salvar as permissões.'))
              return false
            }
          }} />
      )}

      {modalUsuario && (
        <ModalUsuario usuario={modalUsuario.id ? modalUsuario : null} cargos={cargos}
          aoFechar={() => setModalUsuario(null)} aoSalvar={aoSalvarUsuario} />
      )}
      {modalCargo && (
        <ModalCargo cargo={modalCargo.id ? modalCargo : null} permissoes={permissoes}
          aoFechar={() => setModalCargo(null)} aoSalvar={aoSalvarCargo} />
      )}
    </section>
  )
}

function ListaChecks({ itens, selecionados, aoAlternar, desabilitado = false, rotulo }) {
  return (
    <div className={styles.listaChecks} role="group" aria-label={rotulo}>
      {itens.map((item) => (
        <label key={item.id} className={`${styles.check} ${desabilitado ? styles.checkTravado : ''}`}>
          <input type="checkbox" checked={selecionados.includes(item.id)} disabled={desabilitado}
            onChange={() => aoAlternar(item.id)} />
          <span><b>{item.titulo}</b>{item.detalhe && <small>{item.detalhe}</small>}</span>
        </label>
      ))}
    </div>
  )
}

function CargosEPermissoes({ cargos, permissoes, carregando, aoEditar, aoSalvarPermissoes }) {
  const [rascunho, setRascunho] = useState({})
  const [salvando, setSalvando] = useState(false)

  const originais = useMemo(() => Object.fromEntries(
    cargos.map((cargo) => [cargo.id, (cargo.permissoes || []).map((permissao) => permissao.id)]),
  ), [cargos])

  useEffect(() => { setRascunho(originais) }, [originais])

  if (carregando) return <div className={styles.cartao}><div className={styles.vazio}><span>Carregando cargos...</span></div></div>
  if (!cargos.length) {
    return (
      <div className={styles.cartao}>
        <div className={styles.vazio}><ShieldCheck size={28} /><strong>Nenhum cargo cadastrado</strong><span>Use “Novo cargo” para criar o primeiro.</span></div>
      </div>
    )
  }

  const alteracoes = cargos
    .filter((cargo) => {
      if (cargo.fixo) return false
      const atual = rascunho[cargo.id] || []
      const original = originais[cargo.id] || []
      return atual.length !== original.length || atual.some((id) => !original.includes(id))
    })
    .map((cargo) => ({ cargo, ids: rascunho[cargo.id] }))

  function marcado(cargo, permissaoId) {
    return cargo.fixo || (rascunho[cargo.id] || []).includes(permissaoId)
  }

  async function salvar() {
    setSalvando(true)
    await aoSalvarPermissoes(alteracoes)
    setSalvando(false)
  }

  return (
    <div className={styles.cartao}>
      <div className={styles.tituloCartao}>
        <div><h2>Matriz de permissões</h2><small>Marque o que cada cargo pode fazer. O cargo Administrador é fixo e possui todas as permissões.</small></div>
      </div>
      <div className={styles.tabelaResponsiva}>
        <table className={styles.matriz}>
          <thead>
            <tr>
              <th>PERMISSÃO</th>
              {cargos.map((cargo) => (
                <th key={cargo.id} className={styles.colunaCargo}>
                  <span className={styles.cabecaCargo}>
                    {cargo.nome}{cargo.fixo ? ' (fixo)' : ''}
                    {!cargo.fixo && (
                      <button type="button" onClick={() => aoEditar(cargo)} aria-label={`Editar cargo ${cargo.nome}`} title="Editar cargo">
                        <Pencil size={13} />
                      </button>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissoes.map((permissao) => (
              <tr key={permissao.id}>
                <td>{permissao.descricao}</td>
                {cargos.map((cargo) => (
                  <td key={cargo.id} className={styles.colunaCargo}>
                    <input type="checkbox" className={styles.checkMatriz} checked={marcado(cargo, permissao.id)} disabled={Boolean(cargo.fixo)}
                      aria-label={`${permissao.descricao} para ${cargo.nome}`}
                      onChange={() => setRascunho((atual) => ({ ...atual, [cargo.id]: alternarId(atual[cargo.id] || [], permissao.id) }))} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.acoesModal}>
        <button className={styles.botaoSecundario} type="button" disabled={!alteracoes.length || salvando}
          onClick={() => setRascunho(originais)}>Descartar</button>
        <button className={styles.botaoPrimario} type="button" disabled={!alteracoes.length || salvando} onClick={salvar}>
          {salvando ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>
    </div>
  )
}

function Modal({ titulo, rotulo, descricao, aoFechar, enviando, children }) {
  return (
    <div className={styles.fundoModal} onMouseDown={(evento) => { if (evento.target === evento.currentTarget && !enviando) aoFechar() }}>
      <section className={styles.modal} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className={styles.topoModal}>
          <div><small>{rotulo}</small><h2>{titulo}</h2></div>
          <button className={styles.fecharModal} type="button" onClick={aoFechar} disabled={enviando} aria-label="Fechar"><X size={20} /></button>
        </div>
        <p className={styles.textoModal}>{descricao}</p>
        {children}
      </section>
    </div>
  )
}

function CampoSenha({ rotulo, valor, aoAlterar, obrigatorio, placeholder }) {
  const [visivel, setVisivel] = useState(false)
  return (
    <label className={styles.campo}>{rotulo}
      <span className={styles.entradaSenha}>
        <input type={visivel ? 'text' : 'password'} value={valor} onChange={(evento) => aoAlterar(evento.target.value)}
          placeholder={placeholder} minLength={obrigatorio ? 8 : undefined} maxLength={64}
          autoComplete="new-password" required={obrigatorio} />
        <button type="button" onClick={() => setVisivel(!visivel)} aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}>
          {visivel ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  )
}

function ModalUsuario({ usuario, cargos, aoFechar, aoSalvar }) {
  const edicao = Boolean(usuario)
  const [formulario, setFormulario] = useState({
    nome: usuario?.nome || '', email: usuario?.email || '', senha: '', confirmacao: '',
  })
  const [cargoIds, setCargoIds] = useState((usuario?.cargos || []).map((cargo) => cargo.id))
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  function alterar(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    if (formulario.senha !== formulario.confirmacao) {
      setErro('As senhas não coincidem.')
      return
    }
    if (!cargoIds.length) {
      setErro('Selecione pelo menos um cargo.')
      return
    }
    const dados = { nome: formulario.nome.trim(), email: formulario.email.trim(), senha: formulario.senha, cargoIds }
    setEnviando(true)
    try {
      if (edicao) await atualizarUsuario(usuario.id, dados)
      else await criarUsuario(dados)
      await aoSalvar(edicao ? 'Usuário atualizado com sucesso.' : 'Usuário cadastrado com sucesso.')
    } catch (falha) {
      setErro(falha instanceof ApiError && falha.status === 409
        ? (falha.message || 'Este e-mail já está cadastrado.')
        : mensagemDeErro(falha, 'Não foi possível salvar o usuário.'))
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={edicao ? 'Editar usuário' : 'Cadastrar usuário'} rotulo={edicao ? 'ACESSO' : 'NOVO ACESSO'}
      descricao={edicao ? 'Altere os dados, os cargos ou a senha do colaborador.' : 'Preencha os dados para criar uma conta de acesso ao Primarella.'}
      aoFechar={aoFechar} enviando={enviando}>
      <form onSubmit={enviar}>
        {erro && <p className={styles.erro} role="alert">{erro}</p>}
        <label className={styles.campo}>Nome completo
          <input value={formulario.nome} onChange={(evento) => alterar('nome', evento.target.value)}
            placeholder="Nome do colaborador" maxLength={45} autoComplete="name" required />
        </label>
        <label className={styles.campo}>E-mail
          <input type="email" value={formulario.email} onChange={(evento) => alterar('email', evento.target.value)}
            placeholder="colaborador@primarella.com" maxLength={255} autoComplete="email" required />
        </label>
        <CampoSenha rotulo={edicao ? 'Nova senha (opcional)' : 'Senha'} valor={formulario.senha}
          aoAlterar={(valor) => alterar('senha', valor)} obrigatorio={!edicao}
          placeholder={edicao ? 'Deixe em branco para manter a atual' : 'Mínimo de 8 caracteres'} />
        <CampoSenha rotulo="Confirmar senha" valor={formulario.confirmacao}
          aoAlterar={(valor) => alterar('confirmacao', valor)} obrigatorio={!edicao || Boolean(formulario.senha)}
          placeholder="Digite a senha novamente" />
        <div className={styles.campo}>Cargos
          <ListaChecks rotulo="Cargos do usuário" itens={cargos.map((cargo) => ({ id: cargo.id, titulo: cargo.nome, detalhe: cargo.descricao }))}
            selecionados={cargoIds} aoAlternar={(id) => setCargoIds((atual) => alternarId(atual, id))} />
        </div>
        <div className={styles.acoesModal}>
          <button className={styles.botaoSecundario} type="button" onClick={aoFechar} disabled={enviando}>Cancelar</button>
          <button className={styles.botaoPrimario} type="submit" disabled={enviando}>
            <UserPlus size={17} /> {enviando ? 'Salvando...' : (edicao ? 'Salvar alterações' : 'Cadastrar usuário')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ModalCargo({ cargo, permissoes, aoFechar, aoSalvar }) {
  const edicao = Boolean(cargo)
  const [nome, setNome] = useState(cargo?.nome || '')
  const [descricao, setDescricao] = useState(cargo?.descricao || '')
  const [permissaoIds, setPermissaoIds] = useState([])
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      if (edicao) await atualizarCargo(cargo.id, { nome: nome.trim(), descricao: descricao.trim() })
      else await criarCargo({ nome: nome.trim(), descricao: descricao.trim(), permissaoIds })
      await aoSalvar(edicao ? 'Cargo atualizado com sucesso.' : 'Cargo criado com sucesso.')
    } catch (falha) {
      setErro(mensagemDeErro(falha, 'Não foi possível salvar o cargo.'))
      setEnviando(false)
    }
  }

  return (
    <Modal titulo={edicao ? 'Editar cargo' : 'Novo cargo'} rotulo="CARGO"
      descricao={edicao ? 'Altere o nome e a descrição. As permissões são ajustadas na lista de cargos.' : 'Defina o cargo e escolha as permissões iniciais.'}
      aoFechar={aoFechar} enviando={enviando}>
      <form onSubmit={enviar}>
        {erro && <p className={styles.erro} role="alert">{erro}</p>}
        <label className={styles.campo}>Nome do cargo
          <input value={nome} onChange={(evento) => setNome(evento.target.value)} placeholder="Ex.: Atendente" maxLength={45} required />
        </label>
        <label className={styles.campo}>Descrição
          <input value={descricao} onChange={(evento) => setDescricao(evento.target.value)} placeholder="Opcional" maxLength={255} />
        </label>
        {!edicao && (
          <div className={styles.campo}>Permissões
            <ListaChecks rotulo="Permissões do novo cargo"
              itens={permissoes.map((permissao) => ({ id: permissao.id, titulo: permissao.descricao, detalhe: permissao.codigo }))}
              selecionados={permissaoIds} aoAlternar={(id) => setPermissaoIds((atual) => alternarId(atual, id))} />
          </div>
        )}
        <div className={styles.acoesModal}>
          <button className={styles.botaoSecundario} type="button" onClick={aoFechar} disabled={enviando}>Cancelar</button>
          <button className={styles.botaoPrimario} type="submit" disabled={enviando}>{enviando ? 'Salvando...' : 'Salvar cargo'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default UsuariosPage
