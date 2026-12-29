
document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       MENU DE TRILHAS DE APRENDIZAGEM
    ========================================= */

    const botaoTrilhas = document.querySelector(".dropdown-botao");
    const submenu = document.querySelector(".dropdown-conteudo");

    function fecharTrilhas() {
        if (!botaoTrilhas || !submenu) return;

        submenu.classList.remove("aberto");
        botaoTrilhas.setAttribute("aria-expanded", "false");
    }

    if (botaoTrilhas && submenu) {

        botaoTrilhas.addEventListener("click", function () {
            const aberto = submenu.classList.toggle("aberto");

            botaoTrilhas.setAttribute(
                "aria-expanded",
                String(aberto)
            );
        });

        document.addEventListener("click", function (evento) {
            if (!evento.target.closest(".dropdown")) {
                fecharTrilhas();
            }
        });
    }

    /* =========================================
       MENU RESPONSIVO
    ========================================= */

    const botaoMenu = document.querySelector(".botao-menu");
    const menuPrincipal = document.getElementById("menu-principal");

    function fecharMenu() {
        if (!botaoMenu || !menuPrincipal) return;

        menuPrincipal.classList.remove("aberto");
        botaoMenu.setAttribute("aria-expanded", "false");
        botaoMenu.setAttribute("aria-label", "Abrir menu");
        botaoMenu.textContent = "☰";

        fecharTrilhas();
    }

    if (botaoMenu && menuPrincipal) {

        botaoMenu.addEventListener("click", function () {
            const aberto = menuPrincipal.classList.toggle("aberto");

            botaoMenu.setAttribute(
                "aria-expanded",
                String(aberto)
            );

            botaoMenu.setAttribute(
                "aria-label",
                aberto ? "Fechar menu" : "Abrir menu"
            );

            botaoMenu.textContent = aberto ? "✕" : "☰";

            if (!aberto) {
                fecharTrilhas();
            }
        });

        menuPrincipal.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", fecharMenu);
        });
    }

    /* =========================================
       FECHAR MENUS COM ESC
    ========================================= */

    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
            fecharTrilhas();
            fecharMenu();
        }
    });

    /* =========================================
       AUMENTAR E DIMINUIR A FONTE
    ========================================= */

    const aumentar = document.getElementById("aumentar-fonte");
    const diminuir = document.getElementById("diminuir-fonte");

    function preferencia(chave, valor) {
        try {
            if (valor === undefined) return localStorage.getItem(chave);
            localStorage.setItem(chave, valor);
        } catch {
            if (document.getElementById("aviso-preferencias")) return;
            const aviso = document.createElement("p");
            aviso.id = "aviso-preferencias";
            aviso.setAttribute("role", "status");
            aviso.textContent = "As preferências de fonte e tema podem valer apenas nesta página.";
            document.querySelector("main").prepend(aviso);
        }
    }

    const tamanhoSalvo = Number(preferencia("tamanhoFonte"));

    let tamanhoFonte =
        Number.isFinite(tamanhoSalvo) &&
        tamanhoSalvo >= 16 &&
        tamanhoSalvo <= 24
            ? tamanhoSalvo
            : 18;

    function atualizarFonte() {

        const escala = tamanhoFonte / 18;

        document.documentElement.style.setProperty(
            "--escala-fonte",
            String(escala)
        );

        preferencia(
            "tamanhoFonte",
            String(tamanhoFonte)
        );
    }

    if (aumentar) {
        aumentar.addEventListener("click", function () {
            tamanhoFonte = Math.min(tamanhoFonte + 2, 24);
            atualizarFonte();
        });
    }

    if (diminuir) {
        diminuir.addEventListener("click", function () {
            tamanhoFonte = Math.max(tamanhoFonte - 2, 16);
            atualizarFonte();
        });
    }

    atualizarFonte();

    /* =========================================
       MODO CLARO E ESCURO
    ========================================= */

    const botaoTema = document.getElementById("alternar-tema");

    if (preferencia("tema") === "escuro") {
        document.body.classList.add("tema-escuro");
    }

    function atualizarTema() {

        const escuro = document.body.classList.contains("tema-escuro");

        if (botaoTema) {
            botaoTema.textContent = escuro ? "☀" : "☾";

            botaoTema.setAttribute(
                "aria-label",
                escuro ? "Ativar modo claro" : "Ativar modo escuro"
            );

            botaoTema.setAttribute(
                "aria-pressed",
                String(escuro)
            );

            botaoTema.title = escuro
                ? "Ativar modo claro"
                : "Ativar modo escuro";
        }

        preferencia(
            "tema",
            escuro ? "escuro" : "claro"
        );
    }

    if (botaoTema) {
        botaoTema.addEventListener("click", function () {
            document.body.classList.toggle("tema-escuro");
            atualizarTema();
        });
    }

    atualizarTema();

    /* =========================================
       ANO AUTOMÁTICO NO RODAPÉ
    ========================================= */

    const anoRodape = document.getElementById("current-year");

    if (anoRodape) {
        anoRodape.textContent = new Date().getFullYear();
    }

});
