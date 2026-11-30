export type DadosEncontro = { titulo: string; dataHora: string; local: string; descricao: string | null }

export type AlteracaoClube =
  | { tipo: 'adicionarMembro'; dados: { email: string } }
  | { tipo: 'removerMembro' | 'removerEncontro' | 'removerSugestao'; itemId: string }
  | { tipo: 'sugerirLivro'; dados: { titulo: string; autor: string; isbn: string } }
  | { tipo: 'novoEncontro'; dados: DadosEncontro }
  | { tipo: 'editarEncontro'; itemId: string; dados: DadosEncontro }
  | { tipo: 'abrirRodada' | 'publicarMensagem' | 'registrarLeitura'; dados: object }
  | { tipo: 'votar' | 'encerrarRodada' | 'avaliarLeitura'; itemId: string; dados: object }

export type PendenciaClube = {
  id: string
  operacao: AlteracaoClube
  resumo: string
}
