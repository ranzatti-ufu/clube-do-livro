import { useRef, useState, type FormEvent, type MouseEventHandler } from 'react'
import './Clubes.css'
import TelaAcesso from './TelaAcesso'
import CampoSenha from './CampoSenha'

type Membro = {
  usuarioId: string
  nome: string
  email: string
}

export type ContaAutenticada = {
  id: string
  nome: string
  email: string
}

type PrimeiraLeitura = {
  isbn: string | null
  titulo: string
  autor: string | null
  editora: string | null
  capaId: number | null
  publicacao: string | null
  idioma: string | null
  paginas: number | null
  sinopse: string | null
}

type ResultadoBuscaLivro = PrimeiraLeitura & {
  capasDisponiveis: number[]
}

type Clube = {
  id: string
  nome: string
  descricao: string
  primeiraLeitura: PrimeiraLeitura | null
}

const leituraVazia: PrimeiraLeitura = {
  isbn: '', titulo: '', autor: '', editora: '', capaId: null,
  publicacao: '', idioma: '', paginas: null, sinopse: '',
}
const api = 'http://localhost:8080/api/clubes'

function urlCapa(id: number, tamanho: 'S' | 'M') {
  return `https://covers.openlibrary.org/b/id/${id}-${tamanho}.jpg?default=false`
}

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
  if (resposta.status === 400 && caminho.startsWith('/livros/')) {
    throw new Error('Informe um ISBN-10 ou ISBN-13 válido.')
  }
  if (resposta.status === 400) throw new Error('Confira os dados informados. Se preencheu o ISBN, verifique se ele é válido.')
  if (resposta.status === 404) {
    if (caminho.startsWith('/livros/')) throw new Error('Livro não encontrado. Você pode preencher os dados manualmente.')
    const erro = await resposta.json().catch(() => null)
    throw new Error(erro?.message || 'O clube ou o usuário informado não foi encontrado.')
  }
  if (resposta.status === 503 && caminho.startsWith('/livros/')) {
    throw new Error('Catálogo indisponível. Você pode preencher os dados manualmente.')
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

type ClubesProps = {
  navegar: MouseEventHandler<HTMLAnchorElement>
  contaAutenticada: ContaAutenticada | null
  onContaAlterada: (conta: ContaAutenticada | null) => void
}

function Clubes({ navegar, contaAutenticada, onContaAlterada }: ClubesProps) {
  const [autorizacao, setAutorizacao] = useState('')
  const [conta, setConta] = useState('')
  const [senha, setSenha] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [clubes, setClubes] = useState<Clube[]>([])
  const [clubeId, setClubeId] = useState<string | null>(null)
  const [membros, setMembros] = useState<Membro[]>([])
  const [membrosCarregados, setMembrosCarregados] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [leitura, setLeitura] = useState<PrimeiraLeitura>(leituraVazia)
  const [capas, setCapas] = useState<number[]>([])
  const secaoLeitura = useRef<HTMLDetailsElement>(null)
  const [email, setEmail] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const clube = clubes.find((item) => item.id === clubeId)

  function preencherFormulario(item?: Clube) {
    setClubeId(item?.id ?? null)
    setNome(item?.nome ?? '')
    setDescricao(item?.descricao ?? '')
    setLeitura(item?.primeiraLeitura ?? leituraVazia)
    setCapas([])
    if (secaoLeitura.current) secaoLeitura.current.open = false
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
      onContaAlterada(dadosConta)
      setAutorizacao(identificacao)
      setSenha('')
    })
  }

  function sair() {
    preencherFormulario()
    setClubes([])
    setAutorizacao('')
    onContaAlterada(null)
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

    const titulo = leitura.titulo.trim()
    const informouLeitura = clube?.primeiraLeitura || leitura.paginas || [
      leitura.isbn, leitura.autor, leitura.editora, leitura.publicacao, leitura.idioma, leitura.sinopse,
    ].some((valor) => valor?.trim())
    if (informouLeitura && !titulo) {
      if (secaoLeitura.current) secaoLeitura.current.open = true
      setMensagem('')
      setErro('Informe o título da primeira leitura.')
      return
    }

    const dados = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      primeiraLeitura: titulo ? { ...leitura, titulo } : null,
    }
    void executar(async () => {
      const resposta = await alterar(clube ? `/${clube.id}` : '', autorizacao, clube ? 'PUT' : 'POST', dados)
      const atualizado: Clube = await resposta.json()
      setClubes((atuais) => clube
        ? atuais.map((item) => item.id === clube.id ? atualizado : item)
        : [...atuais, atualizado])
      setClubeId(atualizado.id)
      setNome(atualizado.nome)
      setDescricao(atualizado.descricao)
      setLeitura(atualizado.primeiraLeitura ?? leituraVazia)
      if (!clube) setMembrosCarregados(true)
      setMensagem(clube ? 'Alterações salvas.' : 'Clube criado com sucesso.')
    })
  }

  function buscarLivro() {
    const isbn = leitura.isbn?.replace(/[\s-]/g, '') ?? ''
    if (!/^(?:[0-9]{9}[0-9Xx]|[0-9]{13})$/.test(isbn)) {
      setMensagem('')
      setErro('Informe um ISBN-10 ou ISBN-13 válido.')
      return
    }

    void executar(async () => {
      const resposta = await requisitar(`/livros/isbn/${encodeURIComponent(isbn)}`, autorizacao)
      const { capasDisponiveis = [], ...livro }: ResultadoBuscaLivro = await resposta.json()
      setCapas(capasDisponiveis)
      setLeitura({
        ...livro,
        capaId: leitura.capaId !== null && capasDisponiveis.includes(leitura.capaId)
          ? leitura.capaId : livro.capaId,
      })
      setMensagem('Livro encontrado. Confira os dados antes de salvar o clube.')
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

  if (!autorizacao) {
    return (
      <TelaAcesso>
        <header>
          <h2>Entre na sua conta</h2>
        </header>

        <form onSubmit={entrar}>
          <div className="campo">
            <label htmlFor="conta-email">E-mail</label>
            <input id="conta-email" name="email" type="email" autoComplete="username" value={conta}
              placeholder="voce@exemplo.com" required disabled={ocupado}
              onChange={(evento) => setConta(evento.target.value)} />
          </div>
          <CampoSenha id="conta-senha" name="senha" autoComplete="current-password" value={senha}
            required disabled={ocupado} onChange={(evento) => setSenha(evento.target.value)} />
          {erro && <div className="mensagem mensagem-erro" role="alert">{erro}</div>}
          <button className="botao-cadastrar" type="submit" disabled={ocupado}>
            {ocupado ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <a className="link-entrar" href="/cadastro">Criar uma conta</a>
      </TelaAcesso>
    )
  }

  return (
    <main className="perfil-page clubes-page">
      <header className="perfil-topo">
        <a className="perfil-marca" href="/" onClick={navegar}>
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
          <a className="perfil-voltar" href="/perfil" onClick={navegar}>Meu perfil</a>
          <button className="perfil-voltar clubes-sair" type="button" onClick={sair} disabled={ocupado}>Sair</button>
        </nav>
      </header>

      <section className="perfil-conteudo">
        <div className="perfil-introducao">
          <h1>Clubes do livro</h1>
        </div>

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
                <details className="clubes-leitura" ref={secaoLeitura}>
                  <summary>Primeira leitura <span>(opcional)</span></summary>
                  <fieldset
                    className="clubes-leitura-campos"
                    aria-label="Dados da primeira leitura"
                    disabled={ocupado}
                    onInvalidCapture={() => {
                      if (secaoLeitura.current) secaoLeitura.current.open = true
                    }}
                  >
                  <div className="clubes-form-membro">
                    <div className="campo">
                      <label htmlFor="leitura-isbn">ISBN</label>
                      <input id="leitura-isbn" value={leitura.isbn ?? ''} maxLength={40}
                        placeholder="ISBN-10 ou ISBN-13"
                        onChange={(evento) => {
                          setLeitura({ ...leitura, isbn: evento.target.value, capaId: null })
                          setCapas([])
                        }} />
                    </div>
                    <button className="botao-secundario" type="button" disabled={ocupado} onClick={buscarLivro}>
                      Buscar livro
                    </button>
                  </div>
                  {leitura.capaId !== null && (
                    <div className="clubes-capas">
                      <img className="clubes-capa" key={leitura.capaId}
                        src={urlCapa(leitura.capaId, 'M')}
                        alt={`Capa escolhida de ${leitura.titulo}`}
                        referrerPolicy="no-referrer"
                        onError={(evento) => { evento.currentTarget.hidden = true }} />
                      {capas.length > 1 && (
                        <div>
                          <p className="clubes-capas-titulo" id="opcoes-capa">Escolha uma capa</p>
                          <div className="clubes-capas-opcoes" role="group" aria-labelledby="opcoes-capa">
                            {capas.map((id, indice) => (
                              <button type="button" key={id} aria-label={`Capa ${indice + 1}`}
                                aria-pressed={leitura.capaId === id}
                                onClick={() => setLeitura({ ...leitura, capaId: id })}>
                                <img src={urlCapa(id, 'S')} alt="" loading="lazy" referrerPolicy="no-referrer"
                                  onError={(evento) => { evento.currentTarget.hidden = true }} />
                                <span>Capa {indice + 1}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="campo">
                    <label htmlFor="leitura-titulo">Título do livro</label>
                    <input id="leitura-titulo" value={leitura.titulo} maxLength={300}
                      onChange={(evento) => setLeitura({ ...leitura, titulo: evento.target.value })} />
                  </div>
                  <div className="campo">
                    <label htmlFor="leitura-autor">Autor</label>
                    <input id="leitura-autor" value={leitura.autor ?? ''} maxLength={300}
                      onChange={(evento) => setLeitura({ ...leitura, autor: evento.target.value })} />
                  </div>
                  <div className="campo">
                    <label htmlFor="leitura-editora">Editora</label>
                    <input id="leitura-editora" value={leitura.editora ?? ''} maxLength={200}
                      onChange={(evento) => setLeitura({ ...leitura, editora: evento.target.value })} />
                  </div>
                  <div className="clubes-leitura-metadados">
                    <div className="campo">
                      <label htmlFor="leitura-publicacao">Publicação</label>
                      <input id="leitura-publicacao" value={leitura.publicacao ?? ''} maxLength={80}
                        onChange={(evento) => setLeitura({ ...leitura, publicacao: evento.target.value })} />
                    </div>
                    <div className="campo">
                      <label htmlFor="leitura-idioma">Idioma</label>
                      <input id="leitura-idioma" value={leitura.idioma ?? ''} maxLength={80}
                        onChange={(evento) => setLeitura({ ...leitura, idioma: evento.target.value })} />
                    </div>
                    <div className="campo">
                      <label htmlFor="leitura-paginas">Páginas</label>
                      <input id="leitura-paginas" type="number" min={1} max={2147483647}
                        value={leitura.paginas ?? ''}
                        onChange={(evento) => setLeitura({
                          ...leitura,
                          paginas: Number.isFinite(evento.target.valueAsNumber) ? evento.target.valueAsNumber : null,
                        })} />
                    </div>
                  </div>
                  <div className="campo">
                    <label htmlFor="leitura-sinopse">Sinopse do livro</label>
                    <textarea id="leitura-sinopse" value={leitura.sinopse ?? ''} maxLength={4000} rows={4}
                      onChange={(evento) => setLeitura({ ...leitura, sinopse: evento.target.value })} />
                  </div>
                  </fieldset>
                </details>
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
      </section>
    </main>
  )
}

export default Clubes
