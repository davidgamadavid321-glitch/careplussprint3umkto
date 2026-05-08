// src/features/mundo/pages/QuizMundo.jsx

const optionBaseCls =
  "w-full rounded-[22px] border-2 border-[#e1eee6] bg-[#f8fbf9] px-6 py-[22px] text-center text-[1.05rem] font-bold text-[#42574d] transition-all duration-[250ms] hover:-translate-y-[3px] hover:border-[#b9dcc8] hover:bg-[#eef8f2] max-md:px-[18px] max-md:py-[18px] max-md:text-base";

const optionSelectedCls =
  "border-[#80b99a] bg-[#dcefe5] text-[#173b2f] shadow-[0_8px_18px_rgba(67,122,92,0.14)]";

const navButtonCls =
  "rounded-full border-none px-[30px] py-[15px] text-base font-extrabold transition-all duration-[250ms] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none max-md:w-full";

function QuizMundo({
  perguntas,
  respostas,
  perguntaAtual,
  setPerguntaAtual,
  selecionarResposta,
  finalizarQuiz,
  nomesCategorias,
}) {
  const pergunta = perguntas[perguntaAtual];
  const categoriaAtual = pergunta.opcoes[0].categoria;
  const progressoQuiz = ((perguntaAtual + 1) / perguntas.length) * 100;

  const avancarPergunta = () => {
    if (perguntaAtual < perguntas.length - 1) {
      setPerguntaAtual(perguntaAtual + 1);
    }
  };

  const voltarPergunta = () => {
    if (perguntaAtual > 0) {
      setPerguntaAtual(perguntaAtual - 1);
    }
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-290px)] max-w-[900px] flex-col justify-center px-6 pb-16 pt-[42px] max-md:min-h-0 max-md:px-[18px] max-md:pb-14 max-md:pt-8">
      <div className="mb-7">
        <div className="mb-[10px] flex items-center justify-between">
          <span className="text-[0.95rem] font-extrabold text-[#5f7f6d]">
            Pergunta {perguntaAtual + 1} de {perguntas.length}
          </span>

          <strong className="text-[0.95rem] font-extrabold text-[#5f7f6d]">{Math.round(progressoQuiz)}%</strong>
        </div>

        <div className="h-[10px] w-full overflow-hidden rounded-full bg-[#e7f1eb]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#b7ddc4,#78b891)] transition-[width] duration-[350ms]"
            style={{ width: `${progressoQuiz}%` }}
          ></div>
        </div>
      </div>

      <div className="rounded-[34px] border border-[#e2eee7] bg-white p-[42px] shadow-[0_18px_44px_rgba(45,84,65,0.1)] max-md:rounded-[26px] max-md:p-7">
        <div className="mb-[34px] text-center">
          <span className="mb-[18px] inline-block rounded-full bg-[#d8eee2] px-[18px] py-2 text-[0.9rem] font-extrabold text-[#2f6b52]">
            {nomesCategorias[categoriaAtual]}
          </span>

          <h2 className="mx-auto max-w-[750px] text-[clamp(1.8rem,4vw,3rem)] leading-[1.2] text-[#173b2f] max-[480px]:text-[1.6rem]">
            {pergunta.texto}
          </h2>
        </div>

        <div className="mt-7 grid gap-4">
          {pergunta.opcoes.map((opcao, index) => (
            <button
              key={index}
              type="button"
              className={
                respostas[pergunta.id]?.texto === opcao.texto
                  ? `${optionBaseCls} ${optionSelectedCls}`
                  : optionBaseCls
              }
              onClick={() => selecionarResposta(pergunta.id, opcao)}
            >
              {opcao.texto}
            </button>
          ))}
        </div>

        <div className="mt-[34px] flex justify-between gap-4 max-md:flex-col">
          <button
            type="button"
            className={`${navButtonCls} bg-[#edf5f0] text-[#426b54] hover:-translate-y-0.5 hover:bg-[#d8eee2]`}
            onClick={voltarPergunta}
            disabled={perguntaAtual === 0}
          >
            Voltar
          </button>

          {perguntaAtual < perguntas.length - 1 ? (
            <button
              type="button"
              className={`${navButtonCls} bg-[#4f8f70] text-white shadow-[0_12px_24px_rgba(79,143,112,0.22)] hover:-translate-y-0.5 hover:bg-[#3f7d60]`}
              onClick={avancarPergunta}
              disabled={!respostas[pergunta.id]}
            >
              Próxima
            </button>
          ) : (
            <button
              type="button"
              className={`${navButtonCls} bg-[#4f8f70] text-white shadow-[0_12px_24px_rgba(79,143,112,0.22)] hover:-translate-y-0.5 hover:bg-[#3f7d60]`}
              onClick={finalizarQuiz}
              disabled={!respostas[pergunta.id]}
            >
              Ver resultado
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default QuizMundo;
