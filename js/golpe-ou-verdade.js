(function () {
    "use strict";
    const msg = document.getElementById("gv-msg");
    if (!msg) return;
    const fb = document.getElementById("gv-fb");
    const bGolpe = document.getElementById("gv-golpe");
    const bSeguro = document.getElementById("gv-seguro");
    const prox = document.getElementById("gv-prox");

    const itens = [
        { t: "“Parabéns! Você ganhou um celular novo. Clique no link e pague só o frete.”", golpe: true,
          e: "Prêmio que você não esperava, link e pedido de pagamento: golpe clássico." },
        { t: "“Oi, mãe! Mudei de número. Salva esse e faz um Pix urgente, depois eu explico.”", golpe: true,
          e: "É o golpe do número novo. Ligue para o número antigo da pessoa antes de pagar." },
        { t: "Você fez um pedido hoje pelo aplicativo do mercado. Chega a mensagem do mercado: “Seu pedido sai para entrega às 15h.”", golpe: false,
          e: "Você estava esperando essa mensagem, e ela não pede dados nem pagamento. Parece segura." },
        { t: "Um desconhecido escreve: “Mandei um código por engano para o seu número, pode me passar?”", golpe: true,
          e: "Com esse código ele pode clonar a sua conta de WhatsApp. Nunca compartilhe códigos." },
        { t: "“INSS: seu benefício foi bloqueado. Regularize agora neste link e informe CPF e senha.”", golpe: true,
          e: "Órgãos oficiais não pedem senha por mensagem. Confira só pelo aplicativo ou site oficial." },
        { t: "Seu banco envia: “Sua fatura já está disponível no aplicativo.” Sem links, sem pedir dados.", golpe: false,
          e: "Sem link e sem pedido de dados, a mensagem só avisa. Mesmo assim, abra o aplicativo você mesmo para conferir." }
    ];
    let i = 0, acertos = 0;

    function mostrar() {
        msg.textContent = itens[i].t;
        fb.textContent = "";
        prox.hidden = prox.disabled = true;
        bGolpe.disabled = bSeguro.disabled = false;
    }
    function responder(achouGolpe) {
        const it = itens[i];
        const acertou = achouGolpe === it.golpe;
        if (acertou) acertos++;
        fb.textContent = (acertou ? "✔ Você acertou! " : "✘ Não foi dessa vez. ") + it.e;
        bGolpe.disabled = bSeguro.disabled = true;
        prox.hidden = prox.disabled = false;
        prox.textContent = i === itens.length - 1 ? "Ver resultado" : "Próxima mensagem";
    }
    bGolpe.addEventListener("click", function () { responder(true); });
    bSeguro.addEventListener("click", function () { responder(false); });
    prox.addEventListener("click", function () {
        if (prox.disabled) return;
        if (bGolpe.hidden) {
            i = 0;
            acertos = 0;
            bGolpe.hidden = bSeguro.hidden = false;
            mostrar();
            return;
        }
        if (i < itens.length - 1) { i++; mostrar(); return; }
        msg.textContent = "Você acertou " + acertos + " de " + itens.length + " mensagens.";
        fb.textContent = acertos >= 5 ? "Muito bem! Você sabe reconhecer os sinais." : "Releia a seção de golpes e tente de novo.";
        bGolpe.hidden = bSeguro.hidden = true;
        prox.textContent = "Tentar de novo";
    });
    mostrar();
})();
