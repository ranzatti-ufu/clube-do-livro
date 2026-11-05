import { useState, type FormEvent } from 'react'
import './App.css'

function App() {
  const [mostrarSenha, setMostrarSenha] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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
                    maxLength={100}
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
                      minLength={8}
                      maxLength={72}
                      required
                  />

                  <button
                      className="mostrar-senha"
                      type="button"
                      onClick={() => setMostrarSenha(!mostrarSenha)}
                      aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {mostrarSenha ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
              </div>

              <button className="botao-cadastrar" type="submit">
                Criar minha conta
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