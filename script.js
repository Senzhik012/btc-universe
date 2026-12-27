// =========================================================================
// BTC UNIVERSE — ЖИВОЙ ТРЕКЕР, ПРОВЕРКА ТОЧНОСТИ, МАЙНИНГ И АССИСТЕНТ
// =========================================================================

let currentTimeframe = '1m';
let livePrices = [];
let smaLine = [];
let hoverIndex = -1;

// Текущее состояние анализа для контекстного виртуального ассистента
let latestAnalysis = {
    price: 0,
    rsi: 50,
    sma: 0,
    direction: 'определяется',
    prob: 0,
    accuracy: 0
};

// 1. Переключение вкладок
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    });
});

// 2. Получение живых данных с биржи (Binance + резерв CoinGecko + автономный генератор)
async function fetchBTCData() {
    try {
        const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=${currentTimeframe}&limit=50`);
        if (!res.ok) throw new Error('Binance error');
        const klines = await res.json();
        livePrices = klines.map(k => parseFloat(k[4]));

        const tickerRes = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT');
        const ticker = await tickerRes.json();
        const lastPrice = parseFloat(ticker.lastPrice);
        const changePct = parseFloat(ticker.priceChangePercent);

        updateHeaderBTC(lastPrice, changePct);
        analyzeMarket();
    } catch (err) {
        try {
            const cgRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true');
            if (!cgRes.ok) throw new Error('CoinGecko error');
            const cgData = await cgRes.json();
            const p = cgData.bitcoin.usd;
            const c = cgData.bitcoin.usd_24h_change;
            if (livePrices.length === 0) {
                livePrices = Array.from({ length: 45 }, (_, i) => p * (1 + Math.sin(i * 0.35) * 0.006));
            } else {
                livePrices.push(p);
                if (livePrices.length > 50) livePrices.shift();
            }
            updateHeaderBTC(p, c);
            analyzeMarket();
        } catch (e) {
            if (livePrices.length === 0) {
                let base = 85000;
                livePrices = Array.from({ length: 45 }, () => {
                    base = base * (1 + (Math.random() - 0.49) * 0.004);
                    return base;
                });
            } else {
                const last = livePrices[livePrices.length - 1];
                livePrices.push(last * (1 + (Math.random() - 0.49) * 0.003));
                if (livePrices.length > 50) livePrices.shift();
            }
            const cur = livePrices[livePrices.length - 1];
            const first = livePrices[0];
            updateHeaderBTC(cur, ((cur - first) / first) * 100);
            analyzeMarket();
        }
    }
}

function updateHeaderBTC(price, changePct) {
    document.getElementById('livePrice').textContent = `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const chEl = document.getElementById('priceChange');
    chEl.textContent = `${changePct >= 0 ? '▲ +' : '▼ '}${changePct.toFixed(2)}% за период`;
    chEl.style.color = changePct >= 0 ? '#10b981' : '#ef4444';
}

// Расчет RSI
function calcRSI(data, period = 14) {
    if (data.length <= period) return 50;
    let gains = 0, losses = 0;
    for (let i = data.length - period; i < data.length; i++) {
        const diff = data[i] - data[i - 1];
        if (diff >= 0) gains += diff;
        else losses -= diff;
    }
    if (losses === 0) return 100;
    const rs = (gains / period) / (losses / period);
    return 100 - (100 / (1 + rs));
}

// Расчет SMA
function calcSMAArray(data, period = 10) {
    return data.map((_, idx) => {
        if (idx < period - 1) return null;
        const slice = data.slice(idx - period + 1, idx + 1);
        return slice.reduce((a, b) => a + b, 0) / period;
    });
}

// Анализ рынка
function analyzeMarket() {
    if (livePrices.length < 15) return;

    const currentPrice = livePrices[livePrices.length - 1];
    smaLine = calcSMAArray(livePrices, 10);
    const currentSMA = smaLine[smaLine.length - 1];
    const rsi = calcRSI(livePrices, 14);
    const prev3 = livePrices[livePrices.length - 4];
    const momentum = ((currentPrice - prev3) / prev3) * 100;

    const rsiEl = document.getElementById('rsiValue');
    rsiEl.textContent = rsi.toFixed(1);
    if (rsi < 35) {
        rsiEl.style.color = '#10b981';
        document.getElementById('rsiDesc').textContent = 'Перепроданность — высокий шанс отскока вверх.';
    } else if (rsi > 68) {
        rsiEl.style.color = '#ef4444';
        document.getElementById('rsiDesc').textContent = 'Перекупленность — возможна коррекция вниз.';
    } else {
        rsiEl.style.color = '#38bdf8';
        document.getElementById('rsiDesc').textContent = 'Нейтральная зона баланса покупателей и продавцов.';
    }

    const trendEl = document.getElementById('trendValue');
    if (currentPrice >= currentSMA) {
        trendEl.textContent = 'Восходящий ▲';
        trendEl.style.color = '#10b981';
        document.getElementById('trendDesc').textContent = `Цена выше средней ($${currentSMA.toFixed(0)})`;
    } else {
        trendEl.textContent = 'Нисходящий ▼';
        trendEl.style.color = '#ef4444';
        document.getElementById('trendDesc').textContent = `Цена ниже средней ($${currentSMA.toFixed(0)})`;
    }

    const momEl = document.getElementById('momentumValue');
    momEl.textContent = `${momentum >= 0 ? '+' : ''}${momentum.toFixed(2)}%`;
    momEl.style.color = momentum >= 0 ? '#10b981' : '#ef4444';

    let score = 0;
    if (currentPrice >= currentSMA) score += 1.5; else score -= 1.5;
    if (rsi < 35) score += 2;
    else if (rsi > 68) score -= 2;
    else if (rsi >= 50) score += 0.5;
    else score -= 0.5;
    if (momentum > 0) score += 1; else score -= 1;

    const banner = document.getElementById('forecastBanner');
    const title = document.getElementById('forecastTitle');
    const reason = document.getElementById('forecastReason');
    const probEl = document.getElementById('probValue');
    const circle = document.querySelector('.prob-circle');

    const prob = Math.min(91, Math.max(54, Math.round(55 + Math.abs(score) * 7)));
    probEl.textContent = `${prob}%`;

    const isUp = score >= 0;
    if (isUp) {
        banner.classList.remove('bearish');
        title.textContent = 'Ожидается взлет курса ▲';
        title.style.color = '#10b981';
        circle.style.borderColor = '#10b981';
        reason.textContent = currentPrice >= currentSMA
            ? `Цена держится выше средней ($${currentSMA.toFixed(0)}), индекс RSI (${rsi.toFixed(1)}) и импульс поддерживают рост.`
            : `Индекс RSI (${rsi.toFixed(1)}) указывает на перепроданность и скорый разворот вверх.`;
    } else {
        banner.classList.add('bearish');
        title.textContent = 'Ожидается падение курса ▼';
        title.style.color = '#ef4444';
        circle.style.borderColor = '#ef4444';
        reason.textContent = currentPrice < currentSMA
            ? `Цена опустилась ниже скользящей средней ($${currentSMA.toFixed(0)}), давление продавцов усиливается.`
            : `Рынок перегрет (RSI ${rsi.toFixed(1)}), высока вероятность отката цены вниз.`;
    }

    latestAnalysis = {
        price: currentPrice,
        rsi: rsi,
        sma: currentSMA,
        direction: isUp ? 'РОСТ ▲' : 'ПАДЕНИЕ ▼',
        prob: prob,
        accuracy: latestAnalysis.accuracy
    };

    drawLiveChart();
    runBacktest();
}

// Отрисовка графика
const canvas = document.getElementById('liveChart');
const ctx = canvas.getContext('2d');

function drawLiveChart() {
    if (!livePrices.length) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const pad = 40;
    const min = Math.min(...livePrices) * 0.998;
    const max = Math.max(...livePrices) * 1.002;
    const stepX = (canvas.width - pad * 2) / (livePrices.length - 1);
    const getY = v => canvas.height - pad - ((v - min) / (max - min)) * (canvas.height - pad * 2);

    ctx.strokeStyle = '#1e293b';
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Consolas';
    for (let i = 0; i <= 4; i++) {
        const y = pad + (i * (canvas.height - pad * 2)) / 4;
        const val = max - (i * (max - min)) / 4;
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(canvas.width - pad, y);
        ctx.stroke();
        ctx.fillText(`$${val.toFixed(0)}`, 4, y + 4);
    }

    const grad = ctx.createLinearGradient(0, pad, 0, canvas.height - pad);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.beginPath();
    livePrices.forEach((p, i) => {
        const x = pad + i * stepX;
        const y = getY(p);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(pad + (livePrices.length - 1) * stepX, canvas.height - pad);
    ctx.lineTo(pad, canvas.height - pad);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    livePrices.forEach((p, i) => {
        const x = pad + i * stepX;
        const y = getY(p);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    let started = false;
    smaLine.forEach((v, i) => {
        if (v === null) return;
        const x = pad + i * stepX;
        const y = getY(v);
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    if (hoverIndex >= 0 && hoverIndex < livePrices.length) {
        const x = pad + hoverIndex * stepX;
        const y = getY(livePrices[hoverIndex]);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.moveTo(x, pad);
        ctx.lineTo(x, canvas.height - pad);
        ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = '#fff';
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
    }
}

canvas.addEventListener('mousemove', e => {
    if (!livePrices.length) return;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    const x = (e.clientX - rect.left) * scale;
    const pad = 40;
    const stepX = (canvas.width - pad * 2) / (livePrices.length - 1);
    let idx = Math.round((x - pad) / stepX);
    idx = Math.max(0, Math.min(livePrices.length - 1, idx));
    hoverIndex = idx;
    document.getElementById('chartHoverInfo').textContent = `Шаг ${idx + 1} | Цена: $${livePrices[idx].toFixed(2)}`;
    drawLiveChart();
});

canvas.addEventListener('mouseleave', () => {
    hoverIndex = -1;
    document.getElementById('chartHoverInfo').textContent = 'Наведи курсор на график';
    drawLiveChart();
});

document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTimeframe = btn.dataset.tf;
        fetchBTCData();
    });
});

// 3. Проверка точности (Бэктест)
function runBacktest() {
    if (livePrices.length < 15) return;

    let hits = 0;
    let totalChecks = 0;
    let usd = 1000;
    let btc = 0;
    const fee = 0.001;
    const logs = [];

    for (let i = 11; i < livePrices.length - 1; i++) {
        const slice = livePrices.slice(0, i + 1);
        const sma = slice.slice(-10).reduce((a, b) => a + b, 0) / 10;
        const rsi = calcRSI(slice, 14);
        const cur = livePrices[i];
        const next = livePrices[i + 1];

        const predictUp = (cur >= sma && rsi < 68) || rsi < 35;
        const actualUp = next >= cur;

        totalChecks++;
        if (predictUp === actualUp) hits++;

        if (predictUp && usd > 0) {
            btc = (usd * (1 - fee)) / cur;
            usd = 0;
        } else if (!predictUp && btc > 0) {
            usd = (btc * cur) * (1 - fee);
            btc = 0;
        }

        const badge = predictUp === actualUp
            ? '<span style="color:#10b981">[УГАДАЛ ✓]</span>'
            : '<span style="color:#ef4444">[ОШИБКА ✗]</span>';
        logs.unshift(`${badge} Шаг ${i}: прогноз ${predictUp ? 'РОСТ ▲' : 'СПАД ▼'} | Факт: $${cur.toFixed(0)} → $${next.toFixed(0)}`);
    }

    const finalBot = usd > 0 ? usd : btc * livePrices[livePrices.length - 1];
    const holdFinal = (1000 * (1 - fee) / livePrices[11]) * livePrices[livePrices.length - 1];
    const acc = totalChecks > 0 ? Math.round((hits / totalChecks) * 100) : 0;
    latestAnalysis.accuracy = acc;

    document.getElementById('btAccuracy').textContent = `${acc}%`;
    document.getElementById('btAccuracy').style.color = acc >= 50 ? '#10b981' : '#f59e0b';
    document.getElementById('btHits').textContent = `Угадано ${hits} из ${totalChecks} шагов`;

    const wEl = document.getElementById('btWallet');
    wEl.textContent = `$${finalBot.toFixed(2)}`;
    wEl.style.color = finalBot >= 1000 ? '#10b981' : '#ef4444';

    document.getElementById('btHold').textContent = `$${holdFinal.toFixed(2)}`;
    document.getElementById('backtestLog').innerHTML = logs.join('<br>');
}

const runBacktestBtn = document.getElementById('runBacktestBtn');
if (runBacktestBtn) {
    runBacktestBtn.addEventListener('click', async () => {
        const origText = runBacktestBtn.textContent;
        runBacktestBtn.textContent = '⏳ Обновляю и пересчитываю...';
        runBacktestBtn.disabled = true;

        await fetchBTCData();
        runBacktest();

        const logBody = document.getElementById('backtestLog');
        if (logBody) {
            const nowStr = new Date().toLocaleTimeString('ru-RU');
            logBody.innerHTML = `<div style="color:#38bdf8; margin-bottom:6px;">[Обновлено в ${nowStr}] Проверка выполнена по последним ${livePrices.length} точкам графика:</div>` + logBody.innerHTML;
        }

        setTimeout(() => {
            runBacktestBtn.textContent = '✅ Готово!';
            setTimeout(() => {
                runBacktestBtn.textContent = origText;
                runBacktestBtn.disabled = false;
            }, 900);
        }, 250);
    });
}

// 4. Симулятор майнинга (SHA-256)
async function sha256(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

let isMining = false;
document.getElementById('mineBtn').addEventListener('click', async () => {
    if (isMining) return;
    isMining = true;
    const btn = document.getElementById('mineBtn');
    btn.textContent = '⏳ Идет подбор числа Nonce...';

    const data = document.getElementById('blockDataInput').value;
    const diff = parseInt(document.getElementById('difficultySelect').value);
    const targetPrefix = '0'.repeat(diff);

    const nonceEl = document.getElementById('nonceCounter');
    const hashEl = document.getElementById('hashOutput');
    const timeEl = document.getElementById('mineTimeInfo');
    timeEl.textContent = '';

    let nonce = 0;
    const startTime = performance.now();

    while (true) {
        const hash = await sha256(data + nonce);
        if (nonce % 150 === 0) {
            nonceEl.textContent = nonce.toLocaleString('ru-RU');
            hashEl.textContent = hash;
            await new Promise(r => setTimeout(r, 0));
        }
        if (hash.startsWith(targetPrefix)) {
            const elapsed = Math.round(performance.now() - startTime);
            nonceEl.textContent = nonce.toLocaleString('ru-RU');
            hashEl.textContent = hash;
            hashEl.style.color = '#10b981';
            timeEl.textContent = `✅ Блок добыт за ${elapsed} мс! Найдено решение с префиксом «${targetPrefix}».`;
            break;
        }
        nonce++;
    }

    btn.textContent = '⚡ Начать добычу блока';
    isMining = false;
});

// 5. Мини-тест
const quizQuestions = [
    {
        q: "Какое максимальное количество монет Биткоина может существовать в сети?",
        options: ["100 миллионов", "21 миллион", "Неограниченно"],
        correct: 1
    },
    {
        q: "Что происходит во время халвинга (Halving) раз в 4 года?",
        options: ["Награда майнерам за блок уменьшается вдвое", "Все транзакции становятся бесплатными", "Цена биткоина автоматически удваивается"],
        correct: 0
    },
    {
        q: "Что означает индекс RSI ниже 35 пунктов?",
        options: ["Рынок сильно перегрет", "Актив перепродан, возможен отскок вверх", "Биржа закрыта на технический перерыв"],
        correct: 1
    },
    {
        q: "Зачем майнеры перебирают миллионы чисел Nonce?",
        options: ["Чтобы взломать чужие кошельки", "Чтобы подобрать криптографический хэш блока, начинающийся с нулей", "Чтобы ускорить загрузку сайтов"],
        correct: 1
    },
    {
        q: "Зачем на графике используется скользящая средняя (SMA)?",
        options: ["Чтобы сгладить случайные скачки и увидеть основной тренд", "Чтобы скрыть реальную цену от новичков", "Для расчета комиссии банка"],
        correct: 0
    }
];

let currentQIndex = 0;
let quizScore = 0;

function renderQuiz() {
    const quizBody = document.getElementById('quizBody');
    const progressEl = document.getElementById('quizProgress');

    if (currentQIndex >= quizQuestions.length) {
        progressEl.textContent = 'Завершено';
        quizBody.innerHTML = `
            <div class="quiz-finish">
                <h4>Тест пройден: ${quizScore} из ${quizQuestions.length}!</h4>
                <p>Ты отлично разбираешься в устройстве Биткоина и технического анализа.</p>
                <button class="primary-btn" id="restartQuizBtn">Пройти заново</button>
            </div>
        `;
        document.getElementById('restartQuizBtn').addEventListener('click', () => {
            currentQIndex = 0;
            quizScore = 0;
            renderQuiz();
        });
        return;
    }

    const item = quizQuestions[currentQIndex];
    progressEl.textContent = `Вопрос ${currentQIndex + 1} из ${quizQuestions.length}`;

    quizBody.innerHTML = `
        <div class="quiz-question">${item.q}</div>
        <div class="quiz-options">
            ${item.options.map((opt, idx) => `<button class="quiz-opt-btn" data-idx="${idx}">${opt}</button>`).join('')}
        </div>
    `;

    quizBody.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const chosen = parseInt(btn.dataset.idx);
            const allBtns = quizBody.querySelectorAll('.quiz-opt-btn');
            allBtns.forEach(b => b.disabled = true);

            if (chosen === item.correct) {
                btn.classList.add('correct');
                quizScore++;
            } else {
                btn.classList.add('wrong');
                allBtns[item.correct].classList.add('correct');
            }

            setTimeout(() => {
                currentQIndex++;
                renderQuiz();
            }, 850);
        });
    });
}

// 6. Компактное окошко справки (открывается и закрывается по кнопке)
const manualModal = document.getElementById('manualModal');
const openManualBtn = document.getElementById('openManualBtn');
const closeManualBtn = document.getElementById('closeManualBtn');

if (openManualBtn && manualModal) {
    openManualBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = manualModal.classList.toggle('open');
        openManualBtn.classList.toggle('active', isOpen);
    });
}
if (closeManualBtn && manualModal) {
    closeManualBtn.addEventListener('click', () => {
        manualModal.classList.remove('open');
        if (openManualBtn) openManualBtn.classList.remove('active');
    });
}
document.addEventListener('click', (e) => {
    if (manualModal && manualModal.classList.contains('open') && !manualModal.contains(e.target) && e.target !== openManualBtn) {
        manualModal.classList.remove('open');
        if (openManualBtn) openManualBtn.classList.remove('active');
    }
});

// 7. Встроенный виртуальный ассистент
const assistantWin = document.getElementById('assistantWindow');
const assistantMsgs = document.getElementById('assistantMessages');
const assistantInput = document.getElementById('assistantInput');

document.getElementById('assistantToggle').addEventListener('click', () => {
    assistantWin.classList.toggle('open');
});
document.getElementById('assistantClose').addEventListener('click', () => {
    assistantWin.classList.remove('open');
});

function addChatMsg(text, sender) {
    const div = document.createElement('div');
    div.className = `msg ${sender}`;
    div.innerHTML = text;
    assistantMsgs.appendChild(div);
    assistantMsgs.scrollTop = assistantMsgs.scrollHeight;
}

function generateAssistantReply(rawText) {
    const q = rawText.toLowerCase();

    if (q.includes('прогноз') || q.includes('сейчас') || q.includes('курс')) {
        return `Сейчас курс BTC составляет <b>$${latestAnalysis.price.toFixed(2)}</b>. Алгоритм прогнозирует <b>${latestAnalysis.direction}</b> с вероятностью <b>${latestAnalysis.prob}%</b>, так как индекс RSI равен <b>${latestAnalysis.rsi.toFixed(1)}</b>, а средняя цена (SMA 10) находится на уровне <b>$${latestAnalysis.sma.toFixed(0)}</b>.`;
    }
    if (q.includes('пользоваться') || q.includes('сайт') || q.includes('вкладк')) {
        return `На сайте 4 раздела:<br>1. <b>Живой прогноз</b> — показывает актуальный график и вероятность роста/падения.<br>2. <b>Проверка точности</b> — проверяет, сколько раз робот угадал движение на прошлых шагах.<br>3. <b>Майнинг</b> — симулятор подбора числа Nonce.<br>4. <b>База и Квиз</b> — словарь и тест из 5 вопросов.`;
    }
    if (q.includes('rsi') || q.includes('sma') || q.includes('индикатор')) {
        return `<b>SMA 10</b> (оранжевая пунктирная линия) — это средняя цена за последние 10 шагов, она показывает общий тренд.<br><b>RSI</b> — индекс силы рынка от 0 до 100: ниже 35 означает, что монету сильно распродали и вероятен отскок вверх, а выше 68 — что рынок перегрет.`;
    }
    if (q.includes('майнинг') || q.includes('блок') || q.includes('nonce')) {
        return `В разделе <b>«Майнинг и Блокчейн»</b> введи любой текст транзакции, выбери сложность (число нулей в начале хэша) и нажми <b>«Начать добычу блока»</b>. Компьютер начнет перебирать числа Nonce, пока не найдет нужный криптографический шифр SHA-256.`;
    }
    if (q.includes('точност') || q.includes('бэктест') || q.includes('проверк')) {
        return `Во вкладке <b>«Проверка точности»</b> программа берет 50 последних шагов графика и честно проверяет саму себя: сколько раз прогноз совпал с реальностью (сейчас точность составляет <b>${latestAnalysis.accuracy}%</b>) и сколько бы заработал виртуальный депозит $1000.`;
    }
    if (q.includes('привет') || q.includes('здравствуй')) {
        return `Привет! Спрашивай о чем угодно по проекту: о текущем прогнозе, формулах RSI/SMA, симуляторе майнинга или проверке точности.`;
    }

    return `Я понял вопрос! Попробуй спросить про <b>текущий прогноз</b>, <b>RSI и SMA</b>, <b>проверку точности</b> или <b>работу майнинга</b> — я сразу разберу это на основе живых данных сайта.`;
}

function handleUserQuestion(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    addChatMsg(trimmed, 'user');
    assistantInput.value = '';
    setTimeout(() => {
        addChatMsg(generateAssistantReply(trimmed), 'bot');
    }, 250);
}

document.getElementById('assistantSend').addEventListener('click', () => {
    handleUserQuestion(assistantInput.value);
});
assistantInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleUserQuestion(assistantInput.value);
});
document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => handleUserQuestion(btn.dataset.q));
});

// Запуск
renderQuiz();
fetchBTCData();
setInterval(fetchBTCData, 5000);
(function() {
    const manualModal = document.getElementById('manualModal');
    const openBtn = document.getElementById('openManualBtn');
    const closeBtn = document.getElementById('closeManualBtn');

    if (openBtn && manualModal) {
        openBtn.onclick = function(e) {
            e.stopPropagation();
            manualModal.classList.toggle('open');
            openBtn.classList.toggle('active');
        };
    }
    if (closeBtn && manualModal) {
        closeBtn.onclick = function() {
            manualModal.classList.remove('open');
            if (openBtn) openBtn.classList.remove('active');
        };
    }
    document.addEventListener('click', function(e) {
        if (manualModal && manualModal.classList.contains('open')) {
            if (!manualModal.contains(e.target) && e.target !== openBtn) {
                manualModal.classList.remove('open');
                if (openBtn) openBtn.classList.remove('active');
            }
        }
    });
})();
// 9. ЗВУКОВОЕ ОПОВЕЩЕНИЕ О ЦЕНЕ (PRICE ALERT) + ЗАПРОС РАЗРЕШЕНИЯ БРАУЗЕРА
(function initPriceAlert() {
    const chartCard = document.querySelector('.chart-card');
    if (!chartCard) return;

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#1b2436;border:1px solid #2d3a52;border-radius:12px;padding:12px 16px;margin-bottom:18px;font-size:13px;';
    bar.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <b>🔔 Сигнал цены:</b>
            <select id="alCond" style="width:auto;padding:6px 10px;">
                <option value="above">Выше (≥)</option>
                <option value="below">Ниже (≤)</option>
            </select>
            <input type="number" id="alPrice" placeholder="Цена в $" style="width:145px;padding:6px 10px;">
            <button id="alSetBtn" style="background:#2563eb;color:#fff;border:none;padding:7px 14px;border-radius:8px;cursor:pointer;font-weight:600;">Включить</button>
            <button id="alTestBtn" style="background:#0f172a;color:#38bdf8;border:1px solid #2d3a52;padding:7px 12px;border-radius:8px;cursor:pointer;">🔊 Тест звука</button>
        </div>
        <div id="alStatus" style="color:#94a3b8;font-size:12px;">Сигнал не задан</div>
    `;
    chartCard.insertAdjacentElement('afterend', bar);

    let targetPrice = null, condition = 'above', active = false;

    function playBeep() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            [523.25, 659.25, 783.99].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.14);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.3);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(ctx.currentTime + i * 0.14);
                osc.stop(ctx.currentTime + i * 0.14 + 0.3);
            });
        } catch (e) {}
    }

    document.getElementById('alTestBtn').onclick = playBeep;

    document.getElementById('alSetBtn').onclick = async () => {
        const val = parseFloat(document.getElementById('alPrice').value);
        if (!val || val <= 0) return alert('Введи корректную цену в долларах!');

        if ('Notification' in window && Notification.permission === 'default') {
            await Notification.requestPermission();
        }

        targetPrice = val;
        condition = document.getElementById('alCond').value;
        active = true;
        document.getElementById('alStatus').innerHTML = `<span style="color:#10b981;">Активен: ждём цену ${condition === 'above' ? '≥' : '≤'} $${targetPrice}</span>`;
    };

    setInterval(() => {
        if (!active || !latestAnalysis.price) return;
        const hit = (condition === 'above' && latestAnalysis.price >= targetPrice) ||
                    (condition === 'below' && latestAnalysis.price <= targetPrice);
        if (hit) {
            active = false;
            playBeep();
            document.getElementById('alStatus').innerHTML = `<span style="color:#f59e0b;">🔔 Сработал! Цена достигла $${latestAnalysis.price.toFixed(2)}</span>`;
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('BTC UNIVERSE: Сигнал цены!', { body: `Курс BTC достиг $${latestAnalysis.price.toFixed(2)}` });
            }
        }
    }, 2000);
})();

// 10. СИСТЕМА АКТИВАЦИИ ПО КЛЮЧУ (SHA-256) — ЗАКРЫТЫЙ РЕЖИМ
(function initLicenseGate() {
    // Хранятся только криптографические хэши SHA-256 от 5 уникальных ключей
    const allowedHashes = [
        "5b4fcb655ce4ea08f7934d889c0ccc10cd4c2635812c74326f61927c542bb0cb",
        "f03d0788ebcaee59f283924cf2bcd2f06d09cb5458be2f845f9dbdc417026999",
        "222cbfce602ee86429924d3163d19c3ca9232056a3107e078aa515f179b53655",
        "6c68793b429d13f494b96b8e86c4a9611e0d039a7dcb1db1a0839f749f4fcd1c",
        "a41b83fe4344c12a1c0c7473fa7a98918b7d414bdd7c65f212093134c7ecfe63"
    ];


    async function getKeyHash(str) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str.trim().toUpperCase()));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    const overlay = document.createElement('div');
    overlay.id = 'licenseOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(9,14,26,0.94);backdrop-filter:blur(12px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.innerHTML = `
        <div style="background:#111827;border:1px solid #2d3a52;border-radius:16px;max-width:430px;width:100%;padding:28px;box-shadow:0 25px 60px rgba(0,0,0,0.85);text-align:center;">
            <div style="width:52px;height:52px;background:linear-gradient(135deg,#f59e0b,#ea580c);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#fff;margin:0 auto 14px auto;">🔐</div>
            <h2 style="margin:0 0 6px 0;font-size:21px;color:#f8fafc;">Доступ к BTC UNIVERSE PRO</h2>
            <p style="margin:0 0 18px 0;font-size:13px;color:#94a3b8;line-height:1.5;">Введите персональный лицензионный ключ для разблокировки терминала.</p>

            <input type="text" id="licenseKeyInput" placeholder="XXXX-XXXX-XXXX" style="width:100%;padding:12px 14px;background:#090e1a;border:1px solid #38bdf8;border-radius:10px;color:#fff;font-size:15px;text-align:center;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:14px;">

            <label style="display:flex;align-items:flex-start;gap:10px;text-align:left;font-size:11.5px;color:#94a3b8;line-height:1.45;margin-bottom:16px;cursor:pointer;background:#1b2436;padding:10px 12px;border-radius:8px;border:1px solid #2d3a52;">
                <input type="checkbox" id="legalAgreeCheck" style="width:auto;margin-top:2px;accent-color:#10b981;">
                <span>Я принимаю условия использования: сервис носит исключительно информационно-образовательный характер и <b>не является индивидуальной инвестиционной рекомендацией (ИИР)</b>.</span>
            </label>

            <button id="activateLicenseBtn" style="width:100%;padding:12px;background:linear-gradient(135deg,#2563eb,#38bdf8);border:none;border-radius:10px;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">Активировать доступ</button>
            <div id="licenseError" style="color:#ef4444;font-size:12px;margin-top:10px;min-height:16px;"></div>
        </div>
    `;
    document.body.appendChild(overlay);

    function unlockApp(hash) {
        localStorage.setItem('btc_universe_license', hash);
        overlay.style.display = 'none';

        const headerRight = document.querySelector('.header-right');
        if (headerRight && !document.getElementById('proBadgeBox')) {
            const badge = document.createElement('div');
            badge.id = 'proBadgeBox';
            badge.style.cssText = 'display:flex;align-items:center;gap:6px;background:rgba(245,158,11,0.15);border:1px solid rgba(245,158,11,0.45);color:#fbbf24;padding:6px 10px;border-radius:20px;font-size:11.5px;font-weight:700;';
            badge.innerHTML = `👑 PRO <button id="logoutLicenseBtn" title="Заблокировать" style="background:transparent;border:none;color:#94a3b8;cursor:pointer;font-size:11px;padding:0 2px;">✕</button>`;
            headerRight.prepend(badge);

            document.getElementById('logoutLicenseBtn').onclick = () => {
                localStorage.removeItem('btc_universe_license');
                location.reload();
            };
        }
    }

    const saved = localStorage.getItem('btc_universe_license');
    if (saved && allowedHashes.includes(saved)) {
        unlockApp(saved);
    }

    document.getElementById('activateLicenseBtn').onclick = async () => {
        const rawKey = document.getElementById('licenseKeyInput').value;
        const agreed = document.getElementById('legalAgreeCheck').checked;
        const errEl = document.getElementById('licenseError');

        if (!agreed) {
            errEl.textContent = 'Необходимо подтвердить согласие с правилами сервиса.';
            return;
        }
        const h = await getKeyHash(rawKey);
        if (allowedHashes.includes(h)) {
            errEl.textContent = '';
            unlockApp(h);
        } else {
            errEl.textContent = 'Неверный ключ активации.';
        }
    };
})();

// 11. ГАРАНТИРОВАННАЯ РАБОТА ОКНА СПРАВКИ
(function fixManualModal() {
    const btn = document.getElementById('openManualBtn');
    const modal = document.getElementById('manualModal');
    const close = document.getElementById('closeManualBtn');

    if (!btn || !modal) return;

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = modal.style.display === 'block' || modal.classList.contains('open');
        if (isOpen) {
            modal.classList.remove('open');
            modal.style.display = 'none';
        } else {
            modal.classList.add('open');
            modal.style.display = 'block';
        }
    });

    if (close) {
        close.addEventListener('click', () => {
            modal.classList.remove('open');
            modal.style.display = 'none';
        });
    }
})();

// ОЖИВЛЕНИЕ КНОПКИ «📥 СКАЧАТЬ ОТЧЁТ»
(function initDownloadReport() {
    const dlBtn = document.getElementById('downloadReportBtn');
    if (!dlBtn) return;

    dlBtn.addEventListener('click', () => {
        const now = new Date();
        const dateStr = now.toLocaleDateString('ru-RU');
        const timeStr = now.toLocaleTimeString('ru-RU');

        const price = (typeof latestAnalysis !== 'undefined' && latestAnalysis.price)
            ? '$' + latestAnalysis.price.toFixed(2)
            : document.getElementById('livePrice').textContent;
        const direction = (typeof latestAnalysis !== 'undefined' && latestAnalysis.direction)
            ? latestAnalysis.direction : '—';
        const prob = (typeof latestAnalysis !== 'undefined' && latestAnalysis.prob)
            ? latestAnalysis.prob + '%' : '—';
        const rsi = (typeof latestAnalysis !== 'undefined' && latestAnalysis.rsi)
            ? latestAnalysis.rsi.toFixed(1) : '—';
        const sma = (typeof latestAnalysis !== 'undefined' && latestAnalysis.sma)
            ? '$' + latestAnalysis.sma.toFixed(2) : '—';

        const acc = document.getElementById('btAccuracy')?.textContent || '—';
        const hits = document.getElementById('btHits')?.textContent || '—';
        const wallet = document.getElementById('btWallet')?.textContent || '—';
        const hold = document.getElementById('btHold')?.textContent || '—';
        const rawLog = (document.getElementById('backtestLog')?.innerText || '').trim();

        const reportText = [
            '========================================================',
            '       BTC UNIVERSE PRO — ПРОТОКОЛ ТЕСТИРОВАНИЯ         ',
            '========================================================',
            `Дата и время формирования: ${dateStr} ${timeStr}`,
            `Таймфрейм графика: ${typeof currentTimeframe !== 'undefined' ? currentTimeframe : '1m'}`,
            '',
            '--- ТЕКУЩИЕ ПОКАЗАТЕЛИ РЫНКА ---',
            `Курс Bitcoin (BTC/USD): ${price}`,
            `Прогноз алгоритма:      ${direction} (вероятность ${prob})`,
            `Скользящая средняя SMA: ${sma}`,
            `Индекс силы рынка RSI:  ${rsi}`,
            '',
            '--- РЕЗУЛЬТАТЫ САМОПРОВЕРКИ (БЭКТЕСТ) ---',
            `Точность прогнозов:     ${acc} (${hits})`,
            `Виртуальный счет робота:${wallet} (старт $1000, комиссия 0.1%)`,
            `Обычная покупка (Hold): ${hold}`,
            '',
            '--- ПОШАГОВЫЙ ЖУРНАЛ ПРОВЕРКИ ---',
            rawLog || 'Журнал пуст',
            '========================================================'
        ].join('\n');

        const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `btc_report_${now.toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    });
})();

