export const secoesAtividades = [
  { id: 'sugestoes', titulo: 'Sugestões' },
  { id: 'votacao', titulo: 'Livro do Mês' },
  { id: 'encontros', titulo: 'Encontros' },
  { id: 'forum', titulo: 'Fórum' },
  { id: 'historico', titulo: 'Histórico' },
] as const

export type SecaoAtividades = typeof secoesAtividades[number]['id']
export type AbaClube = 'dados' | 'membros' | 'isbn' | SecaoAtividades
