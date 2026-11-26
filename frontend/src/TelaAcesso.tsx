import type { ReactNode } from 'react'

function TelaAcesso({ children }: { children: ReactNode }) {
  return (
    <main className="cadastro-page">
      <section className="apresentacao">
        <div className="marca">
          <span className="marca-icone" aria-hidden="true">📚</span>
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
        <div className="formulario-card">{children}</div>
      </section>
    </main>
  )
}

export default TelaAcesso
