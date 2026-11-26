import { useState, type ComponentProps } from 'react'

type CampoSenhaProps = Omit<ComponentProps<'input'>, 'type' | 'id'> & { id: string }

function CampoSenha({ id, disabled, ...inputProps }: CampoSenhaProps) {
  const [visivel, setVisivel] = useState(false)
  const acao = visivel ? 'Ocultar senha' : 'Mostrar senha'

  return (
    <div className="campo">
      <label htmlFor={id}>Senha</label>
      <div className="senha-container">
        <input {...inputProps} id={id} type={visivel ? 'text' : 'password'} disabled={disabled} />
        <button
          className="mostrar-senha"
          type="button"
          aria-label={acao}
          aria-controls={id}
          title={acao}
          disabled={disabled}
          onClick={() => setVisivel((atual) => !atual)}
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {visivel ? (
              <>
                <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M10.7 5.2c.4-.1.9-.2 1.3-.2 6 0 10 7 10 7a17 17 0 0 1-2.1 2.8M6.3 6.3C3.6 8.4 2 12 2 12s4 7 10 7c1.7 0 3.3-.6 4.7-1.7" />
              </>
            ) : (
              <>
                <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}

export default CampoSenha
