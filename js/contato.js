
// =========================================
// CONTATO.JS
// Formando Cidadãos Digitais
// =========================================

// =========================================
// CONFIGURAÇÃO DO CONTATO
// =========================================

// Ative o envio apenas com um endereço público autorizado.
const emailProjeto = "";

// =========================================
// FORMULÁRIO DE CONTATO
// =========================================

const formularioContato = document.getElementById(
    "formulario-contato"
);

const resultadoContato = document.getElementById(
    "resultado-contato"
);

if (!emailProjeto) {
    for (const campo of formularioContato.elements) campo.disabled = true;
}

formularioContato.addEventListener(
    "submit",
    function(evento) {

        // Impede o envio padrão do formulário
        evento.preventDefault();

        // Obtém os valores preenchidos
        const nome = document.getElementById(
            "nome"
        ).value.trim();

        const email = document.getElementById(
            "email"
        ).value.trim();

        const assunto = document.getElementById(
            "assunto"
        ).value;

        const mensagem = document.getElementById(
            "mensagem"
        ).value.trim();

        // =====================================
        // VALIDAÇÃO DOS CAMPOS
        // =====================================

        if (
            !nome ||
            !email ||
            !assunto ||
            !mensagem
        ) {
            resultadoContato.textContent =
                "Por favor, preencha todos " +
                "os campos obrigatórios.";

            return;
        }

        if (!formularioContato.checkValidity()) {
            formularioContato.reportValidity();
            return;
        }

        // =====================================
        // VERIFICAÇÃO DO E-MAIL DO PROJETO
        // =====================================

        if (!emailProjeto.trim()) {
            resultadoContato.textContent =
                "Sua mensagem está preenchida, " +
                "mas o endereço de contato " +
                "do projeto ainda não foi configurado. " +
                "Por enquanto, o formulário " +
                "não realiza envios.";

            return;
        }

        // =====================================
        // PREPARAÇÃO DA MENSAGEM
        // =====================================

        const assuntoEmail =
            "[Formando Cidadãos Digitais] " +
            assunto;

        const corpoEmail =
            "Nome: " + nome + "\n" +
            "E-mail: " + email + "\n\n" +
            "Assunto: " + assunto + "\n\n" +
            "Mensagem:\n" + mensagem;

        // =====================================
        // CRIAÇÃO DO LINK DE E-MAIL
        // =====================================

        const linkEmail =
            "mailto:" + emailProjeto +
            "?subject=" +
            encodeURIComponent(assuntoEmail) +
            "&body=" +
            encodeURIComponent(corpoEmail);

        // =====================================
        // ORIENTAÇÃO AO USUÁRIO
        // =====================================

        resultadoContato.textContent =
            "Vamos tentar abrir seu aplicativo " +
            "de e-mail com a mensagem preparada. " +
            "Confira os dados e confirme o envio " +
            "no aplicativo. A mensagem ainda " +
            "não foi enviada por este site.";

        // Abre o aplicativo de e-mail
        window.location.href = linkEmail;
    }
);
