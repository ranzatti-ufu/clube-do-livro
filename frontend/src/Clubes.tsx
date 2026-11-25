import { useState, type FormEvent } from 'react'
import './Clubes.css'

type Membro = {
  usuarioId: string
  nome: string
  email: string
}

type ContaAutenticada = {
  nome: string
  email: string
}

type Clube = {
  id: string
  nome: string
  descricao: string
}

const api = 'http://localhost:8080/api/clubes'

async function requisitar(caminho: string, autorizacao: string, opcoes: RequestInit = {}) {
  const headers = new Headers(opcoes.headers)
  headers.set('Authorization', autorizacao)
  headers.set('X-Requested-With', 'XMLHttpRequest')

  const resposta = await fetch(`${api}${caminho}`, {
    ...opcoes,
    headers,
    credentials: 'include',
  }).catch(() => {
    throw new Error('Não foi possível conectar à API. Confira se o backend está rodando.')
  })

  if (resposta.status === 401) throw new Error('E-mail ou senha inválidos.')
  if (resposta.status === 403) throw new Error('Esta operação exige a conta do organizador.')
  if (resposta.status === 409) throw new Error('Esse usuário já participa do clube.')
  if (resposta.status === 400) throw new Error('Confira os dados informados.')
  if (resposta.status === 404) {
    const erro = await resposta.json().catch(() => null)
    throw new Error(erro?.message || 'O clube ou o usuário informado não foi encontrado.')
  }
  if (!resposta.ok) throw new Error('Não foi possível concluir a operação.')

  return resposta
}

async function alterar(caminho: string, autorizacao: string, method: string, dados?: object) {
  const resposta = await requisitar('/csrf', autorizacao)
  const csrf: { headerName: string; token: string } = await resposta.json()
  return requisitar(caminho, autorizacao, {
    method,
    headers: { [csrf.headerName]: csrf.token, 'Content-Type': 'application/json' },
    body: dados === undefined ? undefined : JSON.stringify(dados),
  })
}

function Clubes() {
  const [autorizacao, setAutorizacao] = useState('')
  const [contaAutenticada, setContaAutenticada] = useState<ContaAutenticada | null>(null)
  const [conta, setConta] = useState('')
  const [senha, setSenha] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [clubes, setClubes] = useState<Clube[]>([])
  const [clubeId, setClubeId] = useState<string | null>(null)
  const [membros, setMembros] = useState<Membro[]>([])
  const [membrosCarregados, setMembrosCarregados] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [email, setEmail] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const clube = clubes.find((item) => item.id === clubeId)

  function preencherFormulario(item?: Clube) {
    setClubeId(item?.id ?? null)
    setNome(item?.nome ?? '')
    setDescricao(item?.descricao ?? '')
    setEmail('')
    setMembros([])
    setMembrosCarregados(false)
    setMensagem('')
    setErro('')
  }

  async function executar(operacao: () => Promise<void>) {
    setOcupado(true)
    setMensagem('')
    setErro('')
    try {
      await operacao()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Ocorreu um erro inesperado.')
    } finally {
      setOcupado(false)
    }
  }

  function entrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    void executar(async () => {
      const bytes = new TextEncoder().encode(`${conta.trim()}:${senha}`)
      const identificacao = 'Basic ' + btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
      const [respostaClubes, respostaConta] = await Promise.all([
        requisitar('', identificacao),
        requisitar('/conta', identificacao),
      ])
      const lista: Clube[] = await respostaClubes.json()
      const dadosConta: ContaAutenticada = await respostaConta.json()
      setClubes(lista)
      setContaAutenticada(dadosConta)
      setAutorizacao(identificacao)
      setSenha('')
    })
  }

  function sair() {
    preencherFormulario()
    setClubes([])
    setAutorizacao('')
    setContaAutenticada(null)
    setConta('')
    setSenha('')
  }

  function selecionarClube(item: Clube) {
    preencherFormulario(item)
    void executar(async () => {
      const resposta = await requisitar(`/${item.id}/membros`, autorizacao)
      const lista: Membro[] = await resposta.json()
      setMembros(lista)
      setMembrosCarregados(true)
    })
  }

  function salvarClube(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!nome.trim() || !descricao.trim()) {
      setMensagem('')
      setErro('Preencha o nome e a descrição do clube.')
      return
    }

    const dados = { nome: nome.trim(), descricao: descricao.trim() }
    void executar(async () => {
      const resposta = await alterar(clube ? `/${clube.id}` : '', autorizacao, clube ? 'PUT' : 'POST', dados)
      const atualizado: Clube = await resposta.json()
      setClubes((atuais) => clube
        ? atuais.map((item) => item.id === clube.id ? atualizado : item)
        : [...atuais, atualizado])
      setClubeId(atualizado.id)
      setNome(atualizado.nome)
      setDescricao(atualizado.descricao)
      if (!clube) setMembrosCarregados(true)
      setMensagem(clube ? 'Alterações salvas.' : 'Clube criado com sucesso.')
    })
  }

  function adicionarMembro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!clube) return
    void executar(async () => {
      const resposta = await alterar(`/${clube.id}/membros`, autorizacao, 'POST', { email: email.trim() })
      const membro: Membro = await resposta.json()
      setMembros((atuais) => [...atuais, membro])
      setEmail('')
      setMensagem('Membro adicionado.')
    })
  }

  function removerMembro(usuarioId: string) {
    if (!clube) return
    void executar(async () => {
      await alterar(`/${clube.id}/membros/${usuarioId}`, autorizacao, 'DELETE')
      setMembros((atuais) => atuais.filter((membro) => membro.usuarioId !== usuarioId))
      setMensagem('Membro removido.')
    })
  }

  return (
    <main className="perfil-page clubes-page">
      <header className="perfil-topo">
        <a className="perfil-marca" href="/">
          <span className="perfil-marca-icone" aria-hidden="true">📚</span>
          <span>Clube do Livro</span>
        </a>
        <nav className="perfil-navegacao clubes-navegacao" aria-label="Navegação principal">
          {contaAutenticada && (
            <div className="clubes-conta">
              <strong>{contaAutenticada.nome}</strong>
              <span>{contaAutenticada.email}</span>
            </div>
          )}
          <a className="perfil-voltar" href="/perfil">Meu perfil</a>
          {autorizacao && (
            <button className="perfil-voltar clubes-sair" type="button" onClick={sair} disabled={ocupado}>Sair</button>
          )}
        </nav>
      </header>

      <section className="perfil-conteudo">
        <div className="perfil-introducao">
          <h1>Clubes do livro</h1>
        </div>

        {!autorizacao ? (
          <section className="clubes-painel clubes-login">
            <h2>Entrar para gerenciar clubes</h2>
            <form className="perfil-formulario" onSubmit={entrar}>
              <div className="campo">
                <label htmlFor="conta-email">E-mail da conta</label>
                <input id="conta-email" type="email" autoComplete="username" value={conta} required
                  disabled={ocupado} onChange={(evento) => setConta(evento.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor="conta-senha">Senha</label>
                <input id="conta-senha" type="password" autoComplete="current-password" value={senha} required
                  disabled={ocupado} onChange={(evento) => setSenha(evento.target.value)} />
              </div>
              {erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
              <button className="botao-salvar" type="submit" disabled={ocupado}>
                {ocupado ? 'Entrando…' : 'Entrar'}
              </button>
              <a href="/">Criar uma conta</a>
            </form>
          </section>
        ) : (
        <div className="clubes-layout" aria-busy={ocupado}>
          <aside className="clubes-menu" aria-labelledby="clubes-lista">
            <h2 id="clubes-lista">Meus clubes</h2>
            <button type="button" className="botao-salvar" onClick={() => preencherFormulario()} disabled={ocupado}>
              Novo clube
            </button>
            {clubes.length === 0 && <p>Você ainda não criou nenhum clube.</p>}
            <ul>
              {clubes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={ocupado}
                    aria-pressed={item.id === clubeId}
                    onClick={() => selecionarClube(item)}
                  >
                    {item.nome}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="clubes-paineis">
            {ocupado && <p role="status">Aguarde…</p>}
            {mensagem && <p className="mensagem mensagem-sucesso" role="status">{mensagem}</p>}
            {erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
            <section className="clubes-painel" aria-labelledby="clube-dados">
              <h2 id="clube-dados">{clube ? 'Editar clube' : 'Criar clube'}</h2>
              <form className="perfil-formulario" onSubmit={salvarClube}>
                <div className="campo">
                  <label htmlFor="clube-nome">Nome do clube</label>
                  <input id="clube-nome" value={nome} maxLength={100} required disabled={ocupado}
                    onChange={(evento) => setNome(evento.target.value)} />
                </div>
                <div className="campo">
                  <label htmlFor="clube-descricao">Descrição</label>
                  <textarea id="clube-descricao" value={descricao} maxLength={1000} rows={4} required disabled={ocupado}
                    onChange={(evento) => setDescricao(evento.target.value)} />
                </div>
                <div className="perfil-acoes">
                  <button className="botao-salvar" type="submit" disabled={ocupado}>
                    {clube ? 'Salvar alterações' : 'Criar clube'}
                  </button>
                </div>
              </form>
            </section>

            {clube && membrosCarregados && (
              <section className="clubes-painel" aria-labelledby="clube-membros">
                <h2 id="clube-membros">Membros</h2>
                <form className="clubes-form-membro" onSubmit={adicionarMembro}>
                  <div className="campo">
                    <label htmlFor="clube-email">E-mail do membro</label>
                    <input id="clube-email" type="email" value={email} maxLength={255} required disabled={ocupado}
                      onChange={(evento) => setEmail(evento.target.value)} />
                  </div>
                  <button className="botao-salvar" type="submit" disabled={ocupado}>Adicionar membro</button>
                </form>
                {membros.length === 0 && <p>Nenhum membro adicionado.</p>}
                <ul className="clubes-membros">
                  {membros.map((membro) => (
                    <li key={membro.usuarioId}>
                      <span>{membro.nome} ({membro.email})</span>
                      <button className="botao-secundario" type="button"
                        disabled={ocupado}
                        aria-label={`Remover ${membro.email}`}
                        onClick={() => removerMembro(membro.usuarioId)}>
                        Remover
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
        )}
      </section>
    </main>
  )
}

export default Clubes
