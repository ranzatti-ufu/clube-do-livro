import { useEffect, useRef, useState, type FormEvent } from 'react'
import { requisitar } from './apiClubes'
import { secoesAtividades, type SecaoAtividades } from './abasClube'
import type { AlteracaoClube, DadosEncontro, PendenciaClube } from './alteracoesClube'
import AcaoTabelaClube from './AcaoTabelaClube'

type Livro = { titulo: string; autor: string | null }
type Sugestao = Livro & { id: string; isbn: string | null; sugeridoPor: string; podeRemover: boolean }
type Opcao = Livro & { id: string; votos: number }
type Votacao = {
  id: string
  mes: string
  aberta: boolean
  meuVotoId: string | null
  vencedoraId: string | null
  opcoes: Opcao[]
}
type Encontro = DadosEncontro & { id: string }
type Mensagem = {
  id: string
  autor: string
  texto: string
  capitulo: number | null
  spoiler: boolean
  criadaEm: string
}
type Avaliacao = { autor: string; minha: boolean; nota: number; resenha: string | null }
type Leitura = Livro & { id: string; concluidaEm: string; avaliacoes: Avaliacao[] }
type Atividades = {
  sugestoes: Sugestao[]
  votacoes: Votacao[]
  encontros: Encontro[]
  mensagens: Mensagem[]
  historico: Leitura[]
  leiturasParaConcluir: (Livro & { chave: string })[]
}

const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
const dataSemHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' })
const mesAno = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })

function nomeLivro(livro: Livro) {
  return livro.autor ? `${livro.titulo} — ${livro.autor}` : livro.titulo
}

function dataParaCampo(valor: Date) {
  return new Date(valor.getTime() - valor.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

type Registrar = (operacao: AlteracaoClube, resumo: string) => boolean

type Props = {
  clubeId: string
  autorizacao: string
  organiza: boolean
  secao?: SecaoAtividades
  ocupado: boolean
  versaoSalva: number
  registrar: Registrar
  pendencias: PendenciaClube[]
  desfazer: (id: string) => void
}

export default function AtividadesClube({
  clubeId, autorizacao, organiza, secao, ocupado, versaoSalva, registrar, pendencias, desfazer,
}: Props) {
  const [dados, setDados] = useState<Atividades | null>(null)
  const [erro, setErro] = useState('')
  const [formularioEncontro, setFormularioEncontro] = useState<{ encontro: Encontro | null } | null>(null)
  const dialogoEncontro = useRef<HTMLDialogElement>(null)
  const [carga, setCarga] = useState(0)
  const [capitulo, setCapitulo] = useState('')
  const caminho = `/${clubeId}`
  const hoje = dataParaCampo(new Date()).slice(0, 10)
  const tituloSecao = secoesAtividades.find((item) => item.id === secao)?.titulo
  const edicao = formularioEncontro?.encontro

  useEffect(() => {
    const dialogo = dialogoEncontro.current
    if (formularioEncontro && dialogo && !dialogo.open) dialogo.showModal()
  }, [formularioEncontro])

  useEffect(() => {
    const controle = new AbortController()
    void requisitar(`${caminho}/atividades`, autorizacao, { signal: controle.signal })
      .then((resposta) => resposta.json())
      .then((atualizados: Atividades) => {
        if (!controle.signal.aborted) setDados(atualizados)
      })
      .catch((falha: Error) => {
        if (!controle.signal.aborted) setErro(falha.message)
      })
    return () => controle.abort()
  }, [caminho, autorizacao, carga, versaoSalva])

  function enviar(
    evento: FormEvent<HTMLFormElement>,
    preparar: (campos: FormData) => { operacao: AlteracaoClube; resumo: string },
  ) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    if (ocupado) return false
    const { operacao, resumo } = preparar(new FormData(formulario))
    const adicionado = registrar(operacao, resumo)
    if (adicionado) formulario.reset()
    return adicionado
  }

  const votacaoAberta = dados?.votacoes.find((rodada) => rodada.aberta)
  const mensagensVisiveis = dados?.mensagens.filter((item) => !capitulo || item.capitulo === Number(capitulo))

  function abrirEncontro(encontro: Encontro | null) {
    setErro('')
    setFormularioEncontro({ encontro })
  }

  function salvarEncontro(evento: FormEvent<HTMLFormElement>) {
    const adicionado = enviar(evento, (campos) => {
      const dados: DadosEncontro = {
        titulo: String(campos.get('titulo')).trim(),
        dataHora: new Date(String(campos.get('dataHora'))).toISOString(),
        local: String(campos.get('local')).trim(),
        descricao: String(campos.get('descricao')).trim(),
      }
      return edicao
        ? { operacao: { tipo: 'editarEncontro', itemId: edicao.id, dados }, resumo: `Editar encontro ${campos.get('titulo')}` }
        : { operacao: { tipo: 'novoEncontro', dados }, resumo: `Agendar encontro ${campos.get('titulo')}` }
    })
    if (adicionado) dialogoEncontro.current?.close()
    else setErro('Não foi possível incluir o encontro no rascunho.')
  }

  if (!secao) return null

  return (
    <section className="clubes-painel clubes-atividades" role="tabpanel" id={`painel-clube-${secao}`}
      aria-labelledby={`aba-clube-${secao}`} tabIndex={0} aria-busy={ocupado}>
      <header className="clubes-atividade-cabecalho">
        <h2>{tituloSecao}</h2>
        {secao === 'encontros' && dados && organiza && (
          <button className="botao-salvar" type="button" disabled={ocupado}
            onClick={() => abrirEncontro(null)}>Novo</button>
        )}
      </header>
      {erro && !formularioEncontro && (
        <div className="clubes-atividade-feedback">
          <p className="mensagem mensagem-erro" role="alert">{erro}</p>
          <button type="button" className="botao-secundario" disabled={ocupado}
            onClick={() => { setErro(''); setCarga((atual) => atual + 1) }}>Atualizar</button>
        </div>
      )}
      {!dados && !erro && <p role="status">Carregando atividades…</p>}

      {dados && secao === 'sugestoes' && (
        <>
          <h3>Sugerir livro</h3>
          <form className="perfil-formulario" onSubmit={(evento) => void enviar(
            evento, (campos) => ({
              operacao: { tipo: 'sugerirLivro', dados: {
                titulo: String(campos.get('titulo')).trim(),
                autor: String(campos.get('autor')).trim(),
                isbn: String(campos.get('isbn')).trim(),
              } },
              resumo: `Sugerir ${campos.get('titulo')}`,
            }),
          )}>
            <div className="clubes-leitura-metadados">
              <label className="campo">Título <input name="titulo" required maxLength={300} disabled={ocupado} /></label>
              <label className="campo">Autor <input name="autor" maxLength={300} disabled={ocupado} /></label>
              <label className="campo">ISBN (opcional) <input name="isbn" maxLength={40} disabled={ocupado} /></label>
            </div>
            <div className="perfil-acoes">
              <button className="botao-salvar" type="submit" disabled={ocupado}>Enviar sugestão</button>
            </div>
          </form>
          <h3>Livros sugeridos</h3>
          <TabelaSugestoes sugestoes={dados.sugestoes} pendencias={pendencias}
            ocupado={ocupado} registrar={registrar} desfazer={desfazer} />
        </>
      )}

      {dados && secao === 'votacao' && (
        <>
          {organiza && !votacaoAberta && (
            <form className="clubes-form-membro" onSubmit={(evento) => void enviar(
              evento, (campos) => ({
                operacao: { tipo: 'abrirRodada', dados: Object.fromEntries(campos) },
                resumo: `Abrir votação de ${campos.get('mes')}`,
              }),
            )}>
              <label className="campo">Mês da leitura
                <input type="month" name="mes" defaultValue={hoje.slice(0, 7)} required disabled={ocupado} />
              </label>
              <button className="botao-salvar" type="submit" disabled={ocupado}>Abrir votação</button>
              <p>As sugestões disponíveis entram na nova votação.</p>
            </form>
          )}
          {dados.votacoes.length === 0 && <p>Nenhuma votação aberta ou concluída.</p>}
          <ul className="clubes-atividade-lista">
            {dados.votacoes.map((rodada) => (
              <li key={rodada.id}>
                <h3>{mesAno.format(new Date(`${rodada.mes}-01T00:00:00Z`))}</h3>
                <p>{rodada.aberta ? 'Votação aberta' : 'Votação encerrada'}</p>
                <ul className="clubes-membros">
                  {rodada.opcoes.map((opcao) => (
                    <li key={opcao.id}>
                      <span>
                        <strong>{nomeLivro(opcao)}</strong> · {opcao.votos} {opcao.votos === 1 ? 'voto' : 'votos'}
                        {rodada.vencedoraId === opcao.id && ' · Livro escolhido'}
                        {rodada.meuVotoId === opcao.id && ' · Meu voto'}
                      </span>
                      {rodada.aberta && !rodada.meuVotoId && (
                        <button type="button" className="botao-secundario" disabled={ocupado}
                          aria-label={`Votar em ${opcao.titulo}`}
                          onClick={() => registrar(
                            { tipo: 'votar', itemId: rodada.id, dados: { sugestaoId: opcao.id } },
                            `Votar em ${opcao.titulo}`,
                          )}>Votar</button>
                      )}
                    </li>
                  ))}
                </ul>
                {!rodada.aberta && !rodada.vencedoraId && <p>Rodada encerrada sem votos.</p>}
                {organiza && rodada.aberta && (
                  <EncerrarVotacao rodada={rodada} ocupado={ocupado} registrar={registrar} />
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {dados && secao === 'encontros' && (
        <>
          <TabelaEncontros encontros={dados.encontros} pendencias={pendencias} organiza={organiza}
            ocupado={ocupado} registrar={registrar} desfazer={desfazer} editar={abrirEncontro} />
          {organiza && formularioEncontro && (
            <dialog ref={dialogoEncontro} className="clubes-dialogo clubes-dialogo-encontro"
              aria-labelledby="titulo-dialogo-encontro" onClose={() => setFormularioEncontro(null)}
              onCancel={(evento) => {
                if (ocupado) evento.preventDefault()
                else setErro('')
              }}>
              <h2 id="titulo-dialogo-encontro">{edicao ? 'Editar encontro' : 'Novo encontro'}</h2>
              <form className="perfil-formulario" onSubmit={salvarEncontro}>
                <label className="campo">Título <input name="titulo" defaultValue={edicao?.titulo}
                  required maxLength={150} disabled={ocupado} /></label>
                <div className="clubes-leitura-metadados">
                  <label className="campo">Data e hora
                    <input type="datetime-local" name="dataHora" required disabled={ocupado}
                      defaultValue={edicao ? dataParaCampo(new Date(edicao.dataHora)) : undefined} />
                  </label>
                  <label className="campo">Local ou link <input name="local" defaultValue={edicao?.local}
                    required maxLength={255} disabled={ocupado} /></label>
                </div>
                <label className="campo">Descrição <textarea name="descricao" defaultValue={edicao?.descricao ?? ''}
                  rows={3} maxLength={1000} disabled={ocupado} /></label>
                {erro && <p className="mensagem mensagem-erro" role="alert">{erro}</p>}
                <div className="perfil-acoes">
                  <button type="button" className="botao-secundario" disabled={ocupado}
                    onClick={() => {
                      setErro('')
                      dialogoEncontro.current?.close()
                    }}>Cancelar</button>
                  <button className="botao-salvar" type="submit" disabled={ocupado}>Adicionar ao rascunho</button>
                </div>
              </form>
            </dialog>
          )}
        </>
      )}

      {dados && secao === 'forum' && (
        <>
          <h3>Discussões</h3>
          <label className="campo clubes-filtro-capitulo">Filtrar por capítulo
            <input type="number" min={1} value={capitulo} onChange={(evento) => setCapitulo(evento.target.value)} />
          </label>
          {mensagensVisiveis?.length === 0 && <p>Nenhuma mensagem para exibir.</p>}
          <ul className="clubes-atividade-lista">
            {mensagensVisiveis?.map((item) => (
              <li key={item.id}>
                <strong>{item.autor}</strong> · <time dateTime={item.criadaEm}>
                  {dataHora.format(new Date(item.criadaEm))}
                </time>
                {item.capitulo !== null && <p>Capítulo {item.capitulo}</p>}
                {item.spoiler ? (
                  <details className="clubes-spoiler">
                    <summary>Mostrar spoiler</summary>
                    <p className="clubes-texto">{item.texto}</p>
                  </details>
                ) : <p className="clubes-texto">{item.texto}</p>}
              </li>
            ))}
          </ul>
          <form className="perfil-formulario clubes-atividade-form" onSubmit={(evento) => void enviar(
            evento, (campos) => ({
              operacao: { tipo: 'publicarMensagem', dados: {
                texto: campos.get('texto'),
                capitulo: campos.get('capitulo') ? Number(campos.get('capitulo')) : null,
                spoiler: campos.has('spoiler'),
              } },
              resumo: campos.has('spoiler') ? 'Publicar mensagem com spoiler'
                : `Publicar: ${String(campos.get('texto')).slice(0, 70)}`,
            }),
          )}>
            <h3>Publicar mensagem</h3>
            <label className="campo">Mensagem <textarea name="texto" rows={3}
              required maxLength={2000} disabled={ocupado} /></label>
            <label className="campo clubes-filtro-capitulo">Capítulo (opcional)
              <input type="number" min={1} max={2147483647} name="capitulo" disabled={ocupado} />
            </label>
            <label><input type="checkbox" name="spoiler" disabled={ocupado} /> Contém spoiler</label>
            <div className="perfil-acoes">
              <button className="botao-salvar" type="submit" disabled={ocupado}>Publicar</button>
            </div>
          </form>
        </>
      )}

      {dados && secao === 'historico' && (
        <>
          <h3>Leituras concluídas</h3>
          {dados.historico.length === 0 && <p>Nenhuma leitura concluída.</p>}
          <ul className="clubes-atividade-lista">
            {dados.historico.map((item) => {
              const minha = item.avaliacoes.find((avaliacao) => avaliacao.minha)
              return (
                <li key={item.id}>
                  <strong>{nomeLivro(item)}</strong>
                  <p>Concluída em {dataSemHora.format(new Date(item.concluidaEm))}</p>
                  {item.avaliacoes.map((avaliacao, indice) => (
                    <p className="clubes-texto" key={indice}>
                      <strong>{avaliacao.autor}</strong> · {avaliacao.nota}/5
                      {avaliacao.resenha && ` — ${avaliacao.resenha}`}
                    </p>
                  ))}
                  <details className="clubes-spoiler">
                    <summary>{minha ? 'Editar minha avaliação' : 'Avaliar livro'}</summary>
                    <form className="perfil-formulario clubes-atividade-form" onSubmit={(evento) => {
                      evento.preventDefault()
                      const campos = new FormData(evento.currentTarget)
                      registrar({ tipo: 'avaliarLeitura', itemId: item.id,
                        dados: { nota: Number(campos.get('nota')), resenha: campos.get('resenha') } },
                      `Avaliar ${item.titulo}`)
                    }}>
                      <label className="campo clubes-filtro-capitulo">Nota de 1 a 5
                        <input type="number" name="nota" required min={1} max={5} step={1}
                          defaultValue={minha?.nota} disabled={ocupado} />
                      </label>
                      <label className="campo">Resenha (opcional)
                        <textarea name="resenha" rows={3} maxLength={2000} defaultValue={minha?.resenha ?? ''}
                          disabled={ocupado} />
                      </label>
                      <div className="perfil-acoes">
                        <button className="botao-salvar" type="submit" disabled={ocupado}>Adicionar ao rascunho</button>
                      </div>
                    </form>
                  </details>
                </li>
              )
            })}
          </ul>
          {organiza && dados.leiturasParaConcluir.length > 0 && (
            <form className="perfil-formulario clubes-atividade-form" onSubmit={(evento) => void enviar(
              evento, (campos) => ({
                operacao: { tipo: 'registrarLeitura', dados: Object.fromEntries(campos) },
                resumo: `Concluir leitura de ${dados.leiturasParaConcluir.find((item) => item.chave === campos.get('chave'))?.titulo ?? 'livro'}`,
              }),
            )}>
              <h3>Concluir leitura</h3>
              <label className="campo">Livro
                <select name="chave" required defaultValue="" disabled={ocupado}>
                  <option value="" disabled>Selecione um livro</option>
                  {dados.leiturasParaConcluir.map((item) => (
                    <option key={item.chave} value={item.chave}>{nomeLivro(item)}</option>
                  ))}
                </select>
              </label>
              <label className="campo">Data de conclusão
                <input type="date" name="concluidaEm" required max={hoje} defaultValue={hoje} disabled={ocupado} />
              </label>
              <div className="perfil-acoes">
                <button className="botao-salvar" type="submit" disabled={ocupado}>Registrar conclusão</button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  )
}

type TabelaEncontrosProps = Pick<Props, 'pendencias' | 'organiza' | 'ocupado' | 'registrar' | 'desfazer'> & {
  encontros: Encontro[]
  editar: (encontro: Encontro) => void
}

function TabelaEncontros({ encontros, pendencias, organiza, ocupado, registrar, desfazer, editar }: TabelaEncontrosProps) {
  const linhas = [
    ...encontros.map((encontro) => {
      const edicao = pendencias.find(({ operacao }) =>
        operacao.tipo === 'editarEncontro' && operacao.itemId === encontro.id)
      const remocao = pendencias.find(({ operacao }) =>
        operacao.tipo === 'removerEncontro' && operacao.itemId === encontro.id)
      return {
        encontro: edicao?.operacao.tipo === 'editarEncontro' ? { ...encontro, ...edicao.operacao.dados } : encontro,
        edicao, remocao, novo: false,
      }
    }),
    ...pendencias.flatMap(({ id, operacao }) => operacao.tipo === 'novoEncontro' ? [{
      encontro: { id, ...operacao.dados },
      edicao: undefined,
      remocao: undefined,
      novo: true,
    }] : []),
  ]

  return (
    <table className="clubes-tabela" aria-label="Encontros do clube">
      <thead>
        <tr>
          <th scope="col">Encontro</th>
          {organiza && <th scope="col">Ações</th>}
        </tr>
      </thead>
      <tbody>
        {linhas.length === 0 && <tr><td colSpan={organiza ? 2 : 1}>Nenhum encontro cadastrado.</td></tr>}
        {linhas.map(({ encontro, edicao, remocao, novo }) => (
          <tr key={encontro.id}>
            <td>
              <strong>{encontro.titulo}</strong>
              <span>{dataHora.format(new Date(encontro.dataHora))} · {encontro.local}</span>
              {encontro.descricao && <span className="clubes-texto">{encontro.descricao}</span>}
              {novo && <small>Inclusão pendente</small>}
              {remocao ? <small>Remoção pendente</small> : edicao && <small>Edição pendente</small>}
            </td>
            {organiza && (
              <td>
                <div className="clubes-acoes-tabela">
                  {novo ? (
                    <AcaoTabelaClube rotulo={`Cancelar inclusão de ${encontro.titulo}`}
                      ocupado={ocupado} aoClicar={() => desfazer(encontro.id)} />
                  ) : remocao ? (
                    <AcaoTabelaClube rotulo={`Desfazer remoção de ${encontro.titulo}`} icone="desfazer"
                      ocupado={ocupado} aoClicar={() => desfazer(remocao.id)} />
                  ) : (
                    <>
                      <AcaoTabelaClube rotulo={`Editar ${encontro.titulo}`} icone="editar"
                        ocupado={ocupado} aoClicar={() => editar(encontro)} />
                      <AcaoTabelaClube rotulo={`Remover ${encontro.titulo}`} ocupado={ocupado}
                        aoClicar={() => registrar(
                          { tipo: 'removerEncontro', itemId: encontro.id }, `Remover encontro ${encontro.titulo}`,
                        )} />
                      {edicao && <AcaoTabelaClube rotulo={`Desfazer edição de ${encontro.titulo}`} icone="desfazer"
                        ocupado={ocupado} aoClicar={() => desfazer(edicao.id)} />}
                    </>
                  )}
                </div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type TabelaSugestoesProps = Pick<Props, 'pendencias' | 'ocupado' | 'registrar' | 'desfazer'> & {
  sugestoes: Sugestao[]
}

function TabelaSugestoes({ sugestoes, pendencias, ocupado, registrar, desfazer }: TabelaSugestoesProps) {
  const novas = pendencias.flatMap(({ id, operacao }) =>
    operacao.tipo === 'sugerirLivro' ? [{ id, ...operacao.dados }] : [])

  return (
    <table className="clubes-tabela" aria-label="Livros sugeridos">
      <thead>
        <tr>
          <th scope="col">Livro</th>
          <th scope="col">Ação</th>
        </tr>
      </thead>
      <tbody>
        {sugestoes.length === 0 && novas.length === 0 && (
          <tr><td colSpan={2}>Nenhum livro sugerido.</td></tr>
        )}
        {sugestoes.map((livro) => {
          const remocao = pendencias.find(({ operacao }) =>
            operacao.tipo === 'removerSugestao' && operacao.itemId === livro.id)
          return (
            <tr key={livro.id}>
              <td>
                <strong>{nomeLivro(livro)}</strong>
                <span>Sugerido por {livro.sugeridoPor}{livro.isbn && ` · ISBN ${livro.isbn}`}</span>
                {remocao && <small>Remoção pendente</small>}
              </td>
              <td>
                {(remocao || livro.podeRemover) && (
                  <AcaoTabelaClube ocupado={ocupado} icone={remocao ? 'desfazer' : 'lixeira'}
                    rotulo={remocao ? `Desfazer remoção de ${livro.titulo}` : `Remover sugestão de ${livro.titulo}`}
                    aoClicar={() => {
                      if (remocao) desfazer(remocao.id)
                      else registrar({ tipo: 'removerSugestao', itemId: livro.id }, `Remover sugestão de ${livro.titulo}`)
                    }} />
                )}
              </td>
            </tr>
          )
        })}
        {novas.map((livro) => (
          <tr key={livro.id}>
            <td>
              <strong>{nomeLivro(livro)}</strong>
              {livro.isbn && <span>ISBN {livro.isbn}</span>}
              <small>Inclusão pendente</small>
            </td>
            <td>
              <AcaoTabelaClube rotulo={`Cancelar sugestão de ${livro.titulo}`}
                ocupado={ocupado} aoClicar={() => desfazer(livro.id)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type EncerrarProps = {
  rodada: Votacao
  ocupado: boolean
  registrar: Registrar
}

function EncerrarVotacao({ rodada, ocupado, registrar }: EncerrarProps) {
  const maior = Math.max(0, ...rodada.opcoes.map((item) => item.votos))
  const primeiras = rodada.opcoes.filter((item) => maior > 0 && item.votos === maior)
  return (
    <form className="perfil-formulario clubes-atividade-form" onSubmit={(evento) => {
      evento.preventDefault()
      const vencedoraId = new FormData(evento.currentTarget).get('vencedoraId')
      registrar({ tipo: 'encerrarRodada', itemId: rodada.id, dados: { vencedoraId } },
        `Encerrar votação de ${rodada.mes}`)
    }}>
      {primeiras.length > 1 && (
        <label className="campo">Desempate entre os livros mais votados
          <select name="vencedoraId" required defaultValue="" disabled={ocupado}>
            <option value="" disabled>Selecione o livro</option>
            {primeiras.map((item) => <option key={item.id} value={item.id}>{nomeLivro(item)}</option>)}
          </select>
        </label>
      )}
      <div className="perfil-acoes">
        <button className="botao-secundario" type="submit" disabled={ocupado}>Encerrar votação</button>
      </div>
    </form>
  )
}
