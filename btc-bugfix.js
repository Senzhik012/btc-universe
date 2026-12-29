// =========================================================================
// BTC UNIVERSE PRO — ФИНАЛЬНЫЙ ПАТЧ ИСПРАВЛЕНИЯ БАГОВ
// =========================================================================
window.addEventListener('load', () => {
    // 1. ИСПРАВЛЕНИЕ КУРСА USD -> RUB ДЛЯ СВЕЧНОГО ГРАФИКА
    if (window.BTC_Core) {
        BTC_Core.getUsdToRub = async function () {
            const urls = [
                'https://cbr-xml-daily.ru',
                'https://er-api.com'
            ];
            try {
                return await this.fetchWithFallback(urls, 'cache_usd_rub', (json, url) => {
                    return url.includes('cbr-xml-daily') ? json.Valute.USD.Value : json.rates.RUB;
                });
            } catch (e) {
                const fallbackRub = (window.BTC_ToolsTab && BTC_ToolsTab.rates?.RUB) || 90;
                return { data: fallbackRub, source: 'fallback' };
            }
        };
    }

    // 2. ЕДИНЫЙ ЧИСТЫЙ ОБРАБОТЧИК ОКНА «? СПРАВКА» (БЕЗ ДУБЛЕЙ)
    const oldHelpBtn = document.getElementById('openManualBtn');
    const manualModal = document.getElementById('manualModal');
    const oldCloseBtn = document.getElementById('closeManualBtn');

    if (oldHelpBtn && manualModal) {
        const cleanHelpBtn = oldHelpBtn.cloneNode(true);
        oldHelpBtn.parentNode.replaceChild(cleanHelpBtn, oldHelpBtn);

        cleanHelpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = manualModal.classList.toggle('open');
            manualModal.style.display = isOpen ? 'block' : 'none';
            cleanHelpBtn.classList.toggle('active', isOpen);
        });

        if (oldCloseBtn) {
            const cleanCloseBtn = oldCloseBtn.cloneNode(true);
            oldCloseBtn.parentNode.replaceChild(cleanCloseBtn, oldCloseBtn);
            cleanCloseBtn.addEventListener('click', () => {
                manualModal.classList.remove('open');
                manualModal.style.display = 'none';
                cleanHelpBtn.classList.remove('active');
            });
        }

        document.addEventListener('click', (e) => {
            if (manualModal.classList.contains('open') &&
                !manualModal.contains(e.target) &&
                e.target !== cleanHelpBtn) {
                manualModal.classList.remove('open');
                manualModal.style.display = 'none';
                cleanHelpBtn.classList.remove('active');
            }
        });
    }

    // 3. ИСПРАВЛЕННОЕ СКАЧИВАНИЕ ПОЛНОГО ОТЧЁТА (С РЕАЛЬНЫМ БАЛАНСОМ)
    const oldDlBtn = document.getElementById('downloadReportBtn');
    if (oldDlBtn) {
        const cleanDlBtn = oldDlBtn.cloneNode(true);
        oldDlBtn.parentNode.replaceChild(cleanDlBtn, oldDlBtn);

        cleanDlBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const now = new Date();
            const price = (typeof latestAnalysis !== 'undefined' && latestAnalysis.price)
                ? '$' + latestAnalysis.price.toFixed(2)
                : (document.getElementById('livePrice')?.textContent || '—');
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
            const wallet = document.getElementById('btWallet')?.textContent || '$1000.00';
            const hold = document.getElementById('btHold')?.textContent || '$1000.00';
            const rawLog = (document.getElementById('backtestLog')?.innerText || '').trim();

            const reportText = [
                '========================================================',
                '       BTC UNIVERSE PRO — ПРОТОКОЛ ТЕСТИРОВАНИЯ         ',
                '========================================================',
                `Дата и время формирования: ${now.toLocaleDateString('ru-RU')} ${now.toLocaleTimeString('ru-RU')}`,
                `Таймфрейм графика: ${typeof currentTimeframe !== 'undefined' ? currentTimeframe : '1m'}`,
                '',
                '--- ТЕКУЩИЕ ПОКАЗАТЕЛИ РЫНКА ---',
                `Курс Bitcoin (BTC/USD):  ${price}`,
                `Прогноз алгоритма:       ${direction} (вероятность ${prob})`,
                `Скользящая средняя SMA:  ${sma}`,
                `Индекс силы рынка RSI:   ${rsi}`,
                '',
                '--- РЕЗУЛЬТАТЫ САМОПРОВЕРКИ (БЭКТЕСТ) ---',
                `Точность прогнозов:      ${acc} (${hits})`,
                `Виртуальный счет робота: ${wallet} (старт $1000, комиссия 0.1%)`,
                `Обычная покупка (Hold):  ${hold}`,
                '',
                '--- ПОШАГОВЫЙ ЖУРНАЛ ПРОВЕРКИ ---',
                rawLog || 'Журнал пуст',
                '========================================================'
            ].join('\n');

            const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `BTC_Report_${now.toISOString().slice(0, 10)}.txt`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        });
    }
});
