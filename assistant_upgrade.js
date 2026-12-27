// =========================================================================
// BTC UNIVERSE PRO — УМНЫЙ АССИСТЕНТ + ОГРАНИЧИТЕЛЬ ТЕМ + СКАЧИВАНИЕ ОТЧЁТА
// =========================================================================
(function initFullAssistantAndReport() {
    const oldSend = document.getElementById('assistantSend');
    const oldInput = document.getElementById('assistantInput');
    const msgsBox = document.getElementById('assistantMessages');
    if (!oldSend || !oldInput || !msgsBox) return;

    const sendBtn = oldSend.cloneNode(true);
    oldSend.parentNode.replaceChild(sendBtn, oldSend);
    const inputEl = oldInput.cloneNode(true);
    oldInput.parentNode.replaceChild(inputEl, oldInput);

    let lastTopic = null;

    const knowledgeBase = {
        bitcoin: {
            keys: ['биткоин', 'bitcoin', 'btc', 'биткойн'],
            def: '<b>Биткоин (BTC)</b> — первая децентрализованная криптовалюта, созданная в 2009 году под псевдонимом Сатоши Накамото. Её курс не контролируется банками или государствами.',
            why: 'Биткоин используют для независимых переводов по всему миру без посредников и как цифровое средство сбережения благодаря строгому лимиту в 21 миллион монет.',
            pros: '<b>Плюсы:</b> защита от инфляции (лимит 21 млн), прозрачность сети, невозможность подделки.<br><b>Минусы:</b> высокая волатильность и риск потери доступа при утере ключей.'
        },
        ethereum: {
            keys: ['эфир', 'ethereum', 'eth', 'эфириум'],
            def: '<b>Ethereum (ETH)</b> — вторая по величине криптовалюта и платформа для смарт-контрактов (умных программных договоров), созданная Виталиком Бутериным в 2015 году.',
            why: 'На базе Ethereum работают децентрализованные финансы (DeFi), токены и цифровые приложения.',
            pros: '<b>Плюсы:</b> мощная экосистема и смарт-контракты.<br><b>Минусы:</b> высокие комиссии при пиковой нагрузке на сеть.'
        },
        usdt: {
            keys: ['usdt', 'стейблкоин', 'tether', 'тезер', 'юсдт'],
            def: '<b>Стейблкоин (например, USDT)</b> — криптовалюта, курс которой жёстко привязан к доллару США (1 USDT ≈ 1 $).',
            why: 'Используется трейдерами, чтобы зафиксировать результат и переждать падение рынка без вывода денег в банк.',
            pros: '<b>Плюсы:</b> стабильный курс 1:1 к доллару и быстрые переводы.<br><b>Минусы:</b> зависит от компании-эмитента, хранящей резервы.'
        },
        blockchain: {
            keys: ['блокчейн', 'blockchain', 'цепочка блоков'],
            def: '<b>Блокчейн</b> — непрерывная цепочка блоков с записями о транзакциях, которая одновременно хранится на тысячах компьютеров по всему миру.',
            why: 'Гарантирует, что никто не сможет тайно переписать историю переводов или подделать баланс в прошлом.',
            pros: '<b>Плюсы:</b> высочайшая надёжность и прозрачность.<br><b>Минусы:</b> нельзя отменить ошибочно отправленный перевод.'
        },
        mining: {
            keys: ['майнинг', 'mining', 'майнер', 'nonce', 'добыча'],
            def: '<b>Майнинг</b> — процесс подтверждения транзакций и создания новых блоков с помощью вычисления криптографического хэша SHA-256 (перебора числа Nonce).',
            why: 'Майнеры защищают сеть от атак и получают за каждый найденный блок награду в новых монетах.',
            pros: '<b>Плюсы:</b> полная децентрализация защиты сети.<br><b>Минусы:</b> требует дорогого оборудования (ASIC) и большого расхода энергии.'
        },
        halving: {
            keys: ['халвинг', 'halving'],
            def: '<b>Халвинг</b> — заложенное в коде Биткоина сокращение награды майнерам ровно в 2 раза каждые 210 000 блоков (примерно раз в 4 года).',
            why: 'Халвинг замедляет выпуск новых монет и создаёт дефицит предложения.',
            pros: '<b>Плюсы:</b> сдерживает инфляцию монеты.<br><b>Минусы:</b> временно снижает доходность майнеров.'
        },
        indicators: {
            keys: ['rsi', 'sma', 'индикатор', 'скользящ', 'средняя', 'перекуплен', 'перепродан'],
            def: '<b>SMA 10</b> (оранжевая линия) — средняя цена за 10 шагов, показывающая направление тренда.<br><b>RSI 14</b> — индекс силы рынка от 0 до 100: ниже 35 означает перепроданность (шанс отскока вверх), выше 68 — перегрев рынка.',
            why: 'Индикаторы помогают убрать рыночный шум и оценить вероятность движения цены математически, а не наугад.',
            pros: '<b>Плюсы:</b> чёткие математические критерии без эмоций.<br><b>Минусы:</b> опираются на прошлые цены и не видят внезапных новостей.'
        },
        inflation: {
            keys: ['инфляц', 'обесцениван'],
            def: '<b>Инфляция</b> — устойчивый рост общего уровня цен на товары и услуги, при котором покупательная способность обычных денег со временем снижается.',
            why: 'Понимание инфляции важно для сохранения сбережений и сравнения обычных валют с активами с ограниченной эмиссией.',
            pros: 'Умеренная инфляция стимулирует экономику, но высокая быстро обесценивает накопления.'
        },
        satoshi: {
            keys: ['сатоши', 'накамото', 'satoshi', 'создатель биткоин'],
            def: '<b>Сатоши Накамото</b> — псевдоним разработчика (или группы), опубликовавшего в 2008 году описание протокола Биткоин и запустившего сеть в 2009 году.',
            why: 'На его кошельках хранится около 1 миллиона BTC, которые ни разу не приходили в движение с 2010 года.',
            pros: 'Анонимность создателя сделала Биткоин независимым от любого лидера.'
        }
    };

    const badWords = ['дурак', 'идиот', 'тупой', 'блять', 'сука', 'хуй', 'пизд', 'ебан', 'нахуй', 'дебил', 'лох'];
    const offTopicWords = [
        'погод', 'температур', 'дожд', 'снег', 'ветер', 'градус',
        'фильм', 'кино', 'сериал', 'мультик', 'игр', 'майнкрафт', 'дота', 'кс',
        'рецепт', 'еда', 'приготовить', 'борщ', 'пицц',
        'футбол', 'хоккей', 'спорт', 'матч', 'музык', 'песн', 'анекдот', 'сказк'
    ];
    const helpTriggers = [
        'на какие вопросы', 'какие вопросы', 'чем можешь', 'чем ты можешь',
        'твой функционал', 'твои возможности', 'что спросить', 'умеешь', 'помочь', 'функции', 'кто ты'
    ];

    function appendMsg(html, type) {
        const div = document.createElement('div');
        div.className = 'msg ' + type;
        div.innerHTML = html;
        msgsBox.appendChild(div);
        msgsBox.scrollTop = msgsBox.scrollHeight;
        return div;
    }

    function searchWikiClean(query) {
        return new Promise((resolve) => {
            const cleanQ = query
                .replace(/^(что такое|кто такой|кто такая|что за|расскажи про|объясни|определение|значение слова|википедия)\s+/i, '')
                .replace(/[?!.,]+$/g, '')
                .trim();

            if (cleanQ.length < 3) return resolve(null);

            const cbName = 'wikiCb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
            const script = document.createElement('script');
            const timer = setTimeout(() => {
                delete window[cbName];
                script.remove();
                resolve(null);
            }, 4000);

            window[cbName] = function(data) {
                clearTimeout(timer);
                delete window[cbName];
                script.remove();
                try {
                    const pages = data.query.pages;
                    const pageId = Object.keys(pages)[0];
                    if (pageId === '-1') return resolve(null);
                    const page = pages[pageId];
                    const extract = (page.extract || '').trim();
                    if (!extract) return resolve(null);

                    const lower = extract.toLowerCase();
                    if (lower.includes('мультфильм') || lower.includes('художественный фильм') ||
                        lower.includes('телесериал') || lower.includes('компьютерная игра') ||
                        lower.includes('сингл') || lower.includes('альбом группы')) {
                        return resolve(null);
                    }

                    const shortText = extract.split('\n')[0].slice(0, 480);
                    resolve('<b>' + page.title + ':</b> ' + shortText + (extract.length > 480 ? '...' : ''));
                } catch (e) {
                    resolve(null);
                }
            };

            script.src = 'https://ru.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro&explaintext&redirects=1&titles=' + encodeURIComponent(cleanQ) + '&callback=' + cbName;
            document.body.appendChild(script);
        });
    }

    async function processSmartReply(raw) {
        const q = raw.toLowerCase().trim();

        if (badWords.some(w => q.includes(w))) {
            return 'Давай общаться уважительно. Я готов помочь с анализом рынка, формулами, криптографией или учебными вопросами.';
        }

        if (offTopicWords.some(w => q.includes(w))) {
            return 'Я специализированный помощник терминала <b>BTC UNIVERSE PRO</b> и не отвечаю на отвлечённые темы (погода, игры, фильмы, рецепты).<br>Спроси меня про <b>курс и прогноз BTC</b>, <b>индикаторы RSI/SMA</b>, <b>майнинг</b> или задай <b>математический пример</b>.';
        }

        if (helpTriggers.some(t => q.includes(t))) {
            return 'Я отвечаю на вопросы по <b>4 направлениям</b>:<br>' +
                '1. <b>Анализ рынка:</b> текущий курс BTC, прогноз, индикаторы RSI и SMA.<br>' +
                '2. <b>Криптография и IT:</b> блокчейн, майнинг, хэш SHA-256, халвинг, кошельки и научные термины.<br>' +
                '3. <b>Расчёты:</b> конвертация BTC ↔ USD, проценты и математические примеры.<br>' +
                '4. <b>Работа сайта:</b> как пользоваться проверкой точности, сигналом цены и симулятором.';
        }

        if (/^(привет|здравствуй|хай|ку|добрый день|добрый вечер|приветствую)[!.,?]*$/i.test(q)) {
            return 'Привет! Я ИИ-ассистент <b>BTC UNIVERSE PRO</b>. Могу разобрать текущий прогноз, решить пример, объяснить термины или найти справку по науке, IT и экономике.';
        }
        if (q.includes('как дела') || q.includes('как ты')) {
            return 'Отлично! Слежу за курсом Биткоина в реальном времени и готов ответить на твой вопрос.';
        }
        if (q.includes('спасибо') || q.includes('благодарю')) {
            return 'Всегда рад помочь! Обращайся, если появятся новые вопросы.';
        }
        if (q.includes('кто я') || q.includes('знаешь меня')) {
            return 'Ты — автор и разработчик проекта <b>BTC UNIVERSE PRO</b>!';
        }

        if (q.includes('прогноз') || q.includes('сейчас') || q.includes('курс') || q.includes('график')) {
            if (typeof latestAnalysis === 'undefined' || !latestAnalysis.price) {
                return 'Данные с биржи ещё загружаются, подожди пару секунд и спроси снова.';
            }
            return 'Сейчас курс BTC равен <b>$' + latestAnalysis.price.toFixed(2) + '</b>.<br>' +
                   'Прогноз алгоритма: <b>' + latestAnalysis.direction + '</b> (вероятность <b>' + latestAnalysis.prob + '%</b>).<br>' +
                   'Показатели: <b>RSI = ' + latestAnalysis.rsi.toFixed(1) + '</b>, средняя цена <b>SMA 10 = $' + latestAnalysis.sma.toFixed(0) + '</b>, точность на истории: <b>' + latestAnalysis.accuracy + '%</b>.';
        }

        if (q.includes('пользоваться') || q.includes('вкладк') || q.includes('сигнал')) {
            return 'На сайте 4 раздела: <b>Живой прогноз</b> (график + звуковой сигнал цены под ним), <b>Проверка точности</b> (тест стратегии на истории и скачивание отчёта), <b>Майнинг</b> (подбор хэша SHA-256) и <b>База и Квиз</b>.';
        }

        const usdToBtc = q.match(/(\d+(?:[.,]\d+)?)\s*(?:\$|доллар|usd)/);
        if (usdToBtc && (q.includes('btc') || q.includes('биткоин') || q.includes('сколько'))) {
            const usd = parseFloat(usdToBtc[1].replace(',', '.'));
            const rate = (typeof latestAnalysis !== 'undefined' && latestAnalysis.price) ? latestAnalysis.price : 85000;
            return 'По текущему курсу ($' + rate.toFixed(2) + ') сумма <b>$' + usd + '</b> равна <b>' + (usd / rate).toFixed(6) + ' BTC</b>.';
        }

        const btcToUsd = q.match(/(\d+(?:[.,]\d+)?)\s*(?:btc|биткоин)/);
        if (btcToUsd && (q.includes('$') || q.includes('доллар') || q.includes('стоит') || q.includes('сколько'))) {
            const amt = parseFloat(btcToUsd[1].replace(',', '.'));
            const rate = (typeof latestAnalysis !== 'undefined' && latestAnalysis.price) ? latestAnalysis.price : 85000;
            return 'По текущему курсу <b>' + amt + ' BTC</b> стоит <b>$' + (amt * rate).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</b>.';
        }

        const pctMatch = q.match(/(\d+(?:[.,]\d+)?)\s*%\s*от\s*(\d+(?:[.,]\d+)?)/);
        if (pctMatch) {
            const p = parseFloat(pctMatch[1].replace(',', '.'));
            const num = parseFloat(pctMatch[2].replace(',', '.'));
            return '<b>' + p + '%</b> от <b>' + num + '</b> = <b>' + ((p / 100) * num).toFixed(2) + '</b>.';
        }

        const mathClean = q.replace(/^(посчитай|вычисли|сколько будет|реши)\s*/i, '').replace(/,/g, '.').trim();
        if (/^[0-9+\-*/().\s]+$/.test(mathClean) && /[+\-*/]/.test(mathClean)) {
            try {
                const res = Function('"use strict"; return (' + mathClean + ')')();
                if (typeof res === 'number' && isFinite(res)) {
                    return 'Результат: <b>' + mathClean + ' = ' + Number(res.toFixed(4)) + '</b>';
                }
            } catch (e) {}
        }

        for (const [topicKey, item] of Object.entries(knowledgeBase)) {
            if (item.keys.some(k => q.includes(k))) {
                lastTopic = topicKey;
                if (q.includes('зачем') || q.includes('для чего') || q.includes('нужен') || q.includes('нужна')) return item.why;
                if (q.includes('плюс') || q.includes('минус') || q.includes('риск') || q.includes('недостат')) return item.pros;
                return item.def;
            }
        }

        if (lastTopic && knowledgeBase[lastTopic]) {
            if (q.includes('зачем') || q.includes('для чего') || q.includes('нужен') || q.includes('нужна') || q.includes('смысл')) {
                return knowledgeBase[lastTopic].why;
            }
            if (q.includes('плюс') || q.includes('минус') || q.includes('риск') || q.includes('преимуществ')) {
                return knowledgeBase[lastTopic].pros;
            }
        }

        const wikiResult = await searchWikiClean(raw);
        if (wikiResult) return wikiResult;

        return 'Точного ответа по этой формулировке я не нашёл. Спроси меня про <b>курс и прогноз BTC</b>, <b>индикаторы RSI/SMA</b>, <b>майнинг</b> или задай термин (например: <i>«Что такое криптография»</i>).';
    }

    async function submitQuestion(text) {
        const clean = text.trim();
        if (!clean) return;
        appendMsg(clean, 'user');
        inputEl.value = '';
        const typing = appendMsg('<i>Думаю...</i>', 'bot');
        const reply = await processSmartReply(clean);
        typing.innerHTML = reply;
        msgsBox.scrollTop = msgsBox.scrollHeight;
    }

    sendBtn.addEventListener('click', () => submitQuestion(inputEl.value));
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitQuestion(inputEl.value);
    });
    document.querySelectorAll('.chip-btn').forEach(btn => {
        const newChip = btn.cloneNode(true);
        btn.parentNode.replaceChild(newChip, btn);
        newChip.addEventListener('click', () => submitQuestion(newChip.dataset.q));
    });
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

// ПОДДЕРЖКА ФАКТОРИАЛА (5!) И СТЕПЕНЕЙ (2^10) В ПОМОЩНИКЕ
(function addAdvancedMath() {
    const sendBtn = document.getElementById('assistantSend');
    const inputEl = document.getElementById('assistantInput');
    const msgsBox = document.getElementById('assistantMessages');
    if (!sendBtn || !inputEl || !msgsBox) return;

    function checkFactorialOrPower(e) {
        const raw = inputEl.value.trim();
        const q = raw.toLowerCase().replace(/^(посчитай|вычисли|сколько будет|реши)\s*/i, '').trim();

        // Проверка факториала (например: 5! или 10!)
        const factMatch = q.match(/^(\d+)\s*!$/);
        if (factMatch) {
            e.stopImmediatePropagation();
            e.preventDefault();

            const n = parseInt(factMatch[1], 10);
            let reply = '';
            if (n > 170) {
                reply = 'Число слишком большое для стандартного расчёта (максимум <b>170!</b>).';
            } else {
                let res = 1;
                for (let i = 2; i <= n; i++) res *= i;
                reply = `Факториал <b>${n}!</b> = <b>${res.toLocaleString('ru-RU')}</b>`;
            }

            const uDiv = document.createElement('div');
            uDiv.className = 'msg user';
            uDiv.textContent = raw;
            msgsBox.appendChild(uDiv);
            inputEl.value = '';

            const bDiv = document.createElement('div');
            bDiv.className = 'msg bot';
            bDiv.innerHTML = reply;
            msgsBox.appendChild(bDiv);
            msgsBox.scrollTop = msgsBox.scrollHeight;
            return;
        }

        // Проверка степени (например: 2^10)
        const powMatch = q.match(/^(\d+(?:[.,]\d+)?)\s*\^\s*(\d+(?:[.,]\d+)?)$/);
        if (powMatch) {
            e.stopImmediatePropagation();
            e.preventDefault();

            const base = parseFloat(powMatch[1].replace(',', '.'));
            const exp = parseFloat(powMatch[2].replace(',', '.'));
            const res = Math.pow(base, exp);

            const uDiv = document.createElement('div');
            uDiv.className = 'msg user';
            uDiv.textContent = raw;
            msgsBox.appendChild(uDiv);
            inputEl.value = '';

            const bDiv = document.createElement('div');
            bDiv.className = 'msg bot';
            bDiv.innerHTML = `Результат: <b>${base}<sup>${exp}</sup> = ${res.toLocaleString('ru-RU')}</b>`;
            msgsBox.appendChild(bDiv);
            msgsBox.scrollTop = msgsBox.scrollHeight;
        }
    }

    sendBtn.addEventListener('click', checkFactorialOrPower, true);
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') checkFactorialOrPower(e);
    }, true);
})();

