// =========================================
// QUESTIONÁRIO INTERATIVO
// Corrige o quiz, marca as questões erradas em vermelho
// e mostra o motivo do erro e a resposta certa
// =========================================
 
 
(function () {
    "use strict";
 
    const formulario = document.getElementById("quiz-governo");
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
            correta: "c",
            certa: "Os sites oficiais do governo terminam em .gov.br. Endereços com outras terminações podem ser falsos.",
            explicacoes: {
                a: "Essa terminação é .com, e não .gov.br. Sites falsos costumam usar nomes parecidos com os oficiais.",
                b: "Mesmo com \"gov\" no nome, a terminação .net não é a do governo. Golpistas usam nomes que parecem oficiais."
            }
        },
        pergunta2: {
            numero: 2,
            correta: "b",
            certa: "Órgãos oficiais não pedem Pix por mensagem para liberar benefícios. O correto é conferir pelo canal oficial.",
            explicacoes: {
                a: "Pagar na pressa é o que o golpista quer. Esse tipo de cobrança por mensagem é golpe.",
                c: "CPF e senha nunca devem ser enviados a quem entrou em contato por mensagem."
            }
        },
        pergunta3: {
            numero: 3,
            correta: "a",
            certa: "A conta gov.br usa o seu CPF e uma senha para acessar vários serviços públicos digitais.",
            explicacoes: {
                b: "A conta gov.br não serve para guardar fotos. Ela dá acesso a serviços do governo.",
                c: "A conta gov.br não faz ligações. Ela serve para entrar em serviços públicos pela internet."
            }
        },
        pergunta4: {
            numero: 4,
            correta: "c",
            certa: "Códigos de segurança são pessoais. Desligue e, se quiser, confira sua situação pelo aplicativo oficial.",
            explicacoes: {
                a: "Com esse código, o golpista consegue entrar na sua conta.",
                b: "Passar parte do código também ajuda o golpista. Nenhuma parte dele deve ser informada."
            }
        },
        pergunta5: {
            numero: 5,
            correta: "b",
            certa: "Eles economizam tempo e deslocamento, e estão disponíveis a qualquer hora.",
            explicacoes: {
                a: "Os serviços digitais exigem senha justamente para proteger seus dados.",
                c: "A senha é pessoal e não deve ser compartilhada, nem com a família."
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
            if (Auth.salvarRespostas("governo", formulario) === false) {
                resultado.append(" Não foi possível salvar as respostas.");
            }
            resultado.appendChild(Auth.resultadoQuiz("governo", acertos, total));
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
                if (Auth.limparRespostas("governo") === false) {
                    resultado.textContent = "Os campos foram limpos, mas as respostas anteriores podem reaparecer.";
                }
            }
        });
    }

    if (typeof Auth !== "undefined") {
        Auth.restaurarQuiz("governo", formulario, resultado);
    }
})();