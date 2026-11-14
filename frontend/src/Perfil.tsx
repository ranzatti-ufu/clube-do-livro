import { useMemo, useState, type FormEvent } from 'react'
import './Perfil.css'

function Perfil() {
  const [nome, setNome] = useState('Ricardo Ranzatti')
  const [email] = useState('ricardo.teste@example.com')
  const [fotoPerfilUrl, setFotoPerfilUrl] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState(false)

  const iniciais = useMemo(() => {
    return nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0).toUpperCase())
      .join('') || 'CL'
  }, [nome])

  function salvarPerfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMensagem('')
    setErro(false)

    if (!nome.trim()) {
      setErro(true)
      setMensagem('Informe seu nome.')
      return
    }

    if (fotoPerfilUrl && !/^https?:\/\/.+/.test(fotoPerfilUrl)) {
      setErro(true)
      setMensagem('Informe uma URL válida para a foto.')
      return
    }

    setMensagem('Alterações prontas para serem salvas.')
  }

  return (
    <main className="perfil-page">
      <header className="perfil-topo">
        <a className="perfil-marca" href="/">
          <span className="perfil-marca-icone" aria-hidden="true">📚</span>
          <span>Clube do Livro</span>
        </a>

        <a className="perfil-voltar" href="/">Voltar ao cadastro</a>
      </header>

      <section className="perfil-conteudo">
        <div className="perfil-introducao">
          <p className="perfil-etapa">Minha conta</p>
          <h1>Meu perfil</h1>
          <p>
            Visualize e mantenha suas informações pessoais atualizadas.
          </p>
        </div>

        <div className="perfil-card">
          <aside className="perfil-resumo">
            <div className="perfil-avatar" aria-label={`Foto de perfil de ${nome}`}>
              {fotoPerfilUrl ? (
                <img src={fotoPerfilUrl} alt={`Foto de perfil de ${nome}`} />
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
                  onChange={(event) => setFotoPerfilUrl(event.target.value)}
                  maxLength={500}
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
                <a className="botao-secundario" href="/perfil">Cancelar</a>
                <button className="botao-salvar" type="submit">
                  Salvar alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Perfil
