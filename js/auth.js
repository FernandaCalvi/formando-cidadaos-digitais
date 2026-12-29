/* auth.js - cadastro, login e progresso das trilhas (guardado no navegador) */
const Auth = (() => {
    const USERS = 'cdd_users';
    const SESSION = 'cdd_session';
    const PROG = 'cdd_progress';
    const RESP = 'cdd_answers';
    const TRILHAS = ['informatica', 'internet', 'seguranca'];
    const EXTRAS = ['governo', 'celular', 'compras'];   /* trilhas extras: contam no progresso, mas não no certificado */

    const falha = 'O navegador não conseguiu ler ou salvar dados. Você pode continuar estudando sem conta.';
    function avisar(mensagem = falha) {
        let aviso = document.getElementById('aviso-dados');
        if (!aviso) {
            aviso = document.createElement('p');
            aviso.id = 'aviso-dados';
            aviso.setAttribute('role', 'alert');
            document.querySelector('main').prepend(aviso);
        }
        aviso.textContent = mensagem;
    }

    // Uma leitura inválida nunca deve virar um registro vazio pronto para sobrescrita.
    function get(k, padrao) {
        try {
            const raw = (k === SESSION ? sessionStorage : localStorage).getItem(k);
            if (raw === null) return padrao;
            const valor = JSON.parse(raw);
            if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new Error();
            if (k === SESSION && (typeof valor.email !== 'string' || typeof valor.nome !== 'string')) throw new Error();
            return valor;
        } catch {
            avisar();
            return null;
        }
    }

    function set(k, v) {
        try {
            (k === SESSION ? sessionStorage : localStorage).setItem(k, JSON.stringify(v));
            return true;
        } catch {
            avisar();
            return false;
        }
    }

    function entrar(email, nome) {
        if (!set(SESSION, { email, nome })) throw new Error('Não foi possível iniciar a sessão nesta aba. Continue sem entrar.');
    }

    async function hash(texto) {
        if (!window.crypto?.subtle?.digest || typeof TextEncoder === 'undefined') {
            throw new Error('Cadastro e login indisponíveis neste navegador. Use uma conexão HTTPS ou estude sem conta.');
        }
        let buf;
        try {
            buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
        } catch {
            throw new Error('Não foi possível processar a senha. Você pode continuar sem conta.');
        }
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }

    return {
        trilhas: TRILHAS,
        extras: EXTRAS,

        async register(nome, email, senha) {
            email = email.trim().toLowerCase();
            const digest = await hash(senha);
            const users = get(USERS, {});
            if (!users) throw new Error(falha);
            if (users[email]) throw new Error('Este e-mail já está cadastrado.');
            users[email] = { nome: nome.trim(), senha: digest };
            if (!set(USERS, users)) throw new Error(falha);
            try {
                entrar(email, nome.trim());
            } catch {
                throw new Error('Cadastro salvo neste navegador, mas a sessão não iniciou. Tente entrar depois.');
            }
        },

        async login(email, senha) {
            email = email.trim().toLowerCase();
            const users = get(USERS, {});
            if (!users) throw new Error(falha);
            const u = users[email];
            if (u && (!/^[a-f0-9]{64}$/.test(u.senha) || typeof u.nome !== 'string')) {
                throw new Error('Cadastro antigo ou incompatível preservado. Estude sem conta ou crie outra com um e-mail fictício diferente.');
            }
            if (!u || u.senha !== await hash(senha)) throw new Error('E-mail ou senha incorretos.');
            entrar(email, u.nome);
        },

        logout() {
            try {
                sessionStorage.removeItem(SESSION);
                return true;
            } catch {
                avisar('Não foi possível confirmar a saída. Feche a aba antes de deixar o computador.');
                return false;
            }
        },
        user() { return get(SESSION, null); },

        completeTrack(trilha) {
            const u = this.user();
            if (!u) return;
            const todos = get(PROG, {});
            if (!todos) return false;
            todos[u.email] = { ...(todos[u.email] || {}), [trilha]: (todos[u.email] || {})[trilha] || new Date().toISOString() };
            return set(PROG, todos);
        },

        progress() {
            const u = this.user();
            return u ? (get(PROG, {})?.[u.email] || {}) : {};
        },

        /* Chamado pelos quizzes: conclui a trilha com 70% ou mais de acertos */
        resultadoQuiz(trilha, acertos, total) {
            const caixa = document.createElement('div');
            caixa.className = 'quiz-progresso';
            const msg = document.createElement('p');
            caixa.append(msg);

            if (acertos / total < 0.7) {
                msg.textContent = 'Para concluir a trilha, acerte pelo menos 70% das questões. Revise a aula e tente de novo!';
                return caixa;
            }
            if (!this.user()) {
                msg.textContent = 'Você atingiu a nota para concluir a trilha! Entre ou crie uma conta (menu superior) para registrar seu progresso e ganhar o certificado.';
                return caixa;
            }

            if (!this.completeTrack(trilha)) {
                msg.textContent = 'Você atingiu a nota, mas não foi possível salvar o progresso.';
                return caixa;
            }
            document.dispatchEvent(new Event('auth:change'));

            if (EXTRAS.includes(trilha)) {
                msg.textContent = '✔ Trilha extra concluída e salva! Ela não é necessária para o certificado.';
                return caixa;
            }

            if (this.allDone()) {
                msg.textContent = '🎉 Você concluiu as três trilhas! Seu certificado (demonstrativo, sem valor oficial) já está pronto.';
                const link = document.createElement('a');
                link.href = 'certificado.html';
                link.className = 'botao';
                link.textContent = 'Ver meu certificado';
                caixa.append(link);
            } else {
                msg.textContent = '✔ Trilha concluída e salva no seu progresso.';
            }
            return caixa;
        },

        /* Respostas dos questionários (salvas por aluno e por trilha) */
        salvarRespostas(trilha, form) {
            const u = this.user();
            if (!u) return;
            const todas = get(RESP, {});
            if (!todas) return false;
            const r = {};
            new FormData(form).forEach((v, k) => { if (/^pergunta\d+$/.test(k)) r[k] = v; });
            todas[u.email] = { ...(todas[u.email] || {}), [trilha]: r };
            return set(RESP, todas);
        },

        limparRespostas(trilha) {
            const u = this.user();
            if (!u) return;
            const todas = get(RESP, {});
            if (!todas) return false;
            if (todas[u.email]) { delete todas[u.email][trilha]; return set(RESP, todas); }
        },

        /* Ao abrir o quiz, devolve as respostas salvas e mostra a correção */
        restaurarQuiz(trilha, form, resultado) {
            const aplicar = () => {
                const u = this.user();
                if (!u) return;
                const r = (get(RESP, {})?.[u.email] || {})[trilha];
                if (!r) return;
                Object.entries(r).forEach(([nome, valor]) => {
                    if (!/^pergunta\d+$/.test(nome) || !/^[abc]$/.test(valor)) return;
                    const i = form.querySelector('input[name="' + nome + '"][value="' + valor + '"]');
                    if (i) i.checked = true;
                });
                resultado.scrollIntoView = () => {};   // não rola a página ao restaurar
                form.requestSubmit();
                delete resultado.scrollIntoView;
            };
            aplicar();
            document.addEventListener('auth:entrou', aplicar);
            document.addEventListener('auth:saiu', () => location.reload());
        },

        allDone() {
            const p = this.progress();
            return TRILHAS.every(t => p[t]);
        }
    };
})();