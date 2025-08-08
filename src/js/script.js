// ======== Contador com localStorage ========
const $ = el => document.querySelector(el);
const countEl = $('#count');
let count = Number(localStorage.getItem('count') || 0);
const saveCount = () => localStorage.setItem('count', String(count));
const renderCount = () => countEl.textContent = count;
renderCount();
$('#inc').addEventListener('click', () => { count++; renderCount(); saveCount(); });
$('#dec').addEventListener('click', () => { count = Math.max(0, count - 1); renderCount(); saveCount(); });
$('#reset').addEventListener('click', () => { count = 0; renderCount(); saveCount(); });

// auto incrementar a cada 5s apenas para demonstração
setInterval(() => { count++; renderCount(); saveCount(); }, 5000);

// ======== Fetch com async/await e tratamento simples ========
$('#getQuote').addEventListener('click', async () => {
    const url = $('#quotesource').value;
    $('#quoteText').textContent = 'Buscando...';
    try {
        if (url.includes('icanhazdadjoke')) {
            const res = await fetch(url, { headers: { Accept: 'application/json' } });
            const data = await res.json();
            $('#quoteText').textContent = data.joke || JSON.stringify(data);
        } else {
            const res = await fetch(url);
            const data = await res.json();
            $('#quoteText').textContent = data.content ? `"${data.content}" — ${data.author || 'desconhecido'}` : JSON.stringify(data);
        }
    } catch (err) {
        $('#quoteText').textContent = 'Erro ao buscar (ver console).';
        console.error(err);
    }
});

// ======== Calculadora SEGURA ========
$('#calc').addEventListener('click', () => {
    const expr = $('#expr').value.trim();
    if (!expr) { $('#result').textContent = '—'; return; }
    try {
        // Usamos Function em vez de eval para evitar acesso a escopo local
        const fn = new Function(`return (${expr})`);
        const value = fn();
        $('#result').textContent = String(value);
    } catch (e) {
        $('#result').textContent = 'Erro';
        console.error(e);
    }
});

// ======== Canvas: bola pulando ========
const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let ball = { x: 60, y: 40, vx: 2.6, vy: 0, r: 14 };
let gravity = 0.35, friction = 0.88, animate = true;
function resizeCanvas() {
    // manter proporção do canvas
    const parentW = canvas.clientWidth;
    canvas.width = Math.floor(parentW);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // física simples
    ball.vy += gravity;
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.y + ball.r > canvas.height) { ball.y = canvas.height - ball.r; ball.vy *= -friction; }
    if (ball.x + ball.r > canvas.width || ball.x - ball.r < 0) ball.vx *= -1;
    // desenhar
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    ctx.closePath();
    if (animate) requestAnimationFrame(step);
}
let raf = requestAnimationFrame(step);
$('#toggleAnim').addEventListener('click', (e) => { animate = !animate; e.target.textContent = animate ? 'Parar' : 'Iniciar'; if (animate) step(); });

// ======== DOM dinâmico: criar cartões ========
$('#addCard').addEventListener('click', () => {
    const container = $('#cards');
    const el = document.createElement('div');
    el.className = 'cardItem';
    el.style.background = 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.18))';
    el.style.borderRadius = '8px'; el.style.padding = '10px';
    el.innerHTML = `<strong>Cartão</strong><div style="font-size:0.85rem;opacity:0.9">Criado em: ${new Date().toLocaleTimeString()}</div>`;
    container.prepend(el);
});
$('#clearCards').addEventListener('click', () => { $('#cards').innerHTML = ''; });

// ======== Executar snippets do usuário com sandbox mínimo ========
const logEl = $('#log');
function writeLog(txt) { logEl.textContent += '\n' + txt; logEl.scrollTop = logEl.scrollHeight; }
$('#runCode').addEventListener('click', () => {
    const code = $('#userCode').value;
    try {
        const userFn = new Function('writeLog', code);
        userFn(writeLog);
    } catch (e) { writeLog('Erro: ' + e.message); }
});
$('#clearLog').addEventListener('click', () => { logEl.textContent = ''; });

// ======== Tema automático simples ========
function applyAutoTheme() {
    const chk = $('#autoTheme').checked;
    if (!chk) { document.body.style.filter = ''; return; }
    // muda contraste conforme hora local
    const h = new Date().getHours();
    if (h >= 19 || h < 6) document.body.style.filter = 'brightness(0.9)'; else document.body.style.filter = 'brightness(1.03)';
}
$('#autoTheme').addEventListener('change', applyAutoTheme);
applyAutoTheme();

// ======== Expor objetos úteis para depuração no console ========
window.__app = {
    version: '1.0', countRef: () => count, resetCount: () => { count = 0; renderCount(); saveCount(); }
};

// Mensagem inicial no log
writeLog('Sandbox pronto — veja window.__app no console.');