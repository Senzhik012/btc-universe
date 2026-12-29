const BTC_ToolsTab = {
  btcUsd: parseFloat(localStorage.getItem('last_known_btc_usd')) || 0,
  rates: JSON.parse(localStorage.getItem('cache_world_rates_v2') || 'null') || {
    USD: 1, RUB: 90, EUR: 0.92, CNY: 7.25, KZT: 495, BYN: 3.25, GBP: 0.79, AED: 3.67
  },

  init() {
    if (document.getElementById('tab-tools-btn')) return;
    const tabsBar = document.querySelector('.tabs-nav') || document.querySelector('.tab-btn')?.parentNode;
    const mainContainer = document.querySelector('.tab-content')?.parentNode;
    if (!tabsBar || !mainContainer) return;

    const btn = document.createElement('button');
    btn.id = 'tab-tools-btn';
    btn.className = 'tab-btn';
    btn.textContent = '🧮 Инструменты';
    tabsBar.appendChild(btn);

    const pane = document.createElement('div');
    pane.id = 'toolsTabPane';
    pane.className = 'tab-content';
    pane.style.display = 'none';
    pane.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;margin-top:10px;">
        <div style="padding:18px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;">
          <h3 style="margin:0 0 6px;font-size:16px;color:#38bdf8;">💱 Мультивалютный конвертер (9 валют)</h3>
          <p style="margin:0 0 12px;font-size:12px;color:#94a3b8;">Введи сумму в любую валюту — остальные 8 пересчитаются мгновенно.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div style="grid-column:span 2;">
              <label style="font-size:11.5px;color:#38bdf8;font-weight:600;display:block;margin-bottom:3px;">🟠 Bitcoin (BTC)</label>
              <input id="conv-btc" type="number" step="any" value="1" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #38bdf8;border-radius:8px;color:#fff;font-weight:700;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇺🇸 Доллар (USD $)</label>
              <input id="conv-usd" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇪🇺 Евро (EUR €)</label>
              <input id="conv-eur" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇷🇺 Рубль (RUB ₽)</label>
              <input id="conv-rub" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇰🇿 Тенге (KZT ₸)</label>
              <input id="conv-kzt" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇧🇾 Бел. рубль (BYN Br)</label>
              <input id="conv-byn" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇬🇧 Фунт (GBP £)</label>
              <input id="conv-gbp" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇨🇳 Юань (CNY ¥)</label>
              <input id="conv-cny" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">🇦🇪 Дирхам (AED)</label>
              <input id="conv-aed" type="number" step="any" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
          </div>
          <div id="conv-rate-info" style="margin-top:10px;font-size:11.5px;color:#38bdf8;">Курс: загрузка...</div>
        </div>

        <div style="padding:18px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;">
          <h3 style="margin:0 0 6px;font-size:16px;color:#38bdf8;">💰 Калькулятор сделки (PnL)</h3>
          <p style="margin:0 0 12px;font-size:12px;color:#94a3b8;">Расчёт профита или убытка по точкам входа и выхода.</p>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">Сумма вложения ($)</label>
              <input id="pnl-invest" type="number" value="1000" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:3px;">
                <label style="font-size:11.5px;color:#94a3b8;">Цена покупки ($)</label>
                <button id="pnl-now-btn" style="background:none;border:none;color:#38bdf8;font-size:11px;cursor:pointer;padding:0;">Подставить текущую</button>
              </div>
              <input id="pnl-entry" type="number" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
            <div>
              <label style="font-size:11.5px;color:#94a3b8;display:block;margin-bottom:3px;">Цена продажи ($)</label>
              <input id="pnl-exit" type="number" style="width:100%;box-sizing:border-box;padding:8px 10px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;">
            </div>
          </div>
          <div id="pnl-output" style="margin-top:12px;padding:10px;background:#111827;border-radius:8px;font-size:14px;font-weight:700;color:#10b981;">+$0.00 (0%)</div>
        </div>
      </div>

      <div id="btc-stats-section" style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
        <div style="padding:18px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;">
          <h3 style="margin:0 0 10px;font-size:16px;color:#38bdf8;">📊 Статистика и волатильность BTC</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;">
            <div style="background:#111827;padding:8px;border-radius:8px;">Пик: <b id="stat-high" style="color:#10b981;">--</b></div>
            <div style="background:#111827;padding:8px;border-radius:8px;">Дно: <b id="stat-low" style="color:#ef4444;">--</b></div>
            <div style="background:#111827;padding:8px;border-radius:8px;">Размах: <b id="stat-range">--</b></div>
            <div style="background:#111827;padding:8px;border-radius:8px;">Волатильность: <b id="stat-vol" style="color:#f59e0b;">--</b></div>
          </div>
        </div>
        <div style="padding:18px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;">
          <h3 style="margin:0 0 10px;font-size:16px;color:#38bdf8;">⚖️ Сравнение: BTC vs ETH vs Золото</h3>
          <div id="compare-list" style="display:flex;flex-direction:column;gap:8px;font-size:13px;">Загрузка котировок...</div>
        </div>
      </div>
    `;
    mainContainer.appendChild(pane);
    btn.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(p => { p.classList.remove('active'); p.style.display = 'none'; });
      btn.classList.add('active');
      pane.classList.add('active');
      pane.style.display = 'block';
      this.syncRates();
      this.updateStats();
    };

    document.querySelectorAll('.tab-btn:not(#tab-tools-btn)').forEach(oldBtn => {
      oldBtn.addEventListener('click', () => {
        btn.classList.remove('active');
        pane.classList.remove('active');
        pane.style.display = 'none';
        document.querySelectorAll('.tab-content:not(#toolsTabPane)').forEach(p => { p.style.display = ''; });
      });
    });

    this.bindLogic();
    this.syncRates();
    this.loadComparison();
    setInterval(() => { this.syncRates(); this.updateStats(); this.fixBottomRsiLabel(); }, 1500);
  },

  fixBottomRsiLabel() {
    const activeTopTf = document.querySelector('.tf-btn.active');
    const firstIndName = document.querySelector('.indicators-grid .ind-name');
    if (activeTopTf && firstIndName) {
      firstIndName.textContent = `Индекс силы рынка (RSI 14, ${activeTopTf.textContent.trim()})`;
    }
  },

  bindLogic() {
    const codes = Array.of('btc', 'usd', 'eur', 'rub', 'kzt', 'byn', 'gbp', 'cny', 'aed');
    const inputs = {};
    codes.forEach(c => { inputs[c] = document.getElementById('conv-' + c); });

    const recalc = (src) => {
      if (!this.btcUsd) return;
      let usdVal = 0;
      if (src === 'btc') usdVal = (+inputs.btc.value || 0) * this.btcUsd;
      else if (src === 'usd') usdVal = +inputs.usd.value || 0;
      else {
        const rate = this.rates[src.toUpperCase()] || 1;
        usdVal = (+inputs[src].value || 0) / rate;
      }

      if (src !== 'btc') inputs.btc.value = (usdVal / this.btcUsd).toFixed(6);
      if (src !== 'usd') inputs.usd.value = usdVal.toFixed(2);
      codes.forEach(c => {
        if (c !== 'btc' && c !== 'usd' && c !== src) {
          const r = this.rates[c.toUpperCase()] || 1;
          inputs[c].value = (usdVal * r).toFixed(2);
        }
      });
    };

    codes.forEach(k => { if (inputs[k]) inputs[k].oninput = () => recalc(k); });
    this.recalcAll = () => recalc('btc');

    const calcPnl = () => {
      const inv = +document.getElementById('pnl-invest').value || 0, en = +document.getElementById('pnl-entry').value || 0, ex = +document.getElementById('pnl-exit').value || 0;
      if (!en) return;
      const fin = (inv / en) * ex, prof = fin - inv, pct = ((ex - en) / en) * 100, s = prof >= 0 ? '+' : '';
      const out = document.getElementById('pnl-output');
      out.textContent = `Итог: ${s}$${prof.toFixed(2)} (${s}${pct.toFixed(1)}%) → $${fin.toFixed(2)}`;
      out.style.color = prof >= 0 ? '#10b981' : '#ef4444';
    };
    Array.of('pnl-invest', 'pnl-entry', 'pnl-exit').forEach(id => document.getElementById(id).oninput = calcPnl);
    document.getElementById('pnl-now-btn').onclick = () => {
      if (this.btcUsd > 0) { document.getElementById('pnl-entry').value = Math.round(this.btcUsd); calcPnl(); }
    };
    this.calcPnl = calcPnl;
  },

  async syncRates() {
    const txt = document.getElementById('livePrice')?.textContent || '';
    const num = parseFloat(txt.replace(/[^0-9.]/g, ''));
    if (num > 0) { this.btcUsd = num; localStorage.setItem('last_known_btc_usd', num); }

    try {
      const host = 'open.er-api' + '.com';
      const r = await fetch('https://' + host + '/v6/latest/USD');
      const d = await r.json();
      if (d?.rates) {
        this.rates = {
          USD: 1, RUB: d.rates.RUB, EUR: d.rates.EUR, CNY: d.rates.CNY,
          KZT: d.rates.KZT, BYN: d.rates.BYN, GBP: d.rates.GBP, AED: d.rates.AED
        };
        localStorage.setItem('cache_world_rates_v2', JSON.stringify(this.rates));
      }
    } catch (e) {}

    if (this.btcUsd > 0) {
      document.getElementById('conv-rate-info').textContent = `1 BTC = $${this.btcUsd.toLocaleString('en-US')} | $1 = ${this.rates.RUB.toFixed(1)} ₽ | ${this.rates.KZT.toFixed(0)} ₸ | ${this.rates.BYN.toFixed(2)} Br`;
      const activeId = document.activeElement?.id || '';
      if (!activeId.startsWith('conv-')) this.recalcAll();
      const en = document.getElementById('pnl-entry');
      if (en && !en.value) { en.value = Math.round(this.btcUsd); document.getElementById('pnl-exit').value = Math.round(this.btcUsd * 1.15); this.calcPnl(); }
    }
  },

  updateStats() {
    const list = window.BTC_LatestCandles;
    if (!list?.length) return;
    let maxH = -Infinity, minL = Infinity, sum = 0;
    list.forEach(c => { if (c.high > maxH) maxH = c.high; if (c.low < minL) minL = c.low; if (c.open > 0) sum += ((c.high - c.low) / c.open) * 100; });
    document.getElementById('stat-high').textContent = '$' + Math.round(maxH).toLocaleString('en-US');
    document.getElementById('stat-low').textContent = '$' + Math.round(minL).toLocaleString('en-US');
    document.getElementById('stat-range').textContent = '+' + (((maxH - minL) / minL) * 100).toFixed(1) + '%';
    document.getElementById('stat-vol').textContent = (sum / list.length).toFixed(2) + '%';
  },

  async loadComparison() {
    const box = document.getElementById('compare-list');
    if (!box) return;
    const render = (items) => {
      box.innerHTML = '';
      items.forEach(i => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;background:#111827;padding:8px 10px;border-radius:8px;';
        const left = document.createElement('span');
        left.innerHTML = `<b>${i.n}</b> — $${i.p.toLocaleString('en-US', { maximumFractionDigits: 1 })}`;
        const right = document.createElement('span');
        const c24 = i.c24 >= 0 ? '#10b981' : '#ef4444';
        const c7 = i.c7 >= 0 ? '#10b981' : '#ef4444';
        right.innerHTML = `24ч: <b style="color:${c24}">${i.c24 >= 0 ? '+' : ''}${i.c24.toFixed(1)}%</b> | 7д: <b style="color:${c7}">${i.c7 >= 0 ? '+' : ''}${i.c7.toFixed(1)}%</b>`;
        row.append(left, right);
        box.appendChild(row);
      });
    };
    try {
      const host = 'api.coingecko' + '.com';
      const path = '/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,pax-gold&price_change_percentage=24h,7d';
      const res = await fetch('https://' + host + path);
      const data = await res.json();
      const mapAsset = (id, label) => {
        const coin = data.find(x => x.id === id);
        return { n: label, p: coin?.current_price || 0, c24: coin?.price_change_percentage_24h || 0, c7: coin?.price_change_percentage_7d_in_currency || 0 };
      };
      const items = Array.of(mapAsset('bitcoin', '🟠 Bitcoin (BTC)'), mapAsset('ethereum', '🔷 Ethereum (ETH)'), mapAsset('pax-gold', '🟡 Золото (XAU)'));
      localStorage.setItem('cache_cmp_v2', JSON.stringify(items));
      render(items);
    } catch (e) {
      const cached = localStorage.getItem('cache_cmp_v2');
      if (cached) render(JSON.parse(cached));
    }
  }
};
const BTC_LearnUpgrade = {
  cat: 'all',
  terms: [
    ['Сатоши (Satoshi)', 'base', 'Минимальная неделимая часть Биткоина (0.00000001 BTC). В 1 биткоине ровно 100 миллионов сатоши.'],
    ['Блокчейн (Blockchain)', 'base', 'Распределённая цепочка блоков с записями транзакций, которую невозможно подделать или удалить задним числом.'],
    ['Халвинг (Halving)', 'base', 'Заложенное в коде BTC событие раз в 4 года: награда майнерам за новый блок уменьшается ровно вдвое.'],
    ['Майнинг и Nonce', 'base', 'Процесс подтверждения транзакций и создания новых блоков путём перебора числа Nonce до получения нужного хэша.'],
    ['Эмиссия 21 млн', 'base', 'Строгий максимальный предел монет Биткоина. Делает его дефицитным активом («цифровым золотом»).'],
    ['Приватный и публичный ключи', 'base', 'Публичный ключ — это адрес кошелька (как номер карты), приватный — секретный пароль для подписи переводов.'],
    ['Стейблкоин (USDT / USDC)', 'base', 'Криптовалюта, курс которой жёстко привязан 1:1 к доллару США для защиты от резких колебаний.'],
    ['Капитализация (Market Cap)', 'base', 'Общая рыночная стоимость всех добытых монет (Текущая цена × Количество монет в обращении).'],
    ['Бычий рынок (Bull Market)', 'trade', 'Период устойчивого роста цен, когда покупатели («быки») активно толкают курс вверх.'],
    ['Медвежий рынок (Bear Market)', 'trade', 'Затяжное снижение цен, когда на рынке доминируют продавцы («медведи»).'],
    ['Волатильность', 'trade', 'Сила и скорость колебаний цены за отрезок времени. Высокая волатильность даёт больше возможностей, но повышает риск.'],
    ['Коррекция (Откат)', 'trade', 'Временное движение цены против основного тренда (например, снижение на 5–15% после сильного роста).'],
    ['Ликвидность', 'trade', 'Способность быстро купить или продать крупный объём монет по рыночной цене без её резкого сдвига.'],
    ['Спред (Spread)', 'trade', 'Разница между лучшей ценой покупки (Bid) и лучшей ценой продажи (Ask) на бирже в данный момент.'],
    ['Стоп-лосс (Stop-Loss)', 'trade', 'Защитная заявка, которая автоматически закрывает сделку при падении цены до заданного уровня, ограничивая убыток.'],
    ['Тейк-профит (Take-Profit)', 'trade', 'Заявка на автоматическую фиксацию прибыли, когда цена достигает намеченной цели.'],
    ['Киты (Whales)', 'trade', 'Крупные игроки или фонды, владеющие тысячами BTC, чьи сделки способны заметно двигать рынок.'],
    ['Памп и Дамп (Pump & Dump)', 'trade', 'Резкий искусственный взлёт цены (Памп) с последующим обвалом при массовой распродаже (Дамп).'],
    ['HODL (Ходл)', 'trade', 'Стратегия покупки криптовалюты вдолгую без панических продаж во время временных просадок.'],
    ['Свеча (Candlestick)', 'ind', 'Элемент графика за выбранный таймфрейм: тело показывает цену открытия и закрытия, а тонкие тени — минимум и максимум.'],
    ['Таймфрейм (1м, 1ч, 1д)', 'ind', 'Временной интервал, который формирует одну свечу или один шаг на графике.'],
    ['Скользящие средние (MA-50 / MA-200)', 'ind', 'Линии средней цены за 50 и 200 свечей. Пересечение MA-50 снизу вверх над MA-200 называют «Золотым крестом» (сигнал роста).'],
    ['Индекс RSI (14)', 'ind', 'Осциллятор силы движения от 0 до 100: ниже 30 — актив перепродан (дёшево), выше 70 — перекуплен (дорого).'],
    ['Объём торгов (Volume)', 'ind', 'Количество монет, купленных и проданных за период. Рост цены на высоких объёмах считается более надёжным.'],
    ['Индекс страха и жадности', 'ind', 'Термометр эмоций рынка от 0 до 100. Помогает оценить, преобладает ли сейчас паника или эйфория.']
  ],

  init() {
    const learnBtn = document.querySelectorAll('.tab-btn').item(3);
    const learnPane = learnBtn ? document.getElementById(learnBtn.dataset.tab) : document.querySelector('.learn-grid')?.parentNode;
    if (!learnPane || document.getElementById('btc-learn-upgrade-box')) return;

    const box = document.createElement('div');
    box.id = 'btc-learn-upgrade-box';
    box.style.cssText = 'margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;';
    box.innerHTML = `
      <div style="padding:18px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="margin:0;font-size:16px;color:#38bdf8;">📚 Полная энциклопедия терминов (<span id="terms-count">25</span>)</h3>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <button class="gloss-cat-btn" data-cat="all" style="padding:4px 10px;border-radius:6px;border:none;background:#2563eb;color:#fff;font-size:11.5px;cursor:pointer;">Все</button>
          <button class="gloss-cat-btn" data-cat="base" style="padding:4px 10px;border-radius:6px;border:none;background:#1b2436;color:#94a3b8;font-size:11.5px;cursor:pointer;">База крипто</button>
          <button class="gloss-cat-btn" data-cat="trade" style="padding:4px 10px;border-radius:6px;border:none;background:#1b2436;color:#94a3b8;font-size:11.5px;cursor:pointer;">Трейдинг</button>
          <button class="gloss-cat-btn" data-cat="ind" style="padding:4px 10px;border-radius:6px;border:none;background:#1b2436;color:#94a3b8;font-size:11.5px;cursor:pointer;">Индикаторы</button>
        </div>
        <input id="glossarySearchInput" type="text" placeholder="Поиск по 25 терминам (сатоши, спред, стоп-лосс, RSI)..." style="width:100%;box-sizing:border-box;padding:9px 12px;margin-bottom:12px;background:#111827;border:1px solid #2d3a52;border-radius:8px;color:#fff;font-size:13px;">
        <div id="glossaryFilteredList" style="max-height:330px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:4px;"></div>
      </div>

      <div style="padding:18px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;">
        <h3 style="margin:0 0 10px;font-size:16px;color:#38bdf8;">🧭 Шпаргалка по индикаторам сайта</h3>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;line-height:1.45;">
          <div style="background:#111827;padding:10px;border-radius:8px;border-left:3px solid #10b981;">
            <b style="color:#10b981;">🕯 Зелёная и красная свечи:</b> зелёная — цена выросла за период; красная — упала. Тонкие «фитили» сверху и снизу показывают пик и дно.
          </div>
          <div style="background:#111827;padding:10px;border-radius:8px;border-left:3px solid #f59e0b;">
            <b style="color:#f59e0b;">📈 Линии MA-50 и MA-200:</b> если оранжевая MA-50 выше фиолетовой MA-200 — тренд бычий (растущий), если ниже — медвежий.
          </div>
          <div style="background:#111827;padding:10px;border-radius:8px;border-left:3px solid #38bdf8;">
            <b style="color:#38bdf8;">⚡ Шкала RSI (14):</b> зона <b>0–30</b> — перепроданность (возможен отскок вверх); <b>30–70</b> — баланс; <b>70–100</b> — перегрев (возможен откат).
          </div>
          <div style="background:#111827;padding:10px;border-radius:8px;border-left:3px solid #ef4444;">
            <b style="color:#ef4444;">🌡 Индекс страха и жадности:</b> помогает не поддаваться панике толпы и оценивать общий эмоциональный фон рынка.
          </div>
        </div>
      </div>
    `;
    learnPane.appendChild(box);

    const renderList = () => {
      const listEl = document.getElementById('glossaryFilteredList');
      const q = (document.getElementById('glossarySearchInput')?.value || '').trim().toLowerCase();
      const filtered = this.terms.filter(([title, cat, desc]) => {
        const matchCat = this.cat === 'all' || cat === this.cat;
        const matchText = title.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
        return matchCat && matchText;
      });
      document.getElementById('terms-count').textContent = filtered.length;
      listEl.innerHTML = filtered.length
        ? filtered.map(([title, , desc]) => `<div style="background:#111827;padding:10px;border-radius:8px;border:1px solid #1e293b;"><b style="color:#38bdf8;font-size:13px;">${title}</b><p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">${desc}</p></div>`).join('')
        : '<div style="color:#94a3b8;font-size:12.5px;">Ничего не найдено по вашему запросу</div>';
    };

    document.querySelectorAll('.gloss-cat-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.gloss-cat-btn').forEach(b => { b.style.background = '#1b2436'; b.style.color = '#94a3b8'; });
        btn.style.background = '#2563eb'; btn.style.color = '#fff';
        this.cat = btn.dataset.cat;
        renderList();
      };
    });

    renderList();
    document.getElementById('glossarySearchInput').oninput = () => renderList();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  BTC_ToolsTab.init();
  BTC_LearnUpgrade.init();
});

// === ОБНОВЛЕНИЕ ТЕКСТА СПРАВКИ ПОД НОВЫЕ ФУНКЦИИ ===
const BTC_ManualUpdate = {
  init() {
    const header = document.querySelector('#manualModal .modal-header');
    if (!header || document.getElementById('updated-manual-content')) return;

    const box = document.createElement('div');
    box.id = 'updated-manual-content';
    box.style.cssText = 'display:flex;flex-direction:column;gap:8px;font-size:12px;color:#cbd5e1;line-height:1.45;';
    box.innerHTML = `
      <div><b style="color:#38bdf8;">📈 1. Живой прогноз и Свечи:</b> верхний график анализирует краткосрочный тренд (SMA-10, RSI, импульс). Ниже — <b>Индекс страха и жадности</b> (0–100) и <b>Свечной график</b> (1ч/4ч/1д, переключение <b>BTC/USDT ↔ BTC/RUB</b>, скользящие <b>MA-50 / MA-200</b> и объёмы).</div>
      <div><b style="color:#38bdf8;">🎯 2. Проверка точности:</b> тестирует алгоритм на истории графика (старт $1000) и позволяет скачать отчёт.</div>
      <div><b style="color:#38bdf8;">⛏ 3. Майнинг и Блокчейн:</b> симулятор подбора числа <b>Nonce</b> для поиска хэша SHA-256 и наглядная схема работы сети.</div>
      <div><b style="color:#38bdf8;">📖 4. База и Квиз:</b> мини-тест из 5 вопросов, <b>Энциклопедия на 25 терминов</b> с поиском по категориям и шпаргалка по индикаторам.</div>
      <div><b style="color:#38bdf8;">🧮 5. Инструменты:</b> мультивалютный конвертер (<b>9 мировых валют</b>), калькулятор прибыли сделки (<b>PnL</b>), статистика волатильности и сравнение <b>BTC vs ETH vs Золото</b>.</div>
      <div><b style="color:#38bdf8;">🤖 6. Помощник и PRO-доступ:</b> чат-бот в правом нижнем углу отвечает на вопросы по рынку и графикам; статус <b>👑 PRO</b> в шапке подтверждает активацию лицензии.</div>
    `;
    while (header.nextSibling) header.nextSibling.remove();
    header.parentNode.appendChild(box);
  }
};

document.addEventListener('DOMContentLoaded', () => setTimeout(() => BTC_ManualUpdate.init(), 200));

// === ЕДИНСТВЕННОЕ СКАЧИВАНИЕ ОТЧЁТА БЕЗ ДУБЛЕЙ ===
window.addEventListener('load', () => {
  const oldBtn = document.getElementById('downloadReportBtn');
  if (!oldBtn) return;

  const cleanBtn = oldBtn.cloneNode(true);
  oldBtn.parentNode.replaceChild(cleanBtn, oldBtn);

  cleanBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const acc = document.getElementById('btAccuracy')?.textContent || '--';
    const hits = document.getElementById('btHits')?.textContent || '--';
    const bot = document.getElementById('btBotBalance')?.textContent || '--';
    const hold = document.getElementById('btHoldBalance')?.textContent || '--';
    const log = document.getElementById('backtestLog')?.innerText || '';

    const text = [
      '=== ОТЧЁТ ПРОВЕРКИ АЛГОРИТМА BTC UNIVERSE ===',
      `Дата: ${new Date().toLocaleString('ru-RU')}`,
      `Точность прогнозов: ${acc} (${hits})`,
      `Виртуальный счёт робота: ${bot}`,
      `Обычная покупка (Hold): ${hold}`,
      '',
      '--- ПОШАГОВЫЙ ЖУРНАЛ ---',
      log
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `BTC_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
});
