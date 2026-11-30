type Props = {
  rotulo: string
  icone?: 'lixeira' | 'desfazer' | 'editar'
  ocupado: boolean
  aoClicar: () => void
}

const icones = {
  lixeira: 'M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7',
  desfazer: 'M9 14 4 9l5-5M4 9h10a5 5 0 0 1 0 10h-3',
  editar: 'm4 15 11-11a2.8 2.8 0 0 1 4 4L8 19l-5 2 1-6Zm9-9 4 4',
}

export default function AcaoTabelaClube({ rotulo, icone = 'lixeira', ocupado, aoClicar }: Props) {
  return (
    <button className={`clubes-acao-tabela${icone === 'lixeira' ? ' clubes-acao-tabela-excluir' : ''}`}
      type="button" disabled={ocupado} aria-label={rotulo} title={rotulo} onClick={aoClicar}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={icones[icone]} />
      </svg>
    </button>
  )
}
