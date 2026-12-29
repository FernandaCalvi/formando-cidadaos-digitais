(function () {
    "use strict";
    const area = document.getElementById("certificado-area");
    const nomes = { informatica: "Informática básica", internet: "Navegação na internet", seguranca: "Segurança digital" };
    if (!area || typeof Auth === "undefined") return;

    function el(tag, classe, texto) {
        const e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texto) e.textContent = texto;
        return e;
    }

    function render() {
        const u = Auth.user();
        area.replaceChildren();

        if (!u) {
            const c = el("div", "cert-aviso");
            c.append(el("h1", "", "Meu certificado"),
                el("p", "", "Entre na conta demonstrativa para ver suas conclusões. Se estudou como visitante, selecione suas trilhas ao criar uma conta. O certificado exige pelo menos 70% em cada trilha principal."));
            area.append(c);
            return;
        }

        const prog = Auth.progress();
        if (!Auth.allDone()) {
            const c = el("div", "cert-aviso");
            c.append(el("h1", "", "Meu certificado"),
                el("p", "", "Conclua as três trilhas principais abaixo, com pelo menos 70% em cada questionário. As trilhas complementares são opcionais."));
            const lista = el("ul");
            Auth.trilhas.forEach(function (t) {
                const li = el("li");
                const a = el("a", "", nomes[t]);
                a.href = t + ".html";
                li.append(prog[t] ? "✔ " : "○ ", a);
                lista.append(li);
            });
            c.append(lista);
            area.append(c);
            return;
        }

        const ultima = Auth.trilhas.map(function (t) { return new Date(prog[t]); })
            .reduce(function (a, b) { return a > b ? a : b; });
        const cert = el("section", "certificado");
        cert.setAttribute("aria-label", "Certificado de participação");
        cert.append(
            el("span", "cert-selo", "CERTIFICADO DEMONSTRATIVO"),
            el("h2", "", "Certificado de Participação"),
            el("p", "", "Certificamos que"),
            el("strong", "cert-nome", u.nome),
            el("p", "", "concluiu as trilhas " + Auth.trilhas.map(function (t) { return nomes[t]; }).join(", ") +
                " do projeto Formando Cidadãos Digitais, em " + ultima.toLocaleDateString("pt-BR") + "."),
            el("p", "cert-obs", "Este certificado é DEMONSTRATIVO: faz parte de um projeto de extensão universitária e não tem valor oficial.")
        );
        const acoes = el("div", "cert-acoes");
        const b = el("button", "botao", "Imprimir ou salvar em PDF");
        b.type = "button";
        b.addEventListener("click", function () { window.print(); });
        acoes.append(b);
        area.append(cert, acoes);
    }

    render();
    document.addEventListener("auth:change", render);
})();
