// CINEMATIC BRAND REVEAL — abertura única por sessão
(() => {
    const root = document.documentElement;
    const intro = document.querySelector('.brand-intro');
    if (!root.classList.contains('brand-intro-pending')) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let releaseTimer = 0;
    let finishTimer = 0;
    let finished = false;

    function liberarSite() {
        if (intro) intro.dataset.finished = 'true';
        root.classList.remove('brand-intro-lock');
    }

    function finalizar() {
        if (finished) return;
        finished = true;
        clearTimeout(releaseTimer);
        clearTimeout(finishTimer);
        liberarSite();
        root.classList.remove('brand-intro-pending', 'brand-intro-playing');
        root.classList.add('brand-intro-complete');
        document.removeEventListener('keydown', atalhos, true);
        document.removeEventListener('focusin', finalizar, true);
        document.removeEventListener('visibilitychange', visibilidade);
        reduced.removeEventListener('change', preferencia);
        intro?.removeEventListener('animationend', fimAbertura);
        window.removeEventListener('pageshow', restaurar);
    }

    function atalhos(event) {
        // Não impede Tab/Escape: apenas revela a interface imediatamente.
        if (event.key === 'Tab' || event.key === 'Escape') finalizar();
    }

    function visibilidade() { if (document.hidden) finalizar(); }
    function preferencia(event) { if (event.matches) finalizar(); }
    function restaurar(event) { if (event.persisted) finalizar(); }
    function fimAbertura(event) {
        if (event.target === intro && event.animationName === 'brandIntroExit') liberarSite();
    }

    if (!intro || reduced.matches || document.hidden) {
        finalizar();
        return;
    }

    document.addEventListener('keydown', atalhos, true);
    document.addEventListener('focusin', finalizar, true);
    document.addEventListener('visibilitychange', visibilidade);
    reduced.addEventListener('change', preferencia);
    intro.addEventListener('animationend', fimAbertura);
    window.addEventListener('pageshow', restaurar);

    // Uma única mudança de estado inicia todas as animações em sincronia.
    // Não aguarda imagens externas nem o evento load da página.
    requestAnimationFrame(() => {
        if (finished || !root.classList.contains('brand-intro-pending')) {
            finalizar();
            return;
        }
        try { sessionStorage.setItem('brand-intro-v1', '1'); } catch (_) {}
        root.classList.replace('brand-intro-pending', 'brand-intro-playing');
        releaseTimer = setTimeout(liberarSite, 1500);
        finishTimer = setTimeout(finalizar, 2800);
    });
})();
// FIM DO CINEMATIC BRAND REVEAL

// LIVING INDEX — menu responsivo, Scrollspy e progresso
(() => {
    const header = document.querySelector('.living-header');
    const nav = document.getElementById('navMobile');
    const menuBtn = header?.querySelector('.menu-btn');
    if (!header || !nav || !menuBtn) return;

    const desktop = window.matchMedia('(min-width: 1200px)');
    const links = [...nav.querySelectorAll('.li-link')];
    const items = links.map(link => ({
        link,
        section: document.getElementById(link.hash.slice(1))
    })).filter(item => item.section);
    const progress = nav.querySelector('.li-progress');
    const percent = document.getElementById('li-percent');
    const fill = document.getElementById('li-progress-fill');
    const menuText = menuBtn.querySelector('.li-menu-text');
    const menuIcon = menuBtn.querySelector('.li-menu-icon');
    let frame = 0;
    let current = null;
    let previousPercent = -1;

    // Sem JavaScript, todos os links continuam acessíveis no HTML.
    header.classList.add('li-enhanced');
    if (progress) progress.hidden = false;

    function setMenu(open, restoreFocus = false) {
        nav.classList.toggle('active', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Fechar índice' : 'Abrir índice');
        menuText.textContent = open ? 'Fechar' : 'Explorar';
        menuIcon.textContent = open ? '✕' : '☰';
        if (restoreFocus) menuBtn.focus();
    }

    menuBtn.addEventListener('click', () => {
        setMenu(!nav.classList.contains('active'));
    });

    nav.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            if (desktop.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            const target = document.getElementById(link.hash.slice(1));
            setMenu(false);
            if (target) {
                // Mantém a navegação nativa por âncoras e leva o foco ao destino.
                if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
                target.focus({ preventScroll: true });
            }
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !desktop.matches && nav.classList.contains('active')) {
            setMenu(false, true);
        }
    });
    document.addEventListener('pointerdown', event => {
        if (!desktop.matches && nav.classList.contains('active') && !header.contains(event.target)) {
            setMenu(false, nav.contains(document.activeElement));
        }
    });
    header.addEventListener('focusout', event => {
        if (!desktop.matches && nav.classList.contains('active') && event.relatedTarget && !header.contains(event.relatedTarget)) {
            setMenu(false);
        }
    });
    desktop.addEventListener('change', () => {
        const focusInNav = nav.contains(document.activeElement);
        const focusOnButton = document.activeElement === menuBtn;
        setMenu(false, !desktop.matches && focusInNav);
        if (desktop.matches && focusOnButton) (current?.link || links[0])?.focus();
        schedule();
    });

    function update() {
        frame = 0;
        const scrollY = Math.max(0, window.scrollY);
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0;
        const percentage = Math.round(ratio * 100);
        if (fill) fill.style.transform = `scaleX(${ratio})`;
        if (percent && percentage !== previousPercent) {
            percent.textContent = `${String(percentage).padStart(2, '0')}%`;
            previousPercent = percentage;
        }

        // A linha de leitura acompanha o deslocamento das âncoras no CSS.
        const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        let active = items[0];
        for (const item of items) {
            if (item.section.getBoundingClientRect().top <= offset + 12) active = item;
        }
        if (maxScroll > 0 && scrollY >= maxScroll - 2) active = items.at(-1);
        if (active && active !== current) {
            links.forEach(link => link.removeAttribute('aria-current'));
            active.link.setAttribute('aria-current', 'location');
            current = active;
        }
    }
    function schedule() {
        if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    window.addEventListener('hashchange', schedule);
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(schedule);
        observer.observe(document.body);
    }
    update();
})();


// ==================================================
// ADAPTIVE BRAND MIGRATION — DESKTOP / FLIP
// ==================================================

(() => {

    const header = document.querySelector('.living-header');

    const original = header?.querySelector(':scope > .meu-nome');

    const dock = header?.querySelector('.li-brand-dock');

    if (!original || !dock) return;

    const desktop = matchMedia('(min-width: 1200px)');

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    const root = document.documentElement;


    // CONFIGURAÇÃO DA ANIMAÇÃO

    const DURACAO = 900;


    // ESTADOS DA MIGRAÇÃO

    let docked = false;
    let initialized = false;
    let frame = 0;
    let flight = null;
    let animation = null;


    // FINALIZA A ANIMAÇÃO

    function finish() {

        if (animation) {

            animation.onfinish = null;
            animation.cancel();
            animation = null;

        }

        flight?.remove();

        flight = null;

        header.classList.remove('li-brand-in-flight');

    }


    // MOVIMENTA A IDENTIDADE VISUAL

    function move(next, animate) {

        const source = docked ? dock : original;

        const target = next ? dock : original;

        const first = (flight || source).getBoundingClientRect();

        const focused = document.activeElement === source;

        const keyboardFocus =
            focused && source.matches(':focus-visible');

        finish();


        // ATUALIZA A POSIÇÃO DA MARCA

        docked = next;

        header.classList.toggle('li-brand-docked', next);

        original.inert = next;

        dock.inert = !next;

        if (focused) {

            target.focus({ preventScroll: true });

        }


        // ACESSIBILIDADE E MOVIMENTO REDUZIDO

        if (
            !animate ||
            keyboardFocus ||
            reduced.matches ||
            document.hidden
        ) return;


        // CAPTURA AS DIMENSÕES

        const last = target.getBoundingClientRect();

        const base = original.getBoundingClientRect();

        if (
            !base.width ||
            !first.width ||
            !last.width ||
            !last.height
        ) return;


        // GARANTE QUE A ORIGEM PERMANEÇA VISÍVEL

        const startX = Math.max(
            0,
            Math.min(first.left, innerWidth - first.width)
        );

        const startY = Math.max(
            8,
            Math.min(first.top, innerHeight - first.height)
        );

        if (
            last.bottom < 0 ||
            last.top > innerHeight
        ) return;


        // CRIA A REPRESENTAÇÃO VISUAL TEMPORÁRIA

        const visual = document.createElement('span');

        visual.className = 'meu-nome li-brand-flight';

        visual.textContent = original.textContent;

        visual.setAttribute('aria-hidden', 'true');

        visual.inert = true;

        const style = getComputedStyle(original);

        Object.assign(visual.style, {

            width: `${base.width}px`,

            fontFamily: style.fontFamily,

            fontSize: style.fontSize,

            fontWeight: style.fontWeight,

            letterSpacing: style.letterSpacing,

            lineHeight: style.lineHeight

        });

        document.body.appendChild(visual);


        // VERIFICA SUPORTE À WEB ANIMATIONS API

        if (typeof visual.animate !== 'function') {

            visual.remove();

            return;

        }

        flight = visual;

        header.classList.add('li-brand-in-flight');


        // EXECUTA A ANIMAÇÃO FLIP

        animation = visual.animate([

            {
                transform: `
                    translate(${startX}px, ${startY}px)
                    scale(${first.width / base.width})
                `
            },

            {
                transform: `
                    translate(${last.left}px, ${last.top}px)
                    scale(${last.width / base.width})
                `
            }

        ], {

            duration: DURACAO,

            easing: 'cubic-bezier(.16, 1, .3, 1)',

            fill: 'both'

        });

        animation.onfinish = finish;

    }


    // ATUALIZA A POSIÇÃO CONFORME A ROLAGEM

    function update() {

        frame = 0;


        // PRESERVA A NAVEGAÇÃO MOBILE

        if (!desktop.matches) {

            finish();

            const focused =
                document.activeElement === dock;

            docked = false;

            initialized = false;

            header.classList.remove(
                'li-brand-enabled',
                'li-brand-docked'
            );

            original.inert = false;

            dock.inert = true;

            if (focused) {

                original.focus({
                    preventScroll: true
                });

            }

            return;

        }

        header.classList.add('li-brand-enabled');


        // AGUARDA A ABERTURA CINEMATOGRÁFICA

        if (
            root.classList.contains('brand-intro-pending') ||
            root.classList.contains('brand-intro-playing')
        ) return;


        // LIMITE DE ROLAGEM PARA MIGRAÇÃO
        // Evita alternâncias próximas ao cabeçalho.

        const limite = Math.max(
            32,
            header.offsetHeight - 40
        );

        const next = docked

            ? window.scrollY > 10

            : window.scrollY >= limite;


        // EXECUTA SOMENTE QUANDO NECESSÁRIO

        if (!initialized || next !== docked) {

            move(next, initialized);

            initialized = true;

        }

    }


    // OTIMIZAÇÃO COM REQUEST ANIMATION FRAME

    function schedule() {

        if (!frame) {

            frame = requestAnimationFrame(update);

        }

    }


    // EVENTO DE ROLAGEM

    window.addEventListener(
        'scroll',
        schedule,
        { passive: true }
    );


    // REDIMENSIONAMENTO DA JANELA

    window.addEventListener('resize', () => {

        finish();

        schedule();

    });


    // RESTAURAÇÃO DA PÁGINA

    window.addEventListener(
        'pageshow',
        schedule
    );


    // ALTERAÇÃO DO BREAKPOINT

    desktop.addEventListener(
        'change',
        schedule
    );


    // PREFERÊNCIA POR MOVIMENTO REDUZIDO

    reduced.addEventListener('change', () => {

        finish();

        schedule();

    });


    // CONTROLE DE VISIBILIDADE DA PÁGINA

    document.addEventListener('visibilitychange', () => {

        if (document.hidden) {

            finish();

        } else {

            schedule();

        }

    });


    // PRESERVA A NAVEGAÇÃO POR TECLADO

    header.addEventListener('focusin', event => {

        if (
            event.target === original ||
            event.target === dock
        ) {

            finish();

        }

    });


    // CONTROLE DA ROLAGEM INTERNA DO LIVING INDEX

    dock.closest('nav')?.addEventListener(

        'scroll',

        finish,

        { passive: true }

    );


    // SINCRONIZAÇÃO COM A ABERTURA CINEMATOGRÁFICA

    new MutationObserver(schedule).observe(root, {

        attributes: true,

        attributeFilter: ['class']

    });


    // INICIALIZAÇÃO

    update();

})();

// FIM DO ADAPTIVE BRAND MIGRATION

// FIM DO LIVING INDEX




// ANIMAÇÃO 3D DO CARD

const heroCardArea = document.getElementById('heroCardArea');
const heroCard = document.getElementById('heroCard');

const movimentoReduzido = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let quadroHero = 0;


// Movimenta o card conforme a posição do mouse

function moverHeroCard(event) {

    if (!heroCardArea || !heroCard) return;


    // Desativa a interação em telas de toque

    if (event.pointerType === 'touch' ||
        movimentoReduzido.matches) {

        return;

    }


    // Captura as dimensões da área interativa

    const area = heroCardArea.getBoundingClientRect();

    if (!area.width || !area.height) return;


    // Calcula a posição horizontal e vertical do mouse

    const mouseX = Math.max(
        0,
        Math.min(1, (event.clientX - area.left) / area.width)
    );

    const mouseY = Math.max(
        0,
        Math.min(1, (event.clientY - area.top) / area.height)
    );


    // Intensidade da rotação

    const rotateX = (0.5 - mouseY) * 12;
    const rotateY = (mouseX - 0.5) * 16;


    // Atualiza a animação conforme os quadros do navegador

    cancelAnimationFrame(quadroHero);

    quadroHero = requestAnimationFrame(() => {

        heroCardArea.classList.add('interagindo');

        heroCard.style.setProperty(
            '--rotate-x',
            `${rotateX}deg`
        );

        heroCard.style.setProperty(
            '--rotate-y',
            `${rotateY}deg`
        );

        heroCard.style.setProperty(
            '--rotate-z',
            '0deg'
        );


        // Iluminação acompanha o mouse

        heroCard.style.setProperty(
            '--mouse-x',
            `${mouseX * 100}%`
        );

        heroCard.style.setProperty(
            '--mouse-y',
            `${mouseY * 100}%`
        );

        quadroHero = 0;

    });

}


// Retorna o card à posição inicial

function resetarHeroCard() {

    if (!heroCardArea || !heroCard) return;

    cancelAnimationFrame(quadroHero);

    quadroHero = 0;

    heroCardArea.classList.remove('interagindo');

    [
        '--rotate-x',
        '--rotate-y',
        '--rotate-z',
        '--mouse-x',
        '--mouse-y'

    ].forEach(propriedade => {

        heroCard.style.removeProperty(propriedade);

    });

}


if (heroCardArea && heroCard) {

    heroCardArea.addEventListener(
        'pointermove',
        moverHeroCard
    );

    heroCardArea.addEventListener(
        'pointerleave',
        resetarHeroCard
    );

    heroCardArea.addEventListener(
        'pointercancel',
        resetarHeroCard
    );

    movimentoReduzido.addEventListener(
        'change',
        resetarHeroCard
    );


    // Reseta o card quando o usuário troca de janela

    window.addEventListener(
        'blur',
        resetarHeroCard
    );

}

// FIM DA ANIMAÇÃO 3D




// FORMULÁRIO

const form = document.getElementById('form');

const username = document.getElementById('username');
const email = document.getElementById('email');
const telefone = document.getElementById('telefone');
const instagram = document.getElementById('instagram');

const formStatus = document.getElementById('form-status');

let enviando = false;



// EXIBIR ERROS

function setErrorFor(input, message) {

    const control = input.closest('.form-control');

    input.setAttribute('aria-invalid', 'true');

    if (!control) return;

    control.classList.remove('success');
    control.classList.add('error');

    const small = control.querySelector('small');

    if (small) {

        small.textContent = message;

    }

}



// CAMPOS VÁLIDOS

function setSuccessFor(input) {

    const control = input.closest('.form-control');

    input.setAttribute('aria-invalid', 'false');

    if (!control) return;

    control.classList.remove('error');
    control.classList.add('success');

    const small = control.querySelector('small');

    if (small) {

        small.textContent = '';

    }

}



// LIMPAR VALIDAÇÃO

function limparValidacao(input) {

    const control = input.closest('.form-control');

    input.removeAttribute('aria-invalid');

    if (!control) return;

    control.classList.remove('error', 'success');

    const small = control.querySelector('small');

    if (small) {

        small.textContent = '';

    }

}



// VALIDAR FORMULÁRIO

function checkInputs() {

    let primeiroErro = null;

    const numero = telefone.value.replace(/\D/g, '');


    const campos = [

        {
            input: username,

            valido: username.value.trim().length > 0 &&
                    username.value.length <= 120,

            mensagem: 'Informe seu nome completo.'
        },

        {
            input: email,

            valido: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                email.value.trim()
            ) && email.value.length <= 254,

            mensagem: 'Informe um e-mail válido.'
        },

        {
            input: telefone,

            valido: /^[+\d\s().-]+$/.test(telefone.value) &&
                    numero.length >= 10 &&
                    numero.length <= 15,

            mensagem: 'Informe um telefone válido com DDD.'
        }

    ];


    campos.forEach(campo => {

        if (campo.valido) {

            setSuccessFor(campo.input);

        } else {

            setErrorFor(campo.input, campo.mensagem);

            if (!primeiroErro) {

                primeiroErro = campo.input;

            }

        }

    });


    // Direciona o usuário ao primeiro campo inválido

    if (primeiroErro) {

        primeiroErro.focus();

    }

    return !primeiroErro;

}



// MENSAGEM DE STATUS

function exibirStatus(mensagem, tipo = '') {

    if (!formStatus) return;

    formStatus.className = tipo;
    formStatus.textContent = mensagem;

}



// ENVIO PARA O SHEET MONKEY

async function handleSubmit(event) {

    event.preventDefault();


    // Impede envios duplicados

    if (enviando) return;

    exibirStatus('');


    // Valida os campos antes do envio

    if (!checkInputs()) return;


    const button = form.querySelector(
        'button[type="submit"]'
    );

    if (!button) return;


    const textoOriginal = button.textContent.trim();

    enviando = true;

    button.disabled = true;
    button.textContent = 'Enviando...';

    form.setAttribute('aria-busy', 'true');

    exibirStatus('Enviando sua mensagem.');


    // Limite de espera da requisição

    const controller = new AbortController();

    const tempoLimite = setTimeout(() => {

        controller.abort();

    }, 15000);


    try {

        const response = await fetch(form.action, {

            method: 'POST',

            headers: {

                'Accept': 'application/json',
                'Content-Type': 'application/json'

            },

            signal: controller.signal,

            body: JSON.stringify({

                Nome: username.value.trim(),

                email: email.value.trim(),

                Telefone: telefone.value.trim(),

                // Preserva a coluna existente na planilha

                Instagram: instagram.value.trim()

            })

        });


        // Verifica se o servidor confirmou o envio

        if (!response.ok) {

            throw new Error(`Erro HTTP: ${response.status}`);

        }


        // Limpa o formulário

        form.reset();

        [username, email, telefone].forEach(limparValidacao);


        exibirStatus(

            'Mensagem enviada com sucesso! Obrigado pelo contato.',

            'sucesso'

        );


    } catch (error) {

        console.error('Erro ao enviar formulário:', error);


        if (error.name === 'AbortError') {

            exibirStatus(

                'O envio demorou mais do que o esperado. Não foi possível confirmar sua mensagem. Você também pode falar pelo WhatsApp.',

                'erro'

            );

        } else {

            exibirStatus(

                'Não foi possível confirmar o envio. Tente novamente ou fale pelo WhatsApp.',

                'erro'

            );

        }


    } finally {

        clearTimeout(tempoLimite);

        enviando = false;

        button.disabled = false;
        button.textContent = textoOriginal;

        form.removeAttribute('aria-busy');

    }

}



// EVENTOS DO FORMULÁRIO

if (form &&
    username &&
    email &&
    telefone &&
    instagram &&
    formStatus) {

    form.noValidate = true;

    form.addEventListener('submit', handleSubmit);


    // Limpa a validação ao alterar os campos

    [username, email, telefone].forEach(input => {

        input.addEventListener('input', () => {

            limparValidacao(input);

        });

    });

}

// FIM DO FORMULÁRIO


// ANIMAÇÃO DOS PROJETOS

const portfolioCards = document.querySelectorAll('.portfolio-card');

const portfolioMovimentoReduzido = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);


if (portfolioCards.length > 0 &&
    'IntersectionObserver' in window &&
    !portfolioMovimentoReduzido.matches) {

    const observarProjetos = new IntersectionObserver((entries, observer) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add('portfolio-visivel');

                // Executa a animação apenas uma vez

                observer.unobserve(entry.target);

            }

        });

    }, {

        threshold: 0.12

    });


    portfolioCards.forEach(card => {

        card.classList.add('portfolio-revelar');

        observarProjetos.observe(card);

    });

}

// FIM DA ANIMAÇÃO DOS PROJETOS


// CARROSSEL DE TECNOLOGIAS

const tecnologiasTrack = document.querySelector('.tecnologias-track');

const tecnologiasControle = document.querySelector('.tecnologias-controle');


if (tecnologiasTrack && tecnologiasControle) {

    tecnologiasControle.hidden = false;

    tecnologiasControle.addEventListener('click', () => {

        const pausado = tecnologiasTrack.classList.toggle('pausado');

        const icone = tecnologiasControle.querySelector('i');

        if (icone) {
            icone.classList.toggle('fa-pause', !pausado);
            icone.classList.toggle('fa-play', pausado);
        }

        tecnologiasControle.setAttribute(
            'aria-label',
            pausado
                ? 'Retomar animação das tecnologias'
                : 'Pausar animação das tecnologias'
        );

    });

}

// FIM DO CARROSSEL DE TECNOLOGIAS
// ANO AUTOMÁTICO DO RODAPÉ

const anoAtual = document.getElementById('ano-atual');

if (anoAtual) {
    anoAtual.textContent = new Date().getFullYear();
}

// FIM DO ANO AUTOMÁTICO

// SERVIÇOS — ABAS INTERATIVAS

(() => {
    const section = document.querySelector('#servicos.servicos-explorer');

    if (!section) return;

    const layout = section.querySelector('.sx-layout');
    const tablist = section.querySelector('.sx-tabs');

    const tabs = Array.from(
        tablist?.querySelectorAll('button') || []
    );

    const panels = tabs.map(
        tab => document.getElementById(tab.dataset.panel)
    );

    if (
        !layout ||
        !tablist ||
        !tabs.length ||
        panels.some(panel => !panel || !section.contains(panel))
    ) return;

    // ACESSIBILIDADE

    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute(
        'aria-label',
        'Serviços de desenvolvimento web'
    );

    const orientation = window.matchMedia('(min-width: 992px)');

    const updateOrientation = () => {
        tablist.setAttribute(
            'aria-orientation',
            orientation.matches ? 'vertical' : 'horizontal'
        );
    };

    updateOrientation();

    orientation.addEventListener('change', updateOrientation);

    tabs.forEach((tab, index) => {

        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', panels[index].id);

        panels[index].setAttribute('role', 'tabpanel');
        panels[index].setAttribute('aria-labelledby', tab.id);
        panels[index].tabIndex = 0;

    });

    // CONTROLE DO SERVIÇO ATIVO

    let active = -1;

    function activate(index, focus = false) {

        if (index !== active) {

            tabs.forEach((tab, i) => {

                const selected = i === index;

                tab.setAttribute(
                    'aria-selected',
                    String(selected)
                );

                tab.tabIndex = selected ? 0 : -1;

                panels[i].hidden = !selected;
                panels[i].classList.remove('sx-enter');

            });

            // ANIMAÇÃO DE TRANSIÇÃO

            if (active !== -1) {
                panels[index].classList.add('sx-enter');
            }

            active = index;

        }

        if (focus) {
            tabs[index].focus();
        }

    }

    // INTERAÇÕES E NAVEGAÇÃO POR TECLADO

    tabs.forEach((tab, i) => {

        tab.addEventListener('click', () => activate(i));

        tab.addEventListener('keydown', event => {

            let next;

            switch (event.key) {

                case 'ArrowDown':
                    if (orientation.matches) next = i + 1;
                    break;

                case 'ArrowUp':
                    if (orientation.matches) next = i - 1;
                    break;

                case 'ArrowRight':
                    if (!orientation.matches) next = i + 1;
                    break;

                case 'ArrowLeft':
                    if (!orientation.matches) next = i - 1;
                    break;

                case 'Home':
                    next = 0;
                    break;

                case 'End':
                    next = tabs.length - 1;
                    break;

                default:
                    return;

            }

            if (next === undefined) return;

            event.preventDefault();

            activate(
                (next + tabs.length) % tabs.length,
                true
            );

        });

    });

    // INICIALIZAÇÃO

    activate(0);

    layout.classList.add('is-ready');



})()

;



// FIM DOS SERVIÇOS


// ==================================================
// ACADEMIC BLUEPRINT — HOLOGRAPHIC CORE V3
// ==================================================

(() => {

    function init() {

        const root = document.querySelector(
            '#formacoes.academic-blueprint'
        );

        if (!root || root.classList.contains('bp-ready')) return;

        const nodes = [...root.querySelectorAll('[data-course]')];

        const panels = [...root.querySelectorAll('[data-detail]')];

        if (
            nodes.length !== 3 ||
            panels.length !== 3 ||
            nodes.some(node =>
                !panels.some(panel =>
                    panel.dataset.detail === node.dataset.course
                )
            )
        ) return;


        // PREFERÊNCIAS DE ACESSIBILIDADE

        const reduced = matchMedia(
            '(prefers-reduced-motion: reduce)'
        );

        const fine = matchMedia(
            '(hover: hover) and (pointer: fine)'
        );

        const status = root.querySelector('.bp-sr');

        let active = '';
        let animation;


        // SELEÇÃO DAS FORMAÇÕES

        function select(id, announce = false, animate = true) {

            if (active === id) return;

            active = id;

            root.dataset.active = id;

            nodes.forEach(node => {

                node.setAttribute(
                    'aria-pressed',
                    String(node.dataset.course === id)
                );

            });

            panels.forEach(panel => {

                const visible = panel.dataset.detail === id;

                panel.classList.toggle('is-active', visible);

                panel.setAttribute(
                    'aria-hidden',
                    String(!visible)
                );

                panel.inert = !visible;

            });

            animation?.cancel();

            const panel = panels.find(
                item => item.dataset.detail === id
            );


            // MORPHING DO PAINEL DE INFORMAÇÕES

            if (animate && !reduced.matches && panel?.animate) {

                animation = panel.animate([

                    {
                        opacity: 0.35,
                        transform: 'translateY(5px)'
                    },

                    {
                        opacity: 1,
                        transform: 'translateY(0)'
                    }

                ], {

                    duration: 260,

                    easing: 'cubic-bezier(.16,1,.3,1)'

                });

            }


            // PULSOS LUMINOSOS NOS CIRCUITOS

            if (
                animate &&
                !reduced.matches &&
                root.classList.contains('bp-holographic')
            ) {

                root.querySelectorAll('.bp-wire-pulse')
                    .forEach(wire => {

                        wire.getAnimations?.().forEach(
                            a => a.cancel()
                        );

                        if (
                            id === 'software' ||
                            wire.classList.contains(
                                id === 'front'
                                    ? 'bp-wire-left'
                                    : 'bp-wire-right'
                            )
                        ) {

                            wire.animate?.([

                                {
                                    strokeDashoffset: 1,
                                    opacity: 0
                                },

                                {
                                    opacity: 1,
                                    offset: 0.25
                                },

                                {
                                    strokeDashoffset: 0,
                                    opacity: 0
                                }

                            ], {

                                duration: 850,

                                easing: 'ease-out'

                            });

                        }

                    });

            }


            // LEITORES DE TELA

            if (announce && status && panel) {

                status.textContent = panel.innerText;

            }

        }


        // ==========================================
        // INTERATIVIDADE DOS MÓDULOS
        // ==========================================

        nodes.forEach(node => {


            // ATIVAÇÃO AO PASSAR O MOUSE

            node.addEventListener('pointerenter', event => {

                if (
                    fine.matches &&
                    event.pointerType === 'mouse' &&
                    !root.querySelector('.bp-node:focus-visible')
                ) {

                    select(node.dataset.course);

                }

            });


            // MOUSE SPOTLIGHT + INCLINAÇÃO 3D

            node.addEventListener('pointermove', event => {

                if (
                    !fine.matches ||
                    reduced.matches ||
                    event.pointerType !== 'mouse'
                ) return;

                const rect = node.getBoundingClientRect();

                node.style.setProperty(
                    '--bp-x',
                    `${event.clientX - rect.left}px`
                );

                node.style.setProperty(
                    '--bp-y',
                    `${event.clientY - rect.top}px`
                );


                // EFEITO TILT 3D

                if (node.classList.contains('bp-side')) {

                    node.style.setProperty(

                        '--bp-rx',

                        `${
                            (
                                0.5 -
                                (event.clientY - rect.top) /
                                rect.height
                            ) * 8
                        }deg`

                    );

                    node.style.setProperty(

                        '--bp-ry',

                        `${
                            (
                                (event.clientX - rect.left) /
                                rect.width -
                                0.5
                            ) * 8
                        }deg`

                    );

                }

            });


            // RETORNO AO ESTADO ORIGINAL

            node.addEventListener('pointerleave', () => {

                node.style.removeProperty('--bp-x');

                node.style.removeProperty('--bp-y');

                node.style.removeProperty('--bp-rx');

                node.style.removeProperty('--bp-ry');

            });


            // NAVEGAÇÃO POR TECLADO

            node.addEventListener('focus', () => {

                select(node.dataset.course, true);

            });


            // INTERAÇÃO POR CLIQUE OU TOQUE

            node.addEventListener('click', () => {

                select(node.dataset.course, true);

            });

        });


        // MOVIMENTO REDUZIDO

        reduced.addEventListener('change', () => {

            animation?.cancel();

        });


        // ESTADO INICIAL DO NÚCLEO

        select('software', false, false);

        root.classList.add('bp-ready');


        // ==========================================
        // CIRCUITOS E CONEXÕES DINÂMICAS
        // ==========================================

        const map = root.querySelector('.bp-map');

        const svg = root.querySelector('.bp-wiring');

        const [front, core, python] = [

            'front',
            'software',
            'python'

        ].map(id =>

            nodes.find(node => node.dataset.course === id)

        );


        // CALCULA A POSIÇÃO DAS CONEXÕES

        function drawWires() {

            const w = map.clientWidth;

            const h = map.clientHeight;

            if (!w || !h) return;

            svg.setAttribute(
                'viewBox',
                `0 0 ${w} ${h}`
            );

            const cy = core.offsetTop + core.offsetHeight / 2;

            const paths = [

                {

                    side: 'left',

                    x1: core.offsetLeft,

                    x2: front.offsetLeft + front.offsetWidth,

                    y2: front.offsetTop + front.offsetHeight / 2

                },

                {

                    side: 'right',

                    x1: core.offsetLeft + core.offsetWidth,

                    x2: python.offsetLeft,

                    y2: python.offsetTop + python.offsetHeight / 2

                }

            ];


            paths.forEach(({ side, x1, x2, y2 }) => {

                const delta = x2 - x1;

                const d = `
                    M ${x1} ${cy}
                    H ${x1 + delta * 0.35}
                    L ${x1 + delta * 0.65} ${y2}
                    H ${x2}
                `;

                svg.querySelectorAll(`.bp-wire-${side}`)
                    .forEach(path => {

                        path.setAttribute('d', d);

                    });

                const dot = svg.querySelector(
                    `.bp-terminal-${side}`
                );

                dot.setAttribute(
                    'cx',
                    x1 + delta * 0.65
                );

                dot.setAttribute('cy', y2);

            });

        }


        // INICIALIZA AS CONEXÕES

        drawWires();


        // RECALCULA AS CONEXÕES AO REDIMENSIONAR

        if ('ResizeObserver' in window) {

            const resize = new ResizeObserver(drawWires);

            [map, ...nodes].forEach(node => {

                resize.observe(node);

            });

        } else {

            window.addEventListener(

                'resize',

                drawWires,

                { passive: true }

            );

        }


        // ==========================================
        // HOLOGRAPHIC ASSEMBLY — SCROLL REVEAL
        // ==========================================

        let observer;

        let assembled = false;


        // INICIALIZAÇÃO DA MONTAGEM

        function assemble(animate = true) {

            if (assembled) return;

            assembled = true;

            root.classList.add('bp-assembled');

            observer?.disconnect();

            root.classList.remove(
                'bp-assembly-pending'
            );


            // EXECUTA A MONTAGEM HOLOGRÁFICA

            if (animate && !reduced.matches) {

                root.classList.add(
                    'bp-assembly-entered'
                );

                setTimeout(() => {

                    root.classList.remove(
                        'bp-assembly-entered'
                    );

                }, 1600);

            }

        }


        // DETECTA A CHEGADA DO SCROLL À SEÇÃO

        if (
            'IntersectionObserver' in window &&
            !reduced.matches
        ) {

            root.classList.add(
                'bp-assembly-pending'
            );

            observer = new IntersectionObserver(

                entries => {

                    if (
                        entries.some(
                            entry => entry.isIntersecting
                        )
                    ) {

                        assemble();

                    }

                },

                {
                    threshold: 0.12
                }

            );

            observer.observe(map);


            // GARANTE ACESSIBILIDADE POR TECLADO

            root.addEventListener('focusin', () => {

                assemble(false);

                root.classList.remove(
                    'bp-assembly-entered'
                );

            });


            // RESPEITA A PREFERÊNCIA DE MOVIMENTO

            reduced.addEventListener('change', () => {

                if (reduced.matches) {

                    assemble(false);

                    root.classList.remove(
                        'bp-assembly-entered'
                    );

                }

            });

        } else {

            assemble(false);

        }

    }


    // INICIALIZAÇÃO DO COMPONENTE

    if (document.readyState === 'loading') {

        document.addEventListener(

            'DOMContentLoaded',

            init,

            { once: true }

        );

    } else {

        init();

    }

})();

// ==================================================
// FIM — ACADEMIC BLUEPRINT HOLOGRAPHIC CORE
// ==================================================

/* MINIFORMULÁRIO — WHATSAPP */

(() => {

    const form = document.querySelector('#contato-form');
    const servico = document.querySelector('#contato-servico');
    const projeto = document.querySelector('#contato-projeto');

    if (!form || !servico || !projeto) return;

    form.addEventListener('formdata', (event) => {

        const descricao = projeto.value.trim();

        const mensagem = [
            'Olá, Thiago! Gostaria de saber mais sobre seus serviços e conversar sobre um possível projeto.',

            `*Serviço de interesse:* ${servico.value}.`,

            descricao
                ? `*Sobre o projeto:* ${descricao}`
                : '',

            'Podemos conversar sobre as possibilidades?'

        ].filter(Boolean).join('\n\n');

        event.formData.set('text', mensagem);

    });

})();