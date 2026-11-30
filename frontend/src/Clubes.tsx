import { useRef, useState, type FormEvent, type KeyboardEvent, type MouseEventHandler } from 'react'
import './Clubes.css'
import TelaAcesso from './TelaAcesso'
import CampoSenha from './CampoSenha'
import { alterar, requisitar } from './apiClubes'
import AtividadesClube from './AtividadesClube'
import CampoEmailMembro from './CampoEmailMembro'
import AcaoTabelaClube from './AcaoTabelaClube'
import { secoesAtividades, type AbaClube } from './abasClube'
import { useMensagemTemporaria } from './useMensagemTemporaria'
import type { AlteracaoClube, PendenciaClube } from './alteracoesClube'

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
  organizadorId: string
  organizadorNome?: string
  primeiraLeitura: PrimeiraLeitura | null
}

const leituraVazia: PrimeiraLeitura = {
  isbn: '', titulo: '', autor: '', editora: '', capaId: null,
  publicacao: '', idioma: '', paginas: null, sinopse: '',
}

function urlCapa(id: number, tamanho: 'S' | 'M') {
  return `https://covers.openlibrary.org/b/id/${id}-${tamanho}.jpg?default=false`
}

type ClubesProps = {
  navegar: MouseEventHandler<HTMLAnchorElement>
  contaAutenticada: ContaAutenticada | null
  autorizacao: string
  onContaAlterada: (conta: ContaAutenticada | null, autorizacao: string) => void
}

function Clubes({ navegar, contaAutenticada, autorizacao, onContaAlterada }: ClubesProps) {
  const [conta, setConta] = useState('')
  const [senha, setSenha] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [clubes, setClubes] = useState<Clube[]>([])
  const [participacoes, setParticipacoes] = useState<Clube[]>([])
  const [clubeId, setClubeId] = useState<string | null>(null)
  const [membros, setMembros] = useState<Membro[]>([])
  const [membrosCarregados, setMembrosCarregados] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [leitura, setLeitura] = useState<PrimeiraLeitura>(leituraVazia)
  const [capas, setCapas] = useState<number[]>([])
  const [aba, setAba] = useState<AbaClube>('dados')
  const [email, setEmail] = useState('')
  const [mensagem, setMensagem] = useMensagemTemporaria()
  const [erro, setErro] = useState('')
  const [retornoDaEdicao, setRetornoDaEdicao] = useState(false)
  const [confirmacao, setConfirmacao] = useState('')
  const [pendencias, setPendencias] = useState<PendenciaClube[]>([])
  const [versaoSalva, setVersaoSalva] = useState(0)
  const ultimaTentativa = useRef<{ conteudo: string; id: string } | null>(null)
  const dialogoExclusao = useRef<HTMLDialogElement>(null)
  const clube = clubes.find((item) => item.id === clubeId) ?? participacoes.find((item) => item.id === clubeId)
  const organizaClube = !!clube && clube.organizadorId === contaAutenticada?.id
  const podeEditarClube = !clube || organizaClube
  const dadosAlterados = podeEditarClube && (
    nome !== (clube?.nome ?? '') || descricao !== (clube?.descricao ?? '')
    || JSON.stringify(leitura) !== JSON.stringify(clube?.primeiraLeitura ?? leituraVazia)
  )
  const temRascunho = dadosAlterados || pendencias.length > 0
  const secaoAtiva = secoesAtividades.find((item) => item.id === aba)?.id
  const abas: { id: AbaClube; titulo: string }[] = [
    { id: 'dados', titulo: clube ? (organizaClube ? 'Editar clube' : 'Visão geral') : 'Dados do clube' },
    ...(organizaClube ? [{ id: 'membros' as const, titulo: 'Membros' }] : []),
    ...(clube ? secoesAtividades : []),
    { id: 'isbn', titulo: 'ISBN' },
  ]

  function preencherFormulario(item?: Clube) {
    setAba('dados')
    setClubeId(item?.id ?? null)
    setNome(item?.nome ?? '')
    setDescricao(item?.descricao ?? '')
    setLeitura(item?.primeiraLeitura ?? leituraVazia)
    setCapas([])
    setEmail('')
    setMembros([])
    setMembrosCarregados(false)
    setMensagem('')
    setErro('')
    setRetornoDaEdicao(false)
    limparRascunho()
  }

  function limparRascunho() {
    setPendencias([])
    ultimaTentativa.current = null
  }

  function confirmarTroca() {
    return !temRascunho || window.confirm('Descartar as alterações ainda não salvas deste clube?')
  }

  function registrarPendencia(operacao: AlteracaoClube, resumo: string) {
    if (ocupado) return false
    const substituir = pendencias.find((pendencia) => {
      const anterior = pendencia.operacao
      return anterior.tipo === operacao.tipo && (
        ('itemId' in anterior && 'itemId' in operacao && anterior.itemId === operacao.itemId)
        || operacao.tipo === 'abrirRodada'
      )
    })
    setRetornoDaEdicao(true)
    setMensagem('')
    setErro('')
    if (!substituir && pendencias.length >= 100) {
      setErro('Salve as alterações atuais antes de adicionar outras.')
      return false
    }
    const pendencia = { id: substituir?.id ?? crypto.randomUUID(), operacao, resumo }
    setPendencias((atuais) => substituir
      ? atuais.map((item) => item.id === substituir.id ? pendencia : item)
      : [...atuais, pendencia])
    return true
  }

  function desfazerPendencia(id: string) {
    setPendencias((atuais) => atuais.filter((pendencia) => pendencia.id !== id))
    setErro('')
  }

  function navegarAbas(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const destinos: Partial<Record<string, number>> = {
      ArrowLeft: (indice + abas.length - 1) % abas.length,
      ArrowRight: (indice + 1) % abas.length,
      Home: 0,
      End: abas.length - 1,
    }
    const proxima = destinos[evento.key]
    if (proxima === undefined) return

    evento.preventDefault()
    const destino = abas[proxima].id
    setAba(destino)
    evento.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`#aba-clube-${destino}`)?.focus()
  }

  function mostrarCampoInvalido(evento: FormEvent<HTMLDivElement>, destino: AbaClube) {
    if (aba === destino || !(evento.target instanceof HTMLInputElement
        || evento.target instanceof HTMLTextAreaElement)) return

    evento.preventDefault()
    const campo = evento.target
    setAba(destino)
    requestAnimationFrame(() => {
      campo.focus()
      campo.reportValidity()
    })
  }

  async function executar(operacao: () => Promise<void>, edicaoDoClube = false) {
    setOcupado(true)
    setMensagem('')
    setErro('')
    setRetornoDaEdicao(edicaoDoClube)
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
      const [respostaClubes, respostaConta, respostaParticipacoes] = await Promise.all([
        requisitar('', identificacao),
        requisitar('/conta', identificacao),
        requisitar('/participacoes', identificacao),
      ])
      const lista: Clube[] = await respostaClubes.json()
      const dadosConta: ContaAutenticada = await respostaConta.json()
      const listaParticipacoes: Clube[] = await respostaParticipacoes.json()
      setClubes(lista)
      setParticipacoes(listaParticipacoes)
      onContaAlterada(dadosConta, identificacao)
      setSenha('')
      const clubeInicial = lista[0] ?? listaParticipacoes[0]
      preencherFormulario(clubeInicial)
      if (clubeInicial?.organizadorId === dadosConta.id) {
        await carregarMembros(clubeInicial, identificacao)
      }
    })
  }

  function sair() {
    if (!confirmarTroca()) return
    preencherFormulario()
    setClubes([])
    setParticipacoes([])
    onContaAlterada(null, '')
    setConta('')
    setSenha('')
  }

  async function carregarMembros(item: Clube, identificacao: string) {
    const resposta = await requisitar(`/${item.id}/membros`, identificacao)
    const lista: Membro[] = await resposta.json()
    setMembros(lista)
    setMembrosCarregados(true)
  }

  function selecionarClube(item: Clube) {
    if (!confirmarTroca()) return
    preencherFormulario(item)
    if (item.organizadorId !== contaAutenticada?.id) return
    void executar(() => carregarMembros(item, autorizacao))
  }

  function excluirClube(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!clube || !organizaClube || ocupado || confirmacao !== clube.nome) return
    void executar(async () => {
      await enviarLote(clube.id, { confirmarExclusao: confirmacao, operacoes: [] })
      dialogoExclusao.current?.close()
      setClubes((atuais) => atuais.filter((item) => item.id !== clube.id))
      preencherFormulario()
      setMensagem('Clube excluído.')
    })
  }

  function salvarClube(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (clube && !dadosAlterados) {
      salvarRascunho()
      return
    }
    setRetornoDaEdicao(organizaClube)
    if (!nome.trim() || !descricao.trim()) {
      setAba('dados')
      setMensagem('')
      setErro('Preencha o nome e a descrição do clube.')
      return
    }

    const titulo = leitura.titulo.trim()
    const informouLeitura = clube?.primeiraLeitura || leitura.paginas || [
      leitura.isbn, leitura.autor, leitura.editora, leitura.publicacao, leitura.idioma, leitura.sinopse,
    ].some((valor) => valor?.trim())
    if (informouLeitura && !titulo) {
      setAba('isbn')
      setMensagem('')
      setErro('Informe o título da primeira leitura.')
      return
    }

    const dados = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      primeiraLeitura: titulo ? { ...leitura, titulo } : null,
    }
    if (clube) {
      salvarRascunho(dados)
      return
    }
    void executar(async () => {
      const resposta = await alterar('', autorizacao, 'POST', dados)
      const atualizado: Clube = await resposta.json()
      setClubes((atuais) => [...atuais, atualizado])
      preencherFormulario(atualizado)
      setMembrosCarregados(true)
      setMensagem('Clube criado com sucesso.')
    })
  }

  function enviarLote(id: string, alteracoes: object) {
    const conteudo = JSON.stringify(alteracoes)
    if (ultimaTentativa.current?.conteudo !== conteudo) {
      ultimaTentativa.current = { conteudo, id: crypto.randomUUID() }
    }
    return alterar(`/${id}/alteracoes`, autorizacao, 'POST', { ...alteracoes, loteId: ultimaTentativa.current.id })
  }

  function salvarRascunho(dados?: { nome: string; descricao: string; primeiraLeitura: PrimeiraLeitura | null }) {
    if (!clube || ocupado || (!dados && pendencias.length === 0)) return
    void executar(async () => {
      await enviarLote(clube.id, { clube: dados, operacoes: pendencias.map((item) => item.operacao) })

      limparRascunho()
      setVersaoSalva((atual) => atual + 1)
      setMensagem('Alterações salvas.')
      if (dados) {
        const atualizado = { ...clube, ...dados }
        setClubes((atuais) => atuais.map((item) => item.id === clube.id ? atualizado : item))
        setNome(atualizado.nome)
        setDescricao(atualizado.descricao)
        setLeitura(atualizado.primeiraLeitura ?? leituraVazia)
      }
      try {
        const resposta = await requisitar(`/${clube.id}`, autorizacao)
        const atualizado: Clube = await resposta.json()
        if (organizaClube) {
          setClubes((atuais) => atuais.map((item) => item.id === clube.id ? atualizado : item))
          setNome(atualizado.nome)
          setDescricao(atualizado.descricao)
          setLeitura(atualizado.primeiraLeitura ?? leituraVazia)
          await carregarMembros(clube, autorizacao)
        }
      } catch {
        setErro('As alterações foram salvas. Reabra o clube para atualizar a lista.')
      }
    }, true)
  }

  function buscarLivro() {
    const isbn = leitura.isbn?.replace(/[\s-]/g, '') ?? ''
    if (!/^(?:[0-9]{9}[0-9Xx]|[0-9]{13})$/.test(isbn)) {
      setRetornoDaEdicao(false)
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
    if (!organizaClube || ocupado) return
    const candidato = email.trim().toLowerCase()
    const existente = membros.find((membro) => membro.email.toLowerCase() === candidato)
    const remocao = pendencias.find(({ operacao }) =>
      operacao.tipo === 'removerMembro' && operacao.itemId === existente?.usuarioId)
    if (remocao) {
      desfazerPendencia(remocao.id)
    } else if (existente || candidato === contaAutenticada?.email.toLowerCase() || pendencias.some(({ operacao }) =>
      operacao.tipo === 'adicionarMembro' && operacao.dados.email === candidato)) {
      setRetornoDaEdicao(true)
      setErro('Esse e-mail já está na lista de membros ou no rascunho.')
      return
    } else if (!registrarPendencia({ tipo: 'adicionarMembro', dados: { email: candidato } },
      `Adicionar ${candidato} como membro`)) {
      return
    }
    setEmail('')
  }

  function removerMembro(membro: Membro) {
    registrarPendencia({ tipo: 'removerMembro', itemId: membro.usuarioId }, `Remover ${membro.email} dos membros`)
  }

  const outrasPendencias = pendencias.filter(({ operacao }) =>
    operacao.tipo !== 'adicionarMembro' && operacao.tipo !== 'removerMembro'
    && operacao.tipo !== 'sugerirLivro' && operacao.tipo !== 'removerSugestao'
    && operacao.tipo !== 'novoEncontro' && operacao.tipo !== 'editarEncontro' && operacao.tipo !== 'removerEncontro')
  const linhasMembros = [
    ...membros.map((membro) => {
      const remocao = pendencias.find(({ operacao }) =>
        operacao.tipo === 'removerMembro' && operacao.itemId === membro.usuarioId)
      return {
        id: membro.usuarioId,
        nome: membro.nome,
        email: membro.email,
        status: remocao ? 'Remoção pendente' : null,
        desfazerRemocao: !!remocao,
        acao: remocao ? 'Desfazer remoção de' : 'Remover',
        aoClicar: () => remocao ? desfazerPendencia(remocao.id) : removerMembro(membro),
      }
    }),
    ...pendencias.flatMap(({ id, operacao }) => operacao.tipo === 'adicionarMembro' ? [{
      id,
      nome: null,
      email: operacao.dados.email,
      status: 'Inclusão pendente',
      desfazerRemocao: false,
      acao: 'Cancelar inclusão de',
      aoClicar: () => desfazerPendencia(id),
    }] : []),
  ]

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
        <div className="perfil-introducao clubes-introducao">
          <h1>Clubes do livro</h1>
          <button type="button" className="botao-salvar" disabled={ocupado}
            onClick={() => { if (confirmarTroca()) preencherFormulario() }}>
            Novo clube
          </button>
        </div>

        <div className="clubes-layout" aria-busy={ocupado}>
          <aside className="clubes-menu" aria-labelledby="clubes-lista">
            <h2 id="clubes-lista">Meus clubes</h2>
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
            <h2 className="clubes-participacoes">Clubes Participantes</h2>
            {participacoes.length === 0 && <p>Você ainda não participa de outros clubes.</p>}
            <ul>
              {participacoes.map((item) => (
                <li key={item.id}>
                  <button type="button" disabled={ocupado} aria-pressed={item.id === clubeId}
                    onClick={() => selecionarClube(item)}>
                    {item.nome}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="clubes-paineis">
            <div className="clubes-abas" role="tablist" aria-label="Seções do clube">
              {abas.map(({ id, titulo }, indice) => (
                <button key={id} type="button" id={`aba-clube-${id}`} role="tab"
                  aria-selected={aba === id} aria-controls={`painel-clube-${id}`}
                  tabIndex={aba === id ? 0 : -1} onClick={() => setAba(id)}
                  onKeyDown={(evento) => navegarAbas(evento, indice)}>
                  {titulo}
                </button>
              ))}
            </div>
            {ocupado && <p role="status">Aguarde…</p>}
            {!retornoDaEdicao && mensagem && <p className="mensagem mensagem-sucesso" role="status">{mensagem}</p>}
            {!retornoDaEdicao && erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
            {clube && !organizaClube ? (
              <>
                <section className="clubes-painel" role="tabpanel" id="painel-clube-dados"
                  aria-labelledby="aba-clube-dados" hidden={aba !== 'dados'} tabIndex={0}>
                  <h2>{clube.nome}</h2>
                  {clube.organizadorNome && <p><strong>Organizador</strong> · {clube.organizadorNome}</p>}
                  <p className="clubes-texto">{clube.descricao}</p>
                  {clube.primeiraLeitura && (
                    <p><strong>Primeira leitura:</strong> {clube.primeiraLeitura.titulo}</p>
                  )}
                </section>
                <section className="clubes-painel" role="tabpanel" id="painel-clube-isbn"
                  aria-labelledby="aba-clube-isbn" hidden={aba !== 'isbn'} tabIndex={0}>
                  <h2>Primeira leitura</h2>
                  {clube.primeiraLeitura ? (
                    <>
                      {clube.primeiraLeitura.capaId !== null && (
                        <img className="clubes-capa" src={urlCapa(clube.primeiraLeitura.capaId, 'M')}
                          alt={`Capa de ${clube.primeiraLeitura.titulo}`} referrerPolicy="no-referrer"
                          onError={(evento) => { evento.currentTarget.hidden = true }} />
                      )}
                      <h3>{clube.primeiraLeitura.titulo}</h3>
                      {clube.primeiraLeitura.autor && <p>{clube.primeiraLeitura.autor}</p>}
                      {clube.primeiraLeitura.isbn && <p>ISBN {clube.primeiraLeitura.isbn}</p>}
                      {clube.primeiraLeitura.sinopse && <p className="clubes-texto">{clube.primeiraLeitura.sinopse}</p>}
                    </>
                  ) : <p>O clube ainda não tem uma primeira leitura cadastrada.</p>}
                </section>
              </>
            ) : (
            <form id="formulario-clube" onSubmit={salvarClube} hidden={aba !== 'dados' && aba !== 'isbn'}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter' && evento.target instanceof HTMLInputElement) evento.preventDefault()
              }}>
              <div className="clubes-painel" role="tabpanel" id="painel-clube-dados"
                aria-labelledby="aba-clube-dados" hidden={aba !== 'dados'} tabIndex={0}
                onInvalidCapture={(evento) => mostrarCampoInvalido(evento, 'dados')}>
                <h2>{clube ? 'Editar clube' : 'Criar clube'}</h2>
                <div className="perfil-formulario">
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
                </div>
              </div>
              <div className="clubes-painel" role="tabpanel" id="painel-clube-isbn"
                aria-labelledby="aba-clube-isbn" hidden={aba !== 'isbn'} tabIndex={0}
                onInvalidCapture={(evento) => mostrarCampoInvalido(evento, 'isbn')}>
                  <h2>Primeira leitura (opcional)</h2>
                  <fieldset
                    className="clubes-leitura-campos"
                    aria-label="Dados da primeira leitura"
                    disabled={ocupado}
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
              </div>
            </form>
            )}

            {organizaClube && clube && (
              <section className="clubes-painel" role="tabpanel" id="painel-clube-membros"
                aria-labelledby="aba-clube-membros" hidden={aba !== 'membros'} tabIndex={0}>
                <h2>Membros</h2>
                {!membrosCarregados ? (
                  <p role="status">{ocupado ? 'Carregando membros…' : 'Não foi possível carregar os membros.'}</p>
                ) : (
                <>
                <form className="clubes-form-membro" onSubmit={adicionarMembro}>
                  <CampoEmailMembro key={clube.id} clubeId={clube.id} autorizacao={autorizacao}
                    email={email} onEmailChange={setEmail} ocupado={ocupado} />
                  <button className="botao-salvar" type="submit" disabled={ocupado}>Adicionar membro</button>
                </form>
                <table className="clubes-tabela" aria-label="Membros do clube">
                  <thead>
                    <tr>
                      <th scope="col">Membro</th>
                      <th scope="col">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {linhasMembros.length === 0 && (
                      <tr><td colSpan={2}>Nenhum membro adicionado.</td></tr>
                    )}
                    {linhasMembros.map((membro) => (
                      <tr key={membro.id}>
                        <td>
                          {membro.nome && <strong>{membro.nome}</strong>}
                          <span>{membro.email}</span>
                          {membro.status && <small>{membro.status}</small>}
                        </td>
                        <td>
                          <AcaoTabelaClube rotulo={`${membro.acao} ${membro.email}`}
                            icone={membro.desfazerRemocao ? 'desfazer' : 'lixeira'} ocupado={ocupado} aoClicar={membro.aoClicar} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </>
                )}
              </section>
            )}
            {clube && (
              <>
                {secoesAtividades.filter((item) => item.id !== secaoAtiva).map(({ id }) => (
                  <div key={id} role="tabpanel" id={`painel-clube-${id}`} aria-labelledby={`aba-clube-${id}`} hidden />
                ))}
                <AtividadesClube key={JSON.stringify([clube.id, clube.primeiraLeitura?.titulo, clube.primeiraLeitura?.autor])}
                  clubeId={clube.id} autorizacao={autorizacao} organiza={organizaClube} secao={secaoAtiva}
                  ocupado={ocupado} versaoSalva={versaoSalva} registrar={registrarPendencia}
                  pendencias={pendencias} desfazer={desfazerPendencia} />
              </>
            )}
            <dialog ref={dialogoExclusao} className="clubes-dialogo" aria-labelledby="titulo-exclusao"
              onCancel={(evento) => { if (ocupado) evento.preventDefault() }}>
              <h2 id="titulo-exclusao">Excluir clube</h2>
              <p>O clube <strong>{clube?.nome}</strong>, os vínculos com membros e as atividades serão removidos ao confirmar.</p>
              {temRascunho && <p>As alterações pendentes deste clube também serão descartadas.</p>}
              <form className="perfil-formulario" onSubmit={excluirClube}>
                <div className="campo">
                  <label htmlFor="nome-confirmacao">Digite o nome do clube para confirmar</label>
                  <input id="nome-confirmacao" autoComplete="off" value={confirmacao} maxLength={100}
                    onChange={(evento) => setConfirmacao(evento.target.value)} disabled={ocupado} />
                </div>
                {erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
                <div className="perfil-acoes">
                  <button className="botao-secundario" type="button" disabled={ocupado}
                    onClick={() => dialogoExclusao.current?.close()}>Cancelar</button>
                  <button className="botao-salvar clubes-confirmar-exclusao" type="submit"
                    disabled={ocupado || !clube || confirmacao !== clube.nome}>Confirmar exclusão</button>
                </div>
              </form>
            </dialog>
          </div>
        </div>
          <footer className="clubes-acoes-finais" aria-label="Ações do clube">
            {retornoDaEdicao && mensagem && <p className="mensagem mensagem-sucesso" role="status">{mensagem}</p>}
            {retornoDaEdicao && erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
            {clube && temRascunho && (
              <div className="clubes-rascunho">
                <p role="status"><strong>Alterações pendentes.</strong> Clique em Salvar alterações para gravar no banco.</p>
                {dadosAlterados && <p>Dados do clube ou da primeira leitura modificados.</p>}
                {outrasPendencias.length > 0 && (
                  <ul className="clubes-membros">
                    {outrasPendencias.map(({ id, resumo }) => (
                      <li key={id}>
                        <span>{resumo}</span>
                        <button className="botao-secundario" type="button" disabled={ocupado}
                          aria-label={`Desfazer: ${resumo}`} onClick={() => desfazerPendencia(id)}>Desfazer</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <div className="perfil-acoes">
              {organizaClube && <button className="botao-secundario clubes-excluir" type="button"
                disabled={ocupado}
                onClick={() => {
                  setErro('')
                  setConfirmacao('')
                  dialogoExclusao.current?.showModal()
                }}>
                Excluir clube
              </button>}
              {podeEditarClube ? (
                <button className="botao-salvar" type="submit" form="formulario-clube"
                  disabled={ocupado || (!!clube && !temRascunho)}>
                  {clube ? 'Salvar alterações' : 'Criar clube'}
                </button>
              ) : (
                <button className="botao-salvar" type="button" onClick={() => salvarRascunho()}
                  disabled={ocupado || !temRascunho}>Salvar alterações</button>
              )}
            </div>
          </footer>
      </section>
    </main>
  )
}

export default Clubes
