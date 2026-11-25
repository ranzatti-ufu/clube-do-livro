import { useState, type FormEvent } from 'react'
import './App.css'
import Perfil from './Perfil'
import Clubes from './Clubes'

type UsuarioResponse = {
  id: string
  nome: string
  email: string
  criadoEm: string
}

function App() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [sucesso, setSucesso] = useState(false)

  if (window.location.pathname === '/perfil') {
    return <Perfil />
  }

  if (window.location.pathname === '/clubes') {
    return <Clubes />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setEnviando(true)
    setMensagem('')
    setSucesso(false)

    try {
      const response = await fetch('http://localhost:8080/api/usuarios', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
        }),
      })

      if (response.status === 409) {
        throw new Error('Este e-mail já está cadastrado.')
      }

      if (response.status === 400) {
        throw new Error('Verifique os dados informados.')
      }

      if (!response.ok) {
        throw new Error('Não foi possível concluir o cadastro.')
      }

      const usuario: UsuarioResponse = await response.json()

      localStorage.setItem('usuarioId', usuario.id)

      setSucesso(true)
      setMensagem(`Cadastro concluído! Bem-vindo, ${usuario.nome}.`)
      setNome('')
      setEmail('')
      setSenha('')
    } catch (erro) {
      setSucesso(false)

      if (erro instanceof Error) {
        setMensagem(erro.message)
      } else {
        setMensagem('Ocorreu um erro inesperado.')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
      <main className="cadastro-page">
        <section className="apresentacao">
          <div className="marca">
          <span className="marca-icone" aria-hidden="true">
            📚
          </span>
            <span>Clube do Livro</span>
          </div>

          <div className="apresentacao-conteudo">
            <p className="destaque">Leia. Compartilhe. Descubra.</p>

            <h1>Histórias ficam melhores quando são compartilhadas.</h1>

            <p>
              Participe de clubes, descubra novas leituras e converse com
              pessoas que também são apaixonadas por livros.
            </p>
          </div>
        </section>

        <section className="formulario-area">
          <div className="formulario-card">
            <header>
              <p className="etapa">Comece agora</p>
              <h2>Crie sua conta</h2>
              <p>Informe seus dados para entrar no Clube do Livro.</p>
            </header>

            <form onSubmit={handleSubmit}>
              <div className="campo">
                <label htmlFor="nome">Nome completo</label>
                <input
                    id="nome"
                    name="nome"
                    type="text"
                    placeholder="Digite seu nome"
                    value={nome}
                    onChange={(event) => setNome(event.target.value)}
                    maxLength={100}
                    disabled={enviando}
                    required
                />
              </div>

              <div className="campo">
                <label htmlFor="email">E-mail</label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="voce@exemplo.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={enviando}
                    required
                />
              </div>

              <div className="campo">
                <label htmlFor="senha">Senha</label>

                <div className="senha-container">
                  <input
                      id="senha"
                      name="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      placeholder="Mínimo de 8 caracteres"
                      value={senha}
                      onChange={(event) => setSenha(event.target.value)}
                      minLength={8}
                      maxLength={72}
                      disabled={enviando}
                      required
                  />

                  <button
                      className="mostrar-senha"
                      type="button"
                      onClick={() => setMostrarSenha(!mostrarSenha)}
                      disabled={enviando}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>

              {mensagem && (
                  <div
                      className={`mensagem ${sucesso ? 'mensagem-sucesso' : 'mensagem-erro'}`}
                      role="status"
                      aria-live="polite"
                  >
                    {mensagem}
                  </div>
              )}

              <button
                  className="botao-cadastrar"
                  type="submit"
                  disabled={enviando}
              >
                {enviando ? 'Cadastrando...' : 'Criar minha conta'}
              </button>
            </form>

            <p className="aviso">
              Ao criar sua conta, você concorda em participar respeitosamente
              da comunidade.
            </p>
          </div>
        </section>
      </main>
  )
}

export default App
