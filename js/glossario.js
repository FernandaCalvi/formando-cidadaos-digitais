(function () {
    "use strict";
    const busca = document.getElementById("busca-termo");
    const aviso = document.getElementById("busca-aviso");
    if (!busca) return;
    const semAcento = function (t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
    busca.addEventListener("input", function () {
        const q = semAcento(busca.value.trim());
        let achados = 0;
        document.querySelectorAll(".termo").forEach(function (el) {
            const ok = semAcento(el.textContent).includes(q);
            el.hidden = !ok;
            if (ok) achados++;
        });
        aviso.textContent = achados ? "" : "Nenhum termo encontrado.";
    });
})();
