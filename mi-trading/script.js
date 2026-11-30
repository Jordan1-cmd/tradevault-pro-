// ===== SISTEMA DE CÓDIGO DE ACCESO =====
const ACCESS_CODE = 'JORDAN123'; // ⚠️ CAMBIA ESTE CÓDIGO POR EL TUYO

const accessScreen = document.getElementById('accessScreen');
const appWrapper = document.getElementById('appWrapper');
const accessCodeInput = document.getElementById('accessCode');
const accessBtn = document.getElementById('accessBtn');
const accessError = document.getElementById('accessError');
const logoutBtn = document.getElementById('logoutBtn');

// Verificar si ya ingresó el código antes
if (localStorage.getItem('accessGranted') === 'true') {
    accessScreen.classList.add('hidden');
    appWrapper.classList.remove('hidden');
}

// Botón de entrar
accessBtn.addEventListener('click', checkAccessCode);
accessCodeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkAccessCode();
});

function checkAccessCode() {
    const code = accessCodeInput.value.trim();
    if (code === ACCESS_CODE) {
        localStorage.setItem('accessGranted', 'true');
        accessScreen.classList.add('hidden');
        appWrapper.classList.remove('hidden');
        accessError.textContent = '';
        // Inicializar la app
        initCandleBackground();
        initTicker();
        initClock();
        renderCalendar();
        setupEvents();
    } else {
        accessError.textContent = '❌ Código incorrecto';
        accessCodeInput.value = '';
    }
}

// Botón de salir
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('accessGranted');
    location.reload();
});
let currentDate = new Date();
let profits = JSON.parse(localStorage.getItem('tradingProfits')) || {};

const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const monthTitle = document.getElementById('monthTitle');
const daysGrid = document.getElementById('daysGrid');
const totalMonth = document.getElementById('totalMonth');
const weeklyStats = document.getElementById('weeklyStats');
const modal = document.getElementById('modal');
const tradeDate = document.getElementById('tradeDate');
const profitAmount = document.getElementById('profitAmount');
const tradeCount = document.getElementById('tradeCount');
const winRate = document.getElementById('winRate');

document.addEventListener('DOMContentLoaded', () => {
    initCandleBackground();
    initTicker();
    initClock();
    renderCalendar();
    setupEvents();
});

// ===== FONDO DE VELAS JAPONESAS ANIMADAS (COMO LA FOTO) =====
function initCandleBackground() {
    const canvas = document.getElementById('candleCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const candles = [];
    const numCandles = 45;
    const candleWidth = canvas.width / numCandles;

    for (let i = 0; i < numCandles; i++) {
        candles.push({
            x: i * candleWidth,
            height: Math.random() * 250 + 80,
            y: Math.random() * canvas.height,
            speed: Math.random() * 0.6 + 0.2,
            color: Math.random() > 0.5 ? '#00ff88' : '#ff3b5c',
            wick: Math.random() * 50 + 15
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        candles.forEach(c => {
            c.y -= c.speed;
            if (c.y < -c.height) {
                c.y = canvas.height + 50;
                c.height = Math.random() * 250 + 80;
                c.color = Math.random() > 0.5 ? '#00ff88' : '#ff3b5c';
            }
            ctx.fillStyle = c.color;
            ctx.fillRect(c.x + candleWidth * 0.3, c.y, candleWidth * 0.4, c.height);
            ctx.fillRect(c.x + candleWidth * 0.45, c.y - c.wick, 2, c.wick);
            ctx.fillRect(c.x + candleWidth * 0.45, c.y + c.height, 2, c.wick);
        });
        requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ===== RELOJ =====
function initClock() {
    function update() {
        const now = new Date();
        document.getElementById('navTime').textContent = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }
    update();
    setInterval(update, 1000);
}

// ===== TICKER =====
function initTicker() {
    const symbols = [
        { s: 'BTC/USD', p: 97450, c: 2.3 },
        { s: 'ETH/USD', p: 3280, c: -1.2 },
        { s: 'SPY', p: 602.4, c: 0.8 },
        { s: 'NASDAQ', p: 20145, c: 1.5 },
        { s: 'EUR/USD', p: 1.0842, c: -0.3 },
        { s: 'GOLD', p: 2715.3, c: 0.6 },
        { s: 'AAPL', p: 248.5, c: 1.1 },
        { s: 'TSLA', p: 352.8, c: -2.4 },
        { s: 'NVDA', p: 138.2, c: 3.2 },
        { s: 'WTI', p: 71.4, c: -0.9 },
    ];

    const items = symbols.map(x => `
        <div class="ticker-item">
            <span class="ticker-symbol">${x.s}</span>
            <span class="ticker-price">$${x.p.toLocaleString()}</span>
            <span class="ticker-change ${x.c >= 0 ? 'up' : 'down'}">${x.c >= 0 ? '▲' : '▼'} ${Math.abs(x.c)}%</span>
        </div>
    `).join('');
    document.getElementById('ticker').innerHTML = items + items;
}

function setupEvents() {
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    document.getElementById('addBtn').addEventListener('click', () => openModal());
    document.getElementById('saveBtn').addEventListener('click', saveProfit);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('closeModal').addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

function formatAmount(amount) {
    if (Math.abs(amount) >= 1000) {
        return `$${(amount / 1000).toFixed(2)}K`;
    }
    return `$${amount.toFixed(0)}`;
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthTitle.textContent = `${monthNames[month]} ${year}`;
    daysGrid.innerHTML = '';

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    let startDay = firstDay.getDay();
    startDay = startDay === 0 ? 6 : startDay - 1;

    for (let i = 0; i < startDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'day-cell empty';
        daysGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const dayData = profits[dateKey];

        const cell = document.createElement('div');
        cell.className = 'day-cell';

        if (dayData) {
            const amount = parseFloat(dayData.amount);
            cell.classList.add(amount >= 0 ? 'has-profit' : 'has-loss');

            cell.innerHTML = `
                <div class="day-number">${day}</div>
                <div class="profit-amount ${amount < 0 ? 'negative' : ''}">
                    ${amount < 0 ? '-' : ''}${formatAmount(Math.abs(amount))}
                </div>
                <div class="trade-info">
                    ${dayData.trades} trade${dayData.trades > 1 ? 's' : ''}<br>
                    ${dayData.winRate}%
                </div>
            `;
        } else {
            cell.classList.add('empty');
            cell.innerHTML = `<div class="day-number">${day}</div>`;
        }

        cell.addEventListener('click', () => openModal(dateKey));
        daysGrid.appendChild(cell);
    }

    updateMonthlyTotal();
    updateWeeklyStats();
    updateKPIs();
    updateEquityCurve();
}

function updateMonthlyTotal() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    let total = 0;

    Object.keys(profits).forEach(dateKey => {
        const [y, m] = dateKey.split('-').map(Number);
        if (y === year && m === month + 1) {
            total += parseFloat(profits[dateKey].amount);
        }
    });

    totalMonth.textContent = (total >= 0 ? '' : '-') + formatAmount(Math.abs(total));
    totalMonth.style.color = total >= 0 ? '#00ff88' : '#ff3b5c';
}

function updateKPIs() {
    let total = 0, wins = 0, trades = 0, best = 0;
    let currentStreak = 0;

    const sortedDates = Object.keys(profits).sort();
    for (let i = sortedDates.length - 1; i >= 0; i--) {
        const amount = parseFloat(profits[sortedDates[i]].amount);
        if (amount >= 0) currentStreak++;
        else break;
    }

    Object.values(profits).forEach(d => {
        const amount = parseFloat(d.amount);
        total += amount;
        trades += d.trades;
        if (amount >= 0) {
            wins += d.trades;
            if (amount > best) best = amount;
        }
    });

    const winRate = trades > 0 ? Math.round((wins / trades) * 100) : 0;

    document.getElementById('kpiTotal').textContent = (total >= 0 ? '' : '-') + formatAmount(Math.abs(total));
    document.getElementById('kpiTotal').style.color = total >= 0 ? '#00ff88' : '#ff3b5c';
    document.getElementById('kpiWinRate').textContent = winRate + '%';
    document.getElementById('kpiTrades').textContent = trades;
    document.getElementById('kpiBest').textContent = formatAmount(best);
    document.getElementById('kpiStreak').textContent = currentStreak + ' días';
}

function updateEquityCurve() {
    const svg = document.getElementById('equitySvg');
    const sortedDates = Object.keys(profits).sort();
    
    if (sortedDates.length === 0) {
        svg.innerHTML = '<text x="500" y="100" text-anchor="middle" fill="#94a3b8" font-size="14">Sin datos aún — empieza a registrar tus trades</text>';
        return;
    }

    let cumulative = 0;
    const points = [{ x: 0, y: 100 }];
    
    sortedDates.forEach((date, i) => {
        cumulative += parseFloat(profits[date].amount);
        points.push({ x: (i + 1) / sortedDates.length * 1000, y: 100 - (cumulative / 100) });
    });

    const maxY = Math.max(...points.map(p => p.y));
    const minY = Math.min(...points.map(p => p.y));
    const range = maxY - minY || 1;
    
    points.forEach(p => {
        p.y = 180 - ((p.y - minY) / range) * 160 - 10;
    });

    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaData = pathData + ` L ${points[points.length-1].x} 200 L 0 200 Z`;

    const defs = `<defs>
        <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#00ff88" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#00ff88" stop-opacity="0"/>
        </linearGradient>
    </defs>`;

    const dots = points.map(p => `<circle class="equity-dot" cx="${p.x}" cy="${p.y}" r="3"/>`).join('');

    svg.innerHTML = `${defs}
        <path class="equity-area" d="${areaData}"/>
        <path class="equity-line" d="${pathData}"/>
        ${dots}
    `;
}

function updateWeeklyStats() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();

    weeklyStats.innerHTML = '';
    let weekNum = 1;
    let weekTotal = 0;
    let weekDays = 0;

    for (let day = 1; day <= lastDay; day++) {
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();
        const dateKey = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const dayData = profits[dateKey];

        if (dayOfWeek === 1 && day > 1) {
            if (weekDays > 0) addWeekCard(weekNum, weekTotal, weekDays);
            weekNum++;
            weekTotal = 0;
            weekDays = 0;
        }

        if (dayData) {
            weekTotal += parseFloat(dayData.amount);
            weekDays++;
        }
    }

    if (weekDays > 0) addWeekCard(weekNum, weekTotal, weekDays);
}

function addWeekCard(weekNum, total, days) {
    const card = document.createElement('div');
    card.className = `week-card ${total < 0 ? 'negative' : ''}`;
    card.innerHTML = `
        <div class="week-label">Week ${weekNum}</div>
        <div class="week-total">${total >= 0 ? '' : '-'}${formatAmount(Math.abs(total))}</div>
        <div class="week-days">${days} day${days !== 1 ? 's' : ''}</div>
    `;
    weeklyStats.appendChild(card);
}

function openModal(dateKey = null) {
    if (dateKey) {
        tradeDate.value = dateKey;
        const existing = profits[dateKey];
        if (existing) {
            profitAmount.value = existing.amount;
            tradeCount.value = existing.trades;
            winRate.value = existing.winRate;
        } else {
            profitAmount.value = '';
            tradeCount.value = 1;
            winRate.value = 100;
        }
    } else {
        const today = new Date();
        tradeDate.value = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
        profitAmount.value = '';
        tradeCount.value = 1;
        winRate.value = 100;
    }
    modal.classList.add('active');
}

function closeModal() {
    modal.classList.remove('active');
}

function saveProfit() {
    const date = tradeDate.value;
    const amount = parseFloat(profitAmount.value);
    const trades = parseInt(tradeCount.value);
    const rate = parseInt(winRate.value);

    if (!date || isNaN(amount)) {
        alert('⚠️ Completa la fecha y el profit');
        return;
    }

    profits[date] = {
        amount: amount.toFixed(2),
        trades: trades,
        winRate: rate
    };

    localStorage.setItem('tradingProfits', JSON.stringify(profits));
    closeModal();
    renderCalendar();
}