(() => {
/* auth-ui.js - botões Login / Criar conta, menu do aluno e janela (modal) */
const modal = document.getElementById('auth-modal');
const form = document.getElementById('auth-form');
const areaAuth = document.getElementById('auth-area');
const campoNome = document.getElementById('f-nome');
const lblNome = document.getElementById('lbl-nome');
const erro = document.getElementById('auth-erro');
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
    document.getElementById('f-senha').autocomplete = login ? 'current-password' : 'new-password';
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

    const gatilho = criarBotao(u.nome.split(' ')[0] + ' ▾', 'auth-usuario-btn', () => {
        const vaiAbrir = lista.hidden;
        lista.hidden = !vaiAbrir;
        gatilho.setAttribute('aria-expanded', String(vaiAbrir));
    });
    gatilho.setAttribute('aria-expanded', 'false');
    gatilho.setAttribute('aria-controls', 'auth-menu-usuario');

    if (Auth.allDone()) {
        const cert = document.createElement('a');
        cert.href = 'certificado.html';
        cert.textContent = 'Meu certificado';
        lista.append(cert);
    } else {
        const prog = Auth.progress();
        const feitas = Auth.trilhas.filter(t => prog[t]).length;
        const info = document.createElement('p');
        info.className = 'auth-usuario-info';
        info.textContent = 'Trilhas concluídas: ' + feitas + ' de ' + Auth.trilhas.length;
        lista.append(info);
    }

    lista.append(
        criarBotao('Sair', 'auth-usuario-sair', () => { if (!Auth.logout()) return; document.dispatchEvent(new Event('auth:change')); document.dispatchEvent(new Event('auth:saiu')); })
    );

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
    const prog = Auth.user() ? Auth.progress() : {};
    document.querySelectorAll('.card').forEach(card => {
        card.querySelector('.selo-concluida')?.remove();
        const href = card.querySelector('a.botao-card')?.getAttribute('href');
        if (prog[mapa[href]]) {
            const selo = document.createElement('p');
            selo.className = 'selo-concluida';
            selo.textContent = '✔ Trilha concluída';
            card.append(selo);
        }
    });
}

form.addEventListener('submit', async e => {
    e.preventDefault();
    const nome = campoNome.value.trim();
    const email = document.getElementById('f-email').value.trim();
    const senha = document.getElementById('f-senha').value;

    if (modo === 'cadastro' && nome.length < 3) return void (erro.textContent = 'Digite seu nome completo.');
    if (!email.includes('@')) return void (erro.textContent = 'Digite um e-mail válido.');
    if (senha.length < 6) return void (erro.textContent = 'A senha precisa ter ao menos 6 caracteres.');

    try {
        modo === 'login' ? await Auth.login(email, senha) : await Auth.register(nome, email, senha);
        modal.close();
        form.reset();
        document.dispatchEvent(new Event('auth:change'));
        document.dispatchEvent(new Event('auth:entrou'));
    } catch (err) {
        erro.textContent = err.message;
    }
});

document.getElementById('auth-fechar').addEventListener('click', () => modal.close());
document.getElementById('auth-trocar').addEventListener('click', () => abrir(modo === 'login' ? 'cadastro' : 'login'));

document.addEventListener('auth:change', () => { renderHeader(); marcarTrilhas(); });
renderHeader();
marcarTrilhas();
})();