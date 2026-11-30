import { useEffect, useState, type KeyboardEvent } from 'react'
import { requisitar } from './apiClubes'

type Props = {
  clubeId: string
  autorizacao: string
  email: string
  onEmailChange: (email: string) => void
  ocupado: boolean
}

export default function CampoEmailMembro({ clubeId, autorizacao, email, onEmailChange, ocupado }: Props) {
  const [aberto, setAberto] = useState(false)
  const [ativo, setAtivo] = useState(-1)
  const [resultado, setResultado] = useState<{ termo: string; emails: string[] } | null>(null)
  const termo = email.trim()
  const sugestoes = aberto && !ocupado && resultado?.termo === termo ? resultado.emails : []

  useEffect(() => {
    if (!aberto || ocupado || termo.length < 3) return
    const controle = new AbortController()
    const timer = window.setTimeout(() => {
      const consulta = new URLSearchParams({ email: termo })
      void requisitar(`/${clubeId}/membros/sugestoes?${consulta}`, autorizacao, { signal: controle.signal })
        .then((resposta) => resposta.json())
        .then((emails: string[]) => {
          if (!controle.signal.aborted) setResultado({ termo, emails })
        })
        .catch(() => {
          if (!controle.signal.aborted) setResultado(null)
        })
    }, 250)
    return () => {
      window.clearTimeout(timer)
      controle.abort()
    }
  }, [aberto, ocupado, termo, clubeId, autorizacao])

  function fechar() {
    setAberto(false)
    setAtivo(-1)
    setResultado(null)
  }

  function escolher(sugestao: string) {
    onEmailChange(sugestao)
    fechar()
  }

  function controlarTeclado(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'Escape' && aberto) {
      evento.preventDefault()
      fechar()
    } else if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      if (!aberto) setAberto(true)
      if (sugestoes.length === 0) return
      evento.preventDefault()
      const delta = evento.key === 'ArrowDown' ? 1 : -1
      setAtivo((atual) => atual < 0
        ? (delta > 0 ? 0 : sugestoes.length - 1)
        : (atual + delta + sugestoes.length) % sugestoes.length)
    } else if (evento.key === 'Enter' && sugestoes[ativo]) {
      evento.preventDefault()
      escolher(sugestoes[ativo])
    }
  }

  return (
    <div className="campo clubes-email-membro">
      <label htmlFor="clube-email">E-mail do membro</label>
      <input id="clube-email" type="email" value={email} maxLength={255} required disabled={ocupado}
        role="combobox" aria-autocomplete="list" aria-expanded={sugestoes.length > 0}
        aria-controls={sugestoes.length > 0 ? 'clube-emails-sugeridos' : undefined}
        aria-activedescendant={sugestoes[ativo] ? `clube-email-sugestao-${ativo}` : undefined}
        autoComplete="off" onFocus={() => setAberto(true)} onBlur={fechar}
        onChange={(evento) => {
          onEmailChange(evento.target.value)
          setResultado(null)
          setAtivo(-1)
          setAberto(true)
        }}
        onKeyDown={controlarTeclado} />
      {sugestoes.length > 0 && (
        <ul className="clubes-emails-sugeridos" id="clube-emails-sugeridos" role="listbox"
          aria-label="E-mails sugeridos">
          {sugestoes.map((sugestao, indice) => (
            <li key={sugestao} id={`clube-email-sugestao-${indice}`} role="option"
              aria-selected={ativo === indice} onMouseDown={(evento) => evento.preventDefault()}
              onClick={() => escolher(sugestao)}>
              {sugestao}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
