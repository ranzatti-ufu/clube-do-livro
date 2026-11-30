import { useEffect, useMemo, useState, type FormEvent, type MouseEventHandler } from 'react'
import './Perfil.css'
import { atualizarPerfil, consultarPerfil } from './apiClubes'

type PerfilUsuario = {
  id: string
  nome: string
  email: string
  fotoPerfilUrl: string | null
}

type PerfilProps = {
  navegar: MouseEventHandler<HTMLAnchorElement>
  usuarioId: string
  autorizacao: string
  onNomeSalvo: (id: string, nome: string) => void
}

function Perfil({ navegar, usuarioId, autorizacao, onNomeSalvo }: PerfilProps) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [fotoPerfilUrl, setFotoPerfilUrl] = useState('')
  const [fotoComErro, setFotoComErro] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState(false)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)

  const iniciais = useMemo(() => {
    return nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0).toUpperCase())
      .join('') || 'CL'
  }, [nome])

  useEffect(() => {
    const controle = new AbortController()
    async function carregarPerfil() {
      try {
        const response = await consultarPerfil(usuarioId, autorizacao, controle.signal)
        const perfil: PerfilUsuario = await response.json()
        if (controle.signal.aborted) return
        setNome(perfil.nome)
        setEmail(perfil.email)
        setFotoPerfilUrl(perfil.fotoPerfilUrl ?? '')
      } catch (falha) {
        if (controle.signal.aborted) return
        setErro(true)
        setMensagem(
          falha instanceof Error
            ? falha.message
            : 'Ocorreu um erro ao carregar o perfil.',
        )
      } finally {
        if (!controle.signal.aborted) setCarregando(false)
      }
    }

    void carregarPerfil()
    return () => controle.abort()
  }, [usuarioId, autorizacao])

  async function salvarPerfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMensagem('')
    setErro(false)

    const nomeNormalizado = nome.trim()
    const fotoNormalizada = fotoPerfilUrl.trim()

    if (!nomeNormalizado) {
      setErro(true)
      setMensagem('Informe seu nome.')
      return
    }

    if (fotoNormalizada && !/^https?:\/\/.+/.test(fotoNormalizada)) {
      setErro(true)
      setMensagem('Informe uma URL válida para a foto.')
      return
    }

    setSalvando(true)

    try {
      const resposta = await atualizarPerfil(usuarioId, autorizacao, {
        nome: nomeNormalizado,
        fotoPerfilUrl: fotoNormalizada,
      })
      const perfilAtualizado: PerfilUsuario = await resposta.json()
      onNomeSalvo(perfilAtualizado.id, perfilAtualizado.nome)

      setNome(perfilAtualizado.nome)
      setEmail(perfilAtualizado.email)
      setFotoPerfilUrl(perfilAtualizado.fotoPerfilUrl ?? '')
      setFotoComErro(false)
      setMensagem('Perfil atualizado com sucesso.')
    } catch (falha) {
      setErro(true)
      setMensagem(
        falha instanceof Error
          ? falha.message
          : 'Ocorreu um erro ao atualizar o perfil.',
      )
    } finally {
      setSalvando(false)
    }
  }

  return (
    <main className="perfil-page">
      <header className="perfil-topo">
        <a className="perfil-marca" href="/" onClick={navegar}>
          <span className="perfil-marca-icone" aria-hidden="true">📚</span>
          <span>Clube do Livro</span>
        </a>

        <nav className="perfil-navegacao" aria-label="Navegação principal">
          <a className="perfil-voltar" href="/clubes" onClick={navegar}>Clubes</a>
        </nav>
      </header>

      <section className="perfil-conteudo">
        <div className="perfil-introducao">
          <p className="perfil-etapa">Minha conta</p>
          <h1>Meu perfil</h1>
          <p>Visualize e mantenha suas informações pessoais atualizadas.</p>
        </div>

        {carregando ? (
          <div className="perfil-carregando" role="status">
            Carregando perfil...
          </div>
        ) : (
          <div className="perfil-card">
            <aside className="perfil-resumo">
              <div className="perfil-avatar" aria-label={`Foto de perfil de ${nome}`}>
                {fotoPerfilUrl && !fotoComErro ? (
                  <img
                    src={fotoPerfilUrl}
                    alt={`Foto de perfil de ${nome}`}
                    onError={() => setFotoComErro(true)}
                  />
                ) : (
                  <span>{iniciais}</span>
                )}
              </div>

              <h2>{nome || 'Seu nome'}</h2>
              <p>{email}</p>
              <span className="perfil-status">Leitor</span>
            </aside>

            <div className="perfil-formulario-area">
              <div className="perfil-formulario-cabecalho">
                <div>
                  <p className="perfil-etapa">Informações pessoais</p>
                  <h2>Editar perfil</h2>
                </div>
                <span>Campos obrigatórios *</span>
              </div>

              <form className="perfil-formulario" onSubmit={salvarPerfil}>
                <div className="campo">
                  <label htmlFor="perfil-nome">Nome completo *</label>
                  <input
                    id="perfil-nome"
                    type="text"
                    value={nome}
                    onChange={(event) => setNome(event.target.value)}
                    maxLength={100}
                    disabled={salvando}
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="perfil-email">E-mail</label>
                  <input
                    id="perfil-email"
                    type="email"
                    value={email}
                    disabled
                    readOnly
                  />
                  <small>O e-mail não pode ser alterado nesta tela.</small>
                </div>

                <div className="campo">
                  <label htmlFor="perfil-foto">URL da foto de perfil</label>
                  <input
                    id="perfil-foto"
                    type="url"
                    placeholder="https://exemplo.com/minha-foto.jpg"
                    value={fotoPerfilUrl}
                    onChange={(event) => {
                      setFotoPerfilUrl(event.target.value)
                      setFotoComErro(false)
                    }}
                    maxLength={500}
                    disabled={salvando}
                  />
                  <small>Use um endereço iniciado por http:// ou https://.</small>
                </div>

                {mensagem && (
                  <div
                    className={`mensagem ${erro ? 'mensagem-erro' : 'mensagem-sucesso'}`}
                    role="status"
                    aria-live="polite"
                  >
                    {mensagem}
                  </div>
                )}

                <div className="perfil-acoes">
                  <a className="botao-secundario" href="/clubes" onClick={navegar}>Cancelar</a>
                  <button className="botao-salvar" type="submit" disabled={salvando}>
                    {salvando ? 'Salvando...' : 'Salvar alterações'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default Perfil
