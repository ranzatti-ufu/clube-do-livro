import { useState, type FormEvent } from 'react'
import './Clubes.css'

type Membro = {
  email: string
}

type Clube = {
  id: string
  nome: string
  descricao: string
  membros: Membro[]
}

const clubeExemplo: Clube = {
  id: 'exemplo',
  nome: 'Leituras de Domingo',
  descricao: 'Um clube para compartilhar leituras e conversar sobre os livros do mês.',
  membros: [{ email: 'leitora@example.com' }],
}

function Clubes() {
  const [clubes, setClubes] = useState([clubeExemplo])
  const [clubeId, setClubeId] = useState<string | null>(clubeExemplo.id)
  const [nome, setNome] = useState(clubeExemplo.nome)
  const [descricao, setDescricao] = useState(clubeExemplo.descricao)
  const [email, setEmail] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const clube = clubes.find((item) => item.id === clubeId)

  function selecionarClube(item?: Clube) {
    setClubeId(item?.id ?? null)
    setNome(item?.nome ?? '')
    setDescricao(item?.descricao ?? '')
    setEmail('')
    setMensagem('')
    setErro('')
  }

  function salvarClube(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setMensagem('')
    setErro('')

    if (!nome.trim() || !descricao.trim()) {
      setErro('Preencha o nome e a descrição do clube.')
      return
    }

    const dados = { nome: nome.trim(), descricao: descricao.trim() }
    const atualizado = clube
      ? { ...clube, ...dados }
      : { ...dados, id: crypto.randomUUID(), membros: [] }

    setClubes((atuais) => clube
      ? atuais.map((item) => item.id === clube.id ? atualizado : item)
      : [...atuais, atualizado])
    selecionarClube(atualizado)
    setMensagem(clube ? 'Alterações salvas na demonstração.' : 'Clube criado na demonstração.')
  }

  function adicionarMembro(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!clube) return
    setMensagem('')
    setErro('')

    const endereco = email.trim().toLowerCase()
    if (clube.membros.some((membro) => membro.email === endereco)) {
      setErro('Esse e-mail já está na lista de membros.')
      return
    }

    setClubes((atuais) => atuais.map((item) => item.id === clube.id
      ? { ...item, membros: [...item.membros, { email: endereco }] }
      : item))
    setEmail('')
    setMensagem('Membro adicionado na demonstração.')
  }

  function removerMembro(endereco: string) {
    if (!clube) return
    setClubes((atuais) => atuais.map((item) => item.id === clube.id
      ? { ...item, membros: item.membros.filter((membro) => membro.email !== endereco) }
      : item))
    setErro('')
    setMensagem('Membro removido na demonstração.')
  }

  return (
    <main className="perfil-page clubes-page">
      <header className="perfil-topo">
        <a className="perfil-marca" href="/">
          <span className="perfil-marca-icone" aria-hidden="true">📚</span>
          <span>Clube do Livro</span>
        </a>
        <a className="perfil-voltar" href="/perfil">Meu perfil</a>
      </header>

      <section className="perfil-conteudo">
        <div className="perfil-introducao">
          <h1>Clubes do livro</h1>
          <p>Dados de demonstração. As alterações duram até recarregar a página.</p>
        </div>

        <div className="clubes-layout">
          <aside className="clubes-menu" aria-labelledby="clubes-lista">
            <h2 id="clubes-lista">Meus clubes</h2>
            <button type="button" className="botao-salvar" onClick={() => selecionarClube()}>
              Novo clube
            </button>
            <ul>
              {clubes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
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
            {mensagem && <p className="mensagem mensagem-sucesso" role="status">{mensagem}</p>}
            {erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
            <section className="clubes-painel" aria-labelledby="clube-dados">
              <h2 id="clube-dados">{clube ? 'Editar clube' : 'Criar clube'}</h2>
              <form className="perfil-formulario" onSubmit={salvarClube}>
                <div className="campo">
                  <label htmlFor="clube-nome">Nome do clube</label>
                  <input id="clube-nome" value={nome} maxLength={100} required
                    onChange={(evento) => setNome(evento.target.value)} />
                </div>
                <div className="campo">
                  <label htmlFor="clube-descricao">Descrição</label>
                  <textarea id="clube-descricao" value={descricao} maxLength={1000} rows={4} required
                    onChange={(evento) => setDescricao(evento.target.value)} />
                </div>
                <div className="perfil-acoes">
                  <button className="botao-salvar" type="submit">
                    {clube ? 'Salvar alterações' : 'Criar clube'}
                  </button>
                </div>
              </form>
            </section>

            {clube && (
              <section className="clubes-painel" aria-labelledby="clube-membros">
                <h2 id="clube-membros">Membros</h2>
                <form className="clubes-form-membro" onSubmit={adicionarMembro}>
                  <div className="campo">
                    <label htmlFor="clube-email">E-mail do membro</label>
                    <input id="clube-email" type="email" value={email} maxLength={255} required
                      onChange={(evento) => setEmail(evento.target.value)} />
                  </div>
                  <button className="botao-salvar" type="submit">Adicionar membro</button>
                </form>
                {clube.membros.length === 0 && <p>Nenhum membro adicionado.</p>}
                <ul className="clubes-membros">
                  {clube.membros.map((membro) => (
                    <li key={membro.email}>
                      <span>{membro.email}</span>
                      <button className="botao-secundario" type="button"
                        aria-label={`Remover ${membro.email}`}
                        onClick={() => removerMembro(membro.email)}>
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
