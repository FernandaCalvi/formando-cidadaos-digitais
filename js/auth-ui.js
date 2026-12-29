(() => {
/* auth-ui.js - botões Login / Criar conta, menu do aluno e janela (modal) */
const modal = document.getElementById('auth-modal');
const form = document.getElementById('auth-form');
const areaAuth = document.getElementById('auth-area');
const campoNome = document.getElementById('f-nome');
const lblNome = document.getElementById('lbl-nome');
const erro = document.getElementById('auth-erro');
const campoSenha = document.getElementById('f-senha');
const confirmar = document.createElement('input');
confirmar.id = 'f-confirmar';
confirmar.type = 'password';
confirmar.autocomplete = 'new-password';
const rotulo = document.createElement('label');
rotulo.htmlFor = confirmar.id;
rotulo.textContent = 'Confirme a senha';
const mostrar = criarBotao('Mostrar senha', 'auth-link', () => {
    const visivel = campoSenha.type === 'password';
    campoSenha.type = confirmar.type = visivel ? 'text' : 'password';
    mostrar.textContent = visivel ? 'Ocultar senha' : 'Mostrar senha';
});
mostrar.id = 'mostrar-senha';
const visitante = document.createElement('fieldset');
visitante.id = 'auth-visitante';
campoSenha.after(rotulo, confirmar, mostrar, visitante);

const nomesComplementares = {
    governo: 'Serviços digitais do governo',
    celular: 'Celular no dia a dia',
    compras: 'Compras e dinheiro online'
};

function nomeTrilha(trilha) {
    return nomesComplementares[trilha] || Auth.nomes[trilha];
}

function elemento(tag, texto, classe) {
    const el = document.createElement(tag);
    el.textContent = texto;
    if (classe) el.className = classe;
    return el;
}

function oferecerProgresso(login) {
    visitante.replaceChildren();
    visitante.hidden = true;
    if (login) return;
    const titulo = document.createElement('legend');
    titulo.textContent = 'Concluiu trilhas como visitante neste navegador?';
    visitante.append(titulo, 'Marque somente as suas para transferir a conclusão para a nova conta. As demais ficam como visitante.');
    for (const [trilha, data] of Object.entries(Auth.visitante())) {
        const item = document.createElement('label');
        const caixa = document.createElement('input');
        caixa.type = 'checkbox';
        caixa.value = trilha;
        caixa.dataset.data = data;
        const detalhes = document.createElement('span');
        const horario = elemento('time', new Date(data).toLocaleString('pt-BR'));
        horario.dateTime = data;
        detalhes.append(elemento('strong', nomeTrilha(trilha)), horario);
        item.append(caixa, detalhes);
        visitante.append(item);
        visitante.hidden = false;
    }
}

function limparSenhas() {
    campoSenha.type = confirmar.type = 'password';
    campoSenha.value = confirmar.value = '';
    mostrar.textContent = 'Mostrar senha';
}
modal.addEventListener('close', limparSenhas);
// Ao voltar pelo histórico, não exibir o estado de uma sessão anterior.
window.addEventListener('pageshow', evento => {
    if (evento.persisted) location.reload();
});
let modo = 'login';
const aviso = document.createElement('p');
aviso.className = 'auth-aviso';
aviso.textContent = 'Conta demonstrativa e opcional. Use apenas nome e e-mail fictícios e uma senha que não use em outros serviços. Os dados ficam neste navegador. Em computador compartilhado, prefira estudar sem conta e clique em Sair ao terminar.';
document.getElementById('auth-titulo').after(aviso);

function abrir(m) {
    modo = m;
    const login = m === 'login';
    document.getElementById('auth-titulo').textContent = login ? 'Entrar' : 'Criar conta';
    document.getElementById('auth-enviar').textContent = login ? 'Entrar' : 'Cadastrar';
    document.getElementById('auth-trocar').textContent =
        login ? 'Ainda não tem conta? Criar conta' : 'Já tenho conta? Entrar';
    campoNome.hidden = lblNome.hidden = login;
    limparSenhas();
    confirmar.hidden = rotulo.hidden = confirmar.disabled = login;
    confirmar.required = !login;
    mostrar.setAttribute('aria-controls', login ? campoSenha.id : campoSenha.id + ' ' + confirmar.id);
    oferecerProgresso(login);
    limparErro();
    campoSenha.autocomplete = login ? 'current-password' : 'new-password';
    erro.textContent = '';
    modal.showModal();
}

function criarBotao(texto, classe, aoClicar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = classe;
    b.textContent = texto;
    b.addEventListener('click', aoClicar);
    return b;
}

function fecharMenuUsuario() {
    const lista = document.getElementById('auth-menu-usuario');
    const gatilho = document.querySelector('.auth-usuario-btn');
    if (lista) lista.hidden = true;
    if (gatilho) gatilho.setAttribute('aria-expanded', 'false');
}

function grupoProgresso(titulo, trilhas, progresso) {
    const grupo = document.createElement('section');
    const feitas = trilhas.filter(t => progresso[t]).length;
    const cabecalho = document.createElement('h3');
    cabecalho.append(titulo, elemento('span', feitas + ' de ' + trilhas.length));
    const barra = document.createElement('progress');
    barra.max = trilhas.length;
    barra.value = feitas;
    barra.setAttribute('aria-label', titulo);
    const itens = document.createElement('ul');
    for (const trilha of trilhas) {
        const feita = Boolean(progresso[trilha]);
        const linha = elemento('li', nomeTrilha(trilha));
        const estado = elemento('span', feita ? 'Concluída' : 'Pendente', feita ? 'concluida' : 'pendente');
        const icone = elemento('span', feita ? '✓' : '○');
        icone.setAttribute('aria-hidden', 'true');
        estado.prepend(icone);
        linha.append(estado);
        itens.append(linha);
    }
    grupo.append(cabecalho, barra, itens);
    return grupo;
}

function renderHeader() {
    const u = Auth.user();
    areaAuth.replaceChildren();

    if (!u) {
        areaAuth.append(
            criarBotao('Login', 'auth-btn', () => abrir('login')),
            criarBotao('Criar conta', 'auth-btn', () => abrir('cadastro'))
        );
        return;
    }

    const caixa = document.createElement('div');
    caixa.className = 'auth-usuario';

    const lista = document.createElement('div');
    lista.className = 'auth-usuario-lista';
    lista.id = 'auth-menu-usuario';
    lista.hidden = true;
    lista.tabIndex = 0;
    lista.setAttribute('role', 'region');
    lista.setAttribute('aria-labelledby', 'titulo-progresso');

    const gatilho = criarBotao(u.nome.split(' ')[0] + ' ▾', 'auth-usuario-btn', () => {
        const vaiAbrir = lista.hidden;
        lista.hidden = !vaiAbrir;
        if (vaiAbrir) lista.scrollTop = 0;
        gatilho.setAttribute('aria-expanded', String(vaiAbrir));
    });
    gatilho.setAttribute('aria-expanded', 'false');
    gatilho.setAttribute('aria-controls', 'auth-menu-usuario');

    const titulo = elemento('h2', 'Meu progresso');
    titulo.id = 'titulo-progresso';
    const prog = Auth.progress();
    const obrigatorias = grupoProgresso('Trilhas obrigatórias', Auth.trilhas, prog);
    const extras = grupoProgresso('Trilhas complementares', Auth.extras, prog);
    extras.append(elemento('p', 'Estas trilhas são opcionais e não afetam o certificado.'));
    const orientacao = document.createElement('div');
    orientacao.className = 'auth-certificado';
    if (Auth.allDone()) {
        const cert = elemento('a', 'Ver meu certificado');
        cert.href = 'certificado.html';
        orientacao.append(elemento('strong', 'Parabéns! Você concluiu as trilhas obrigatórias.'), cert);
    } else {
        orientacao.textContent = 'Para liberar o certificado demonstrativo, acerte pelo menos 70% em cada trilha obrigatória.';
    }
    const sair = criarBotao('Sair da conta', 'auth-usuario-sair', () => {
        if (!Auth.logout()) return;
        document.dispatchEvent(new Event('auth:change'));
        document.dispatchEvent(new Event('auth:saiu'));
    });
    lista.append(titulo, obrigatorias, orientacao, extras, sair);
    lista.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        fecharMenuUsuario();
        gatilho.focus();
    });

    caixa.append(gatilho, lista);
    areaAuth.append(caixa);
}

/* Fecha o menu do aluno ao clicar fora ou apertar Esc */
document.addEventListener('click', e => {
    if (!e.target.closest('.auth-usuario')) fecharMenuUsuario();
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') fecharMenuUsuario();
});

/* Mostra "Trilha concluída" nos cards da página inicial */
function marcarTrilhas() {
    const mapa = { 'informatica.html': 'informatica', 'internet.html': 'internet', 'seguranca.html': 'seguranca', 'governo.html': 'governo', 'celular.html': 'celular', 'compras.html': 'compras' };
    const prog = Auth.user() ? Auth.progress() : Auth.visitante();
    document.querySelectorAll('.card').forEach(card => {
        card.querySelector('.selo-concluida')?.remove();
        const href = card.querySelector('a.botao-card')?.getAttribute('href');
        if (prog[mapa[href]]) {
            const selo = document.createElement('p');
            selo.className = 'selo-concluida';
            selo.textContent = Auth.user() ? '✔ Trilha concluída' : '✔ Concluída como visitante neste navegador';
            card.append(selo);
        }
    });
}

function limparErro() {
    erro.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach(c => {
        c.removeAttribute('aria-invalid');
        c.removeAttribute('aria-describedby');
    });
}
function falha(campo, mensagem) {
    erro.textContent = mensagem;
    campo.setAttribute('aria-invalid', 'true');
    campo.setAttribute('aria-describedby', erro.id);
    campo.focus();
}
form.addEventListener('input', limparErro);
form.addEventListener('submit', async e => {
    e.preventDefault();
    const enviar = document.getElementById('auth-enviar');
    if (enviar.disabled) return;
    limparErro();
    const nome = campoNome.value.trim();
    const campoEmail = document.getElementById('f-email');
    const email = campoEmail.value.trim();
    const senha = campoSenha.value;
    const cadastro = modo === 'cadastro';
    if (cadastro && nome.length < 3) return falha(campoNome, 'Digite um nome fictício com pelo menos 3 caracteres.');
    if (!campoEmail.validity.valid) return falha(campoEmail, 'Digite um e-mail válido.');
    if (senha.length < 6) return falha(campoSenha, 'A senha precisa ter ao menos 6 caracteres.');
    if (cadastro && senha !== confirmar.value) return falha(confirmar, 'As senhas não são iguais. Repita a primeira senha neste campo.');

    enviar.disabled = true;
    try {
        if (cadastro) {
            const escolhas = Object.fromEntries([...visitante.querySelectorAll('input:checked')]
                .map(c => [c.value, c.dataset.data]));
            await Auth.register(nome, email, senha, escolhas);
        } else {
            await Auth.login(email, senha);
        }
        modal.close();
        form.reset();
        document.dispatchEvent(new Event('auth:change'));
        document.dispatchEvent(new Event('auth:entrou'));
    } catch (err) {
        erro.textContent = err.message;
        erro.scrollIntoView({ block: 'nearest' });
    } finally {
        enviar.disabled = false;
    }
});

document.getElementById('auth-fechar').addEventListener('click', () => modal.close());
document.getElementById('auth-trocar').addEventListener('click', () => abrir(modo === 'login' ? 'cadastro' : 'login'));

document.addEventListener('auth:change', () => { renderHeader(); marcarTrilhas(); });
renderHeader();
marcarTrilhas();
})();