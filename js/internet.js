const formularioPesquisa = document.getElementById(
    "formulario-pesquisa"
);
 
if (formularioPesquisa) {
 
    formularioPesquisa.addEventListener(
        "submit",
        function(evento) {
 
            const campo = document.getElementById("assunto-pesquisa");
            campo.value = campo.value.trim();
            if (!campo.value) {
                evento.preventDefault();
                campo.reportValidity();
            }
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
 
    const formulario = document.getElementById("quiz-internet");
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
            correta: "a",
            certa:
                "O navegador é o programa usado para acessar sites e páginas na internet, como o Chrome, o Edge e o Firefox.",
            explicacoes: {
                b: "Escrever documentos é função de programas como editores de texto. O navegador serve para abrir páginas e sites.",
                c: "Desligar o computador é feito pelo menu Iniciar, na opção Desligar. O navegador não faz isso."
            }
        },
        pergunta2: {
            numero: 2,
            correta: "b",
            certa:
                "Para acessar um site, digite o endereço na barra do navegador e pressione Enter.",
            explicacoes: {
                a: "Desligar o computador encerra tudo e impede o acesso a qualquer site.",
                c: "Apertar teclas várias vezes não leva a nenhum site. É preciso digitar o endereço na barra e pressionar Enter."
            }
        },
        pergunta3: {
            numero: 3,
            correta: "c",
            certa:
                "A atitude mais segura é conferir o endereço e verificar se o site é confiável antes de continuar.",
            explicacoes: {
                a: "Anúncios podem levar a sites falsos ou golpes. Clicar em qualquer um deles é arriscado.",
                b: "Informar senhas em qualquer página pode entregar seus dados a golpistas. Só use senhas em sites confiáveis."
            }
        },
        pergunta4: {
            numero: 4,
            correta: "b",
            certa: "Um link, ao ser clicado, pode levar a outra página, arquivo ou parte de um site.",
            explicacoes: {
                a: "Um link não é um programa. Ele é um atalho clicável para outra página ou arquivo.",
                c: "Um link não é uma senha. Ele serve para navegar de uma página a outra."
            }
        },
        pergunta5: {
            numero: 5,
            correta: "a",
            certa: "As abas permitem manter várias páginas abertas ao mesmo tempo e alternar entre elas.",
            explicacoes: {
                b: "Apagar o histórico não é a função da aba. Ela serve para manter páginas abertas.",
                c: "O navegador e suas abas não desligam o computador."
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
            if (Auth.salvarRespostas("internet", formulario) === false) {
                resultado.append(" Não foi possível salvar as respostas.");
            }
            resultado.appendChild(Auth.resultadoQuiz("internet", acertos, total));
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
                if (Auth.limparRespostas("internet") === false) {
                    resultado.textContent = "Os campos foram limpos, mas as respostas anteriores podem reaparecer.";
                }
            }
        });
    }

    if (typeof Auth !== "undefined") {
        Auth.restaurarQuiz("internet", formulario, resultado);
    }
})();