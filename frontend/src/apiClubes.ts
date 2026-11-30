const api = 'http://localhost:8080/api'

async function requisitarApi(caminho: string, autorizacao: string, opcoes: RequestInit = {}) {
  const headers = new Headers(opcoes.headers)
  headers.set('Authorization', autorizacao)
  headers.set('X-Requested-With', 'XMLHttpRequest')

  const resposta = await fetch(`${api}${caminho}`, {
    ...opcoes,
    headers,
    credentials: 'include',
  }).catch(() => {
    throw new Error('Não foi possível conectar à API. Confira se o backend está rodando.')
  })

  if (resposta.ok) return resposta
  if (resposta.status === 401) throw new Error('E-mail ou senha inválidos.')
  if (caminho.startsWith('/clubes/livros/')) {
    if (resposta.status === 400) throw new Error('Informe um ISBN-10 ou ISBN-13 válido.')
    if (resposta.status === 404) throw new Error('Livro não encontrado. Você pode preencher os dados manualmente.')
    if (resposta.status === 503) throw new Error('Catálogo indisponível. Você pode preencher os dados manualmente.')
  }
  const erro = await resposta.json().catch(() => null)
  if (typeof erro?.message === 'string') throw new Error(erro.message)
  if (resposta.status === 403) throw new Error('Sua conta não tem permissão para esta operação.')
  if (resposta.status === 400) throw new Error('Confira os dados informados.')
  if (resposta.status === 404) throw new Error('O registro informado não foi encontrado.')
  if (resposta.status === 409) throw new Error('A operação entra em conflito com os dados atuais.')
  throw new Error('Não foi possível concluir a operação.')
}

export function requisitar(caminho: string, autorizacao: string, opcoes: RequestInit = {}) {
  return requisitarApi('/clubes' + caminho, autorizacao, opcoes)
}

async function alterarApi(caminho: string, autorizacao: string, method: string, dados?: object) {
  const resposta = await requisitar('/csrf', autorizacao)
  const csrf: { headerName: string; token: string } = await resposta.json()
  return requisitarApi(caminho, autorizacao, {
    method,
    headers: { [csrf.headerName]: csrf.token, 'Content-Type': 'application/json' },
    body: dados === undefined ? undefined : JSON.stringify(dados),
  })
}

export function alterar(caminho: string, autorizacao: string, method: string, dados?: object) {
  return alterarApi('/clubes' + caminho, autorizacao, method, dados)
}

export function consultarPerfil(id: string, autorizacao: string, signal: AbortSignal) {
  return requisitarApi(`/usuarios/${id}/perfil`, autorizacao, { signal })
}

export function atualizarPerfil(id: string, autorizacao: string, dados: { nome: string; fotoPerfilUrl: string }) {
  return alterarApi(`/usuarios/${id}/perfil`, autorizacao, 'PUT', dados)
}
