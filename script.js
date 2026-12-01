// MENU MOBILE

const nav = document.getElementById('navMobile');
const menuBtn = document.querySelector('.menu-btn');
const desktop = window.matchMedia('(min-width: 992px)');


function closeMenu() {

    if (!nav || !menuBtn) return;

    nav.classList.remove('active');

    menuBtn.textContent = '☰';

    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu');

}


function toggleMenu() {

    if (!nav || !menuBtn) return;

    if (nav.classList.contains('active')) {

        closeMenu();

    } else {

        nav.classList.add('active');

        menuBtn.textContent = '✕';

        menuBtn.setAttribute('aria-expanded', 'true');
        menuBtn.setAttribute('aria-label', 'Fechar menu');

    }

}


if (nav && menuBtn) {

    menuBtn.addEventListener('click', toggleMenu);


    // Fecha o menu ao clicar em um link

    nav.querySelectorAll('a').forEach(link => {

        link.addEventListener('click', closeMenu);

    });


    // Fecha o menu ao pressionar ESC

    document.addEventListener('keydown', event => {

        if (event.key === 'Escape' &&
            nav.classList.contains('active')) {

            closeMenu();
            menuBtn.focus();

        }

    });


    // Fecha o menu ao clicar fora da navbar

    document.addEventListener('pointerdown', event => {

        if (nav.classList.contains('active') &&
            event.target instanceof Element &&
            !event.target.closest('.navbar')) {

            closeMenu();

        }

    });


    // Fecha o menu ao retornar para desktop

    desktop.addEventListener('change', event => {

        if (event.matches) {

            closeMenu();

        }

    });

}

// FIM DO MENU MOBILE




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

})();

// FIM DOS SERVIÇOS