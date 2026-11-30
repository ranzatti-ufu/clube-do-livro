import { useEffect, useState, type FormEvent, type MouseEvent } from 'react'
import './App.css'
import Perfil from './Perfil'
import Clubes, { type ContaAutenticada } from './Clubes'
import TelaAcesso from './TelaAcesso'
import CampoSenha from './CampoSenha'

type UsuarioResponse = {
  id: string
  nome: string
  email: string
  criadoEm: string
}

function App() {
  const [caminho, setCaminho] = useState(() => window.location.pathname)
  const [contaAutenticada, setContaAutenticada] = useState<ContaAutenticada | null>(null)
  const [autorizacao, setAutorizacao] = useState('')

  function atualizarConta(conta: ContaAutenticada | null, credencial: string) {
    setContaAutenticada(conta)
    setAutorizacao(credencial)
  }

  function atualizarNomeDaConta(id: string, nome: string) {
    setContaAutenticada((conta) => conta?.id === id ? { ...conta, nome } : conta)
  }

  useEffect(() => {
    function sincronizarCaminho() {
      setCaminho(window.location.pathname)
    }

    window.addEventListener('popstate', sincronizarCaminho)
    return () => window.removeEventListener('popstate', sincronizarCaminho)
  }, [])

  function navegar(evento: MouseEvent<HTMLAnchorElement>) {
    if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return

    evento.preventDefault()
    const destino = evento.currentTarget.pathname
    if (destino === caminho) return

    if (caminho === '/perfil') {
      if (window.history.state?.veioDosClubes) {
        window.history.back()
        return
      }
      window.history.replaceState(null, '', destino)
    } else {
      window.history.pushState({ veioDosClubes: destino === '/perfil' }, '', destino)
    }
    setCaminho(destino)
    window.scrollTo(0, 0)
  }

  const mostrandoPerfil = caminho === '/perfil' && contaAutenticada !== null
  if (caminho === '/cadastro') return <Cadastro />

  return (
    <>
      <div hidden={mostrandoPerfil}>
        <Clubes navegar={navegar} contaAutenticada={contaAutenticada}
          autorizacao={autorizacao} onContaAlterada={atualizarConta} />
      </div>
      {mostrandoPerfil && contaAutenticada && (
        <Perfil navegar={navegar} usuarioId={contaAutenticada.id}
          autorizacao={autorizacao} onNomeSalvo={atualizarNomeDaConta} />
      )}
    </>
  )
}

function Cadastro() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [sucesso, setSucesso] = useState(false)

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
      <TelaAcesso>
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

              <CampoSenha
                id="senha"
                name="senha"
                autoComplete="new-password"
                placeholder="Mínimo de 8 caracteres"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                minLength={8}
                maxLength={72}
                disabled={enviando}
                required
              />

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

            <a className="link-entrar" href="/">
              {sucesso ? 'Entrar com a nova conta' : 'Já tem uma conta? Entrar'}
            </a>

            <p className="aviso">
              Ao criar sua conta, você concorda em participar respeitosamente
              da comunidade.
            </p>
      </TelaAcesso>
  )
}

export default App
