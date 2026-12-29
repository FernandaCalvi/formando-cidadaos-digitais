(function () {
    "use strict";
 
    const formulario = document.getElementById("quiz-informatica");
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
                "O teclado é o equipamento usado para digitar letras, números e outros símbolos.",
            explicacoes: {
                a: "O monitor é a tela: ele mostra textos e imagens, mas não serve para digitar.",
                c: "O mouse movimenta a seta e seleciona opções na tela, mas não é usado para digitar textos."
            }
        },
        pergunta2: {
            numero: 2,
            correta: "a",
            certa:
                "O mouse serve para movimentar a seta, selecionar opções e abrir programas.",
            explicacoes: {
                b: "Imprimir documentos é função da impressora (ou de um comando no programa), não do mouse.",
                c: "O volume das caixas de som é controlado pelo próprio computador ou pelas caixas, não pelo mouse."
            }
        },
        pergunta3: {
            numero: 3,
            correta: "c",
            certa:
                "O correto é salvar os arquivos e usar a opção Desligar no menu Iniciar.",
            explicacoes: {
                a: "Tirar o cabo da tomada com o computador ligado pode causar perda de arquivos e danificar o sistema.",
                b: "Fechar apenas a janela não desliga o computador: ele continua ligado, com outros programas abertos."
            }
        },
        pergunta4: {
            numero: 4,
            correta: "a",
            certa: "O clique duplo é pressionar duas vezes rapidamente o botão esquerdo, e em muitos programas isso abre arquivos ou pastas.",
            explicacoes: {
                b: "Pressionar o botão direito uma vez abre um menu de opções, e não é um clique duplo.",
                c: "A rodinha serve para rolar a página para cima e para baixo."
            }
        },
        pergunta5: {
            numero: 5,
            correta: "c",
            certa: "O Backspace apaga o caractere que está antes da posição do cursor, o que ajuda a corrigir erros de digitação.",
            explicacoes: {
                a: "Ligar o computador é feito pelo botão de ligar, e não pelo Backspace.",
                b: "As letras maiúsculas são digitadas com a ajuda da tecla Shift."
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
            if (Auth.salvarRespostas("informatica", formulario) === false) {
                resultado.append(" Não foi possível salvar as respostas.");
            }
            resultado.appendChild(Auth.resultadoQuiz("informatica", acertos, total));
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
                if (Auth.limparRespostas("informatica") === false) {
                    resultado.textContent = "Os campos foram limpos, mas as respostas anteriores podem reaparecer.";
                }
            }
        });
    }

    if (typeof Auth !== "undefined") {
        Auth.restaurarQuiz("informatica", formulario, resultado);
    }
})();