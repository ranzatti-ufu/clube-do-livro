import { useEffect, useState } from 'react'

const DURACAO_MS = 5_000

export function useMensagemTemporaria() {
  const [mensagem, setMensagem] = useState('')

  useEffect(() => {
    if (!mensagem) return

    const timer = window.setTimeout(() => setMensagem(''), DURACAO_MS)
    return () => window.clearTimeout(timer)
  }, [mensagem])

  return [mensagem, setMensagem] as const
}
