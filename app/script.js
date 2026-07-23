const api_url = 'https://script.google.com/macros/s/AKfycbygRTIjyTWJ2U_aFYfzKy3lGBIb-Pi4--cp7Mj4PHOLB1Da1X_sL0SpShaxSgtNKw5v/exec';
const agendas = '?acao=agendas';
const avisos = '?acao=avisos';
const eventos = '?acao=eventos';

const ANO_ALVO = 2026;
const MES_ALVO = 6; // 0 = Janeiro, 6 = Julho

// Lista de thumbs para alternar dinamicamente no fundo do topo (Hero)
const thumbsList = [
    'app/assets/thumb1.jpg',
    'app/assets/thumb2.jpg',
    'app/assets/thumb3.jpg',
    'app/assets/thumb4.png'
];

window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('calendar-month-year').innerText = `${getMonthName(MES_ALVO)} ${ANO_ALVO}`;
    
    initHeroSlideshow();
    initMobileMenu();
    getAvisos();
    getEventos();
    getAgendas();
});

// SLIDESHOW DINÂMICO PARA AS THUMBS NO HERO
function initHeroSlideshow() {
    const heroBg = document.getElementById('hero-bg');
    if (!heroBg) return;

    let currentThumbIndex = 0;
    heroBg.style.backgroundImage = `url('${thumbsList[0]}')`;

    setInterval(() => {
        currentThumbIndex = (currentThumbIndex + 1) % thumbsList.length;
        heroBg.style.backgroundImage = `url('${thumbsList[currentThumbIndex]}')`;
    }, 4000); // Alterna a imagem a cada 4 segundos
}

// MENU RESPONSIVO PARA SMARTPHONES
function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('nav-menu');

    if (btn && nav) {
        btn.addEventListener('click', () => {
            nav.classList.toggle('active');
        });

        // Fecha o menu ao clicar em algum link interno
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
            });
        });
    }
}

// 1. CARROSSEL DE AVISOS
function getAvisos() {
    const track = document.getElementById('avisos-track');

    fetch(`${api_url}${avisos}`)
        .then(res => res.json())
        .then(data => {
            track.innerHTML = '';
            if (!data || data.length === 0) {
                track.innerHTML = '<p class="loading">Nenhum aviso no momento.</p>';
                return;
            }

            data.forEach((item, index) => {
                const div = document.createElement('div');
                div.className = `carousel-item ${index === 0 ? 'active' : ''}`;
                div.innerText = item.aviso;
                track.appendChild(div);
            });

            configurarCarrossel();
        })
        .catch(() => track.innerHTML = '<p class="loading">Erro ao carregar avisos.</p>');
}

function configurarCarrossel() {
    let currentIndex = 0;
    const items = document.querySelectorAll('.carousel-item');
    if (items.length <= 1) return;

    document.getElementById('next-aviso').addEventListener('click', () => {
        items[currentIndex].classList.remove('active');
        currentIndex = (currentIndex + 1) % items.length;
        items[currentIndex].classList.add('active');
    });

    document.getElementById('prev-aviso').addEventListener('click', () => {
        items[currentIndex].classList.remove('active');
        currentIndex = (currentIndex - 1 + items.length) % items.length;
        items[currentIndex].classList.add('active');
    });
}

// 2. DROPDOWN DE EVENTOS COM AS THUMBS
function getEventos() {
    const accordion = document.getElementById('eventos-accordion');

    fetch(`${api_url}${eventos}`)
        .then(res => res.json())
        .then(data => {
            accordion.innerHTML = '';
            if (!data || data.length === 0) {
                accordion.innerHTML = '<p class="loading">Nenhum evento programado.</p>';
                return;
            }

            data.forEach((item, index) => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'accordion-item';

                const nome = item.nome || "Evento sem Nome";
                const dataEv = item.data || "";
                const link = item['link inscrição'] || item.link || "";
                const desc = item['outras descrições'] || item.descricao || "";

                // Usa uma thumb da lista de maneira cíclica para cada evento
                const thumbImage = thumbsList[index % thumbsList.length];

                itemDiv.innerHTML = `
                    <div class="accordion-header">
                        <span>${nome} ${dataEv ? '- ' + dataEv : ''}</span>
                        <span>&#9662;</span>
                    </div>
                    <div class="accordion-content">
                        <img src="${thumbImage}" alt="${nome}" class="event-banner">
                        ${desc ? `<p><strong>Descrição:</strong> ${desc}</p>` : ''}
                        ${link ? `<a href="${link.startsWith('http') ? link : 'https://' + link}" target="_blank" class="event-link">Inscreva-se Aqui</a>` : ''}
                    </div>
                `;
                accordion.appendChild(itemDiv);
            });

            configurarAccordion();
        })
        .catch(() => accordion.innerHTML = '<p class="loading">Erro ao carregar eventos.</p>');
}

function configurarAccordion() {
    const headers = document.querySelectorAll('.accordion-header');
    headers.forEach(header => {
        header.addEventListener('click', () => {
            const content = header.nextElementSibling;
            content.classList.toggle('open');
        });
    });
}

// 3. CALENDÁRIO COM INTERFACES DE AGENDA
function getAgendas() {
    fetch(`${api_url}${agendas}`)
        .then(res => res.json())
        .then(data => {
            gerarCalendario(data);
        })
        .catch(() => {
            gerarCalendario([]);
        });
}

function gerarCalendario(agendasData) {
    const grid = document.getElementById('calendar-days');
    grid.innerHTML = '';

    const eventosMapeados = {};
    agendasData.forEach(item => {
        if (item.data) {
            const partes = item.data.split('/');
            const dia = parseInt(partes[0], 10);
            const mes = parseInt(partes[1], 10) - 1;
            const ano = parseInt(partes[2], 10);

            if (ano === ANO_ALVO && mes === MES_ALVO) {
                if (!eventosMapeados[dia]) eventosMapeados[dia] = [];
                eventosMapeados[dia].push(item);
            }
        }
    });

    const primeiroDiaSemana = new Date(ANO_ALVO, MES_ALVO, 1).getDay();
    const totalDiasMes = new Date(ANO_ALVO, MES_ALVO + 1, 0).getDate();

    for (let i = 0; i < primeiroDiaSemana; i++) {
        const vazio = document.createElement('div');
        vazio.className = 'calendar-day empty';
        grid.appendChild(vazio);
    }

    for (let dia = 1; dia <= totalDiasMes; dia++) {
        const diaDiv = document.createElement('div');
        diaDiv.className = 'calendar-day';
        diaDiv.innerText = dia;

        if (eventosMapeados[dia]) {
            diaDiv.classList.add('has-event');

            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';

            let htmlTooltip = '';
            eventosMapeados[dia].forEach(ev => {
                htmlTooltip += `<strong>${ev.hora || ''}</strong> - ${ev['descrição'] || ev.descricao || ''}<br><hr style="border-color:#555;margin:4px 0;">`;
            });
            tooltip.innerHTML = htmlTooltip.slice(0, -4);
            diaDiv.appendChild(tooltip);

            // Permite alternar a visualização da tooltip ao clicar/tocar (útil em celulares)
            diaDiv.addEventListener('click', (e) => {
                e.stopPropagation();
                document.querySelectorAll('.calendar-day').forEach(d => {
                    if (d !== diaDiv) d.classList.remove('active-tooltip');
                });
                diaDiv.classList.toggle('active-tooltip');
            });
        }

        grid.appendChild(diaDiv);
    }

    // Fecha a tooltip se o usuário clicar fora em dispositivos móveis
    document.addEventListener('click', () => {
        document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('active-tooltip'));
    });
}

function getMonthName(monthIndex) {
    const meses = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];
    return meses[monthIndex];
}
