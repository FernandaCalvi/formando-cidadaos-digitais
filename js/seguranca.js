const formularioSenha = document.getElementById(
    "formulario-senha"
);
 
const resultadoSenha = document.getElementById(
    "resultado-senha"
);
 
if (formularioSenha && resultadoSenha) {
 
    formularioSenha.addEventListener(
        "submit",
        function(evento) {
 
            // Impede que a página seja recarregada
            evento.preventDefault();
 
            // Campo utilizado no exercício
            const campoSenha = document.getElementById(
                "senha-exemplo"
            );
 
            const senha = campoSenha.value;
 
            // Verifica se foi preenchido
            if (!senha.trim()) {
 
                resultadoSenha.textContent =
                    "Digite uma senha fictícia para praticar.";
 
                return;
            }
 
            // Conta a quantidade de caracteres
            const tamanho = senha.length;
 
            // Avalia o comprimento do exemplo
            if (tamanho < 12) {
 
                resultadoSenha.textContent =
                    "Seu exemplo tem " + tamanho +
                    " caracteres. Experimente criar " +
                    "uma senha fictícia mais longa, " +
                    "com pelo menos 12 caracteres.";
 
            } else {
 
                resultadoSenha.textContent =
                    "Seu exemplo tem " + tamanho +
                    " caracteres. Muito bem por praticar! " +
                    "Lembre-se: o tamanho é importante, " +
                    "mas uma senha também deve ser " +
                    "difícil de adivinhar, única para " +
                    "cada conta e mantida em segredo.";
 
            }
 
            // Limpa o campo após a atividade
            campoSenha.value = "";
 
        }
    );
 
}
 
// =========================================
// QUESTIONÁRIO INTERATIVO
// Corrige o quiz, marca as questões erradas em vermelho
// e mostra o motivo do erro e a resposta certa
// =========================================
 
 
(function () {
    "use strict";
 
    const formulario = document.getElementById("quiz-seguranca");
    const resultado = document.getElementById("resultado-quiz");
 
    if (!formulario || !resultado) {
        return;
    }
 
    /* -------------------------------------------------
       GABARITO
       - correta: letra da alternativa certa
       - explicacoes: motivo do erro para cada alternativa errada
       - certa: explicação mostrada junto com a resposta correta
    -------------------------------------------------- */
    const gabarito = {
        pergunta1: {
            numero: 1,
            correta: "b",
            certa:
                "Senhas longas e diferentes para cada conta dificultam que alguém consiga acessar suas contas.",
            explicacoes: {
                a: "Compartilhar senhas com desconhecidos permite que outras pessoas acessem suas contas sem autorização.",
                c: "A data de nascimento é fácil de descobrir, e usar a mesma senha em todas as contas coloca todas elas em risco se uma for descoberta."
            }
        },
        pergunta2: {
            numero: 2,
            correta: "a",
            certa:
                "O correto é confirmar o pedido com o familiar por um contato que você já conhece, como uma ligação para o número antigo, antes de qualquer pagamento.",
            explicacoes: {
                b: "Enviar dinheiro na hora é exatamente o que o golpista quer. Sem confirmar quem está pedindo, você pode perder o valor.",
                c: "Dados bancários nunca devem ser informados a quem entrou em contato de forma inesperada, mesmo dizendo ser um familiar."
            }
        },
        pergunta3: {
            numero: 3,
            correta: "c",
            certa:
                "O mais seguro é não clicar no link e verificar a situação pelo aplicativo ou pelos canais oficiais que você já conhece.",
            explicacoes: {
                a: "Clicar no link e informar a senha entrega seus dados ao golpista, já que links suspeitos costumam levar a páginas falsas.",
                b: "Encaminhar o link para os contatos ajuda o golpe a se espalhar e coloca outras pessoas em risco."
            }
        },
        pergunta4: {
            numero: 4,
            correta: "b",
            certa: "Urgência e pedido de senha ou dados pessoais são sinais clássicos de golpe.",
            explicacoes: {
                a: "Uma mensagem sem links, que apenas orienta a conferir o aplicativo, não pede dados e é a postura mais segura.",
                c: "Um e-mail esperado, de alguém conhecido e sem pedidos estranhos, não é por si só um sinal de golpe."
            }
        },
        pergunta5: {
            numero: 5,
            correta: "c",
            certa: "Prêmios inesperados que pedem dados bancários são um golpe conhecido. O correto é não informar nada.",
            explicacoes: {
                a: "Informar os dados entrega o acesso à sua conta ao golpista.",
                b: "Isso colocaria outra pessoa em risco, e o golpe continuaria o mesmo."
            }
        }
    };
 
    const nomesPerguntas = Object.keys(gabarito);
 
    /* -------------------------------------------------
       Funções auxiliares
    -------------------------------------------------- */
    function limparMarcacoes() {
        formulario.querySelectorAll("fieldset").forEach(function (fieldset) {
            fieldset.classList.remove("quiz-errada", "quiz-correta");
 
            const feedback = fieldset.querySelector(".quiz-feedback");
            if (feedback) {
                feedback.remove();
            }
        });
 
        formulario.querySelectorAll("label").forEach(function (label) {
            label.classList.remove("opcao-errada", "opcao-correta");
        });
 
        resultado.className = "quiz-resultado";
        resultado.innerHTML = "";
    }
 
    function criarFeedback(tipo, titulo, texto, respostaCorreta) {
        const caixa = document.createElement("div");
        caixa.className = "quiz-feedback quiz-feedback-" + tipo;
 
        const forte = document.createElement("strong");
        forte.textContent = titulo;
 
        const paragrafo = document.createElement("p");
        paragrafo.textContent = texto;
 
        caixa.appendChild(forte);
        caixa.appendChild(paragrafo);
 
        // Mostra qual era a resposta certa (apenas quando a pessoa errou)
        if (respostaCorreta) {
            const certa = document.createElement("p");
            const rotulo = document.createElement("strong");
 
            rotulo.textContent = "Resposta correta: ";
            certa.appendChild(rotulo);
            certa.appendChild(document.createTextNode(respostaCorreta));
 
            caixa.appendChild(certa);
        }
 
        return caixa;
    }
 
    // Texto da alternativa (sem espaços e quebras de linha do HTML)
    function textoDaAlternativa(label) {
        return label.textContent.replace(/\s+/g, " ").trim();
    }
 
    function formatarLista(numeros) {
        if (numeros.length === 1) {
            return String(numeros[0]);
        }
 
        return (
            numeros.slice(0, -1).join(", ") +
            " e " +
            numeros[numeros.length - 1]
        );
    }
 
    /* -------------------------------------------------
       Correção
    -------------------------------------------------- */
    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        limparMarcacoes();
 
        const naoRespondidas = [];
        const erradas = [];
        let acertos = 0;
 
        nomesPerguntas.forEach(function (nome) {
            const dados = gabarito[nome];
            const marcada = formulario.querySelector(
                'input[name="' + nome + '"]:checked'
            );
 
            if (!marcada) {
                naoRespondidas.push(dados.numero);
            }
        });
 
        // Só corrige quando todas as questões foram respondidas
        if (naoRespondidas.length > 0) {
            resultado.className = "quiz-resultado quiz-resultado-aviso";
            resultado.textContent =
                "Responda todas as perguntas antes de conferir. " +
                (naoRespondidas.length === 1 ? "Faltou responder à questão " : "Faltou responder às questões ") +
                formatarLista(naoRespondidas) +
                ".";
            return;
        }
 
        nomesPerguntas.forEach(function (nome) {
            const dados = gabarito[nome];
            const marcada = formulario.querySelector(
                'input[name="' + nome + '"]:checked'
            );
            const fieldset = marcada.closest("fieldset");
            const labelMarcada = marcada.closest("label");
 
            if (marcada.value === dados.correta) {
                acertos++;
                fieldset.classList.add("quiz-correta");
                labelMarcada.classList.add("opcao-correta");
                fieldset.appendChild(
                    criarFeedback(
                        "correta",
                        "✔ Questão " + dados.numero + ": você acertou!",
                        dados.certa
                    )
                );
            } else {
                erradas.push(dados.numero);
                fieldset.classList.add("quiz-errada");
                labelMarcada.classList.add("opcao-errada");
 
                const motivo =
                    dados.explicacoes[marcada.value] ||
                    "Essa alternativa não está correta.";
 
                // Localiza e destaca a alternativa correta
                const inputCorreto = fieldset.querySelector(
                    'input[value="' + dados.correta + '"]'
                );
                const labelCorreta = inputCorreto.closest("label");
                labelCorreta.classList.add("opcao-correta");
 
                fieldset.appendChild(
                    criarFeedback(
                        "errada",
                        "✘ Questão " + dados.numero + ": resposta incorreta",
                        motivo + " " + dados.certa,
                        textoDaAlternativa(labelCorreta)
                    )
                );
            }
        });
 
        /* ---------- Resumo final ---------- */
        const total = nomesPerguntas.length;
 
        if (erradas.length === 0) {
            resultado.className = "quiz-resultado quiz-resultado-sucesso";
            resultado.textContent =
                "🎉 Parabéns! Você acertou " + acertos + " de " + total +
                " questões!";
        } else {
            const aprovado = acertos / total >= 0.7;
            resultado.className = aprovado
                ? "quiz-resultado quiz-resultado-sucesso"
                : "quiz-resultado quiz-resultado-erro";
            resultado.textContent =
                (aprovado ? "Você atingiu a nota! Revise as questões indicadas. " : "Continue praticando! ") +
                "Você acertou " + acertos + " de " + total + " questões. " +
                (erradas.length === 1
                    ? "Errou a questão "
                    : "Errou as questões ") +
                formatarLista(erradas) +
                ". Veja nas perguntas as respostas corretas e as explicações.";
        }
 
        // Salva as respostas e registra o progresso da trilha (login e certificado)
        if (typeof Auth !== "undefined") {
            if (Auth.salvarRespostas("seguranca", formulario) === false) {
                resultado.append(" Não foi possível salvar as respostas.");
            }
            resultado.appendChild(Auth.resultadoQuiz("seguranca", acertos, total));
        }

        // Leva a pessoa até o resumo para ela perceber o resultado
        resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
 
    /* Ao mudar uma resposta, remove as marcações antigas daquela questão */
    formulario.addEventListener("change", function (evento) {
        const fieldset = evento.target.closest("fieldset");
 
        if (!fieldset) {
            return;
        }
 
        fieldset.classList.remove("quiz-errada", "quiz-correta");
 
        fieldset.querySelectorAll("label").forEach(function (label) {
            label.classList.remove("opcao-errada", "opcao-correta");
        });
 
        const feedback = fieldset.querySelector(".quiz-feedback");
        if (feedback) {
            feedback.remove();
        }
    });

    /* Botão "Limpar" e respostas salvas de quem está logado */
    const botaoLimpar = document.getElementById("quiz-limpar");
    if (botaoLimpar) {
        botaoLimpar.addEventListener("click", function () {
            formulario.reset();
            limparMarcacoes();
            if (typeof Auth !== "undefined") {
                if (Auth.limparRespostas("seguranca") === false) {
                    resultado.textContent = "Os campos foram limpos, mas as respostas anteriores podem reaparecer.";
                }
            }
        });
    }

    if (typeof Auth !== "undefined") {
        Auth.restaurarQuiz("seguranca", formulario, resultado);
    }
})();