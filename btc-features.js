const BTC_Candles = {
  pair: 'USDT',
  interval: '1h',
  chart: null,
  candleSeries: null,
  volumeSeries: null,
  ma50Series: null,
  ma200Series: null,
  showMA: true,
  showVol: true,
  usdToRub: 90,

  boot() {
    try {
      if (window.LightweightCharts) { this.init(); return; }
      const s = document.createElement('script');
      s.src = 'https://' + 'unpkg' + '.com/lightweight-charts@4.1.3/dist/lightweight-charts.standalone.production.js';
      s.onload = () => this.init();
      document.body.appendChild(s);
    } catch (e) { console.error(e); }
  },

  init() {
    if (document.getElementById('btc-live-chart-box')) return;
    const indGrid = document.querySelector('.indicators-grid');
    if (!indGrid || !indGrid.parentNode) return;

    const box = document.createElement('div');
    box.id = 'btc-live-chart-box';
    box.style.cssText = 'margin-bottom:18px;padding:16px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;';
    box.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <h3 style="margin:0;padding-left:2px;font-size:16px;color:#38bdf8;">📊 Живой свечной график</h3>
          <span id="chart-source-badge" style="font-size:11px;padding:2px 8px;border-radius:12px;background:rgba(16,185,129,0.15);color:#10b981;border:1px solid rgba(16,185,129,0.4);">● Live</span>
          <span id="chart-rsi-badge" style="font-size:11.5px;padding:3px 9px;border-radius:8px;background:#1b2436;border:1px solid #2d3a52;color:#e2e8f0;">RSI (14, 1ч): <b>--</b></span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <div style="background:#1b2436;padding:3px;border-radius:8px;border:1px solid #2d3a52;display:flex;gap:4px;">
            <button class="chart-pair-btn" data-pair="USDT" style="padding:5px 10px;border:none;border-radius:6px;cursor:pointer;background:#2563eb;color:#fff;font-size:12px;font-weight:600;">BTC/USDT</button>
            <button class="chart-pair-btn" data-pair="RUB" style="padding:5px 10px;border:none;border-radius:6px;cursor:pointer;background:transparent;color:#94a3b8;font-size:12px;font-weight:600;">BTC/RUB</button>
          </div>
          <div style="background:#1b2436;padding:3px;border-radius:8px;border:1px solid #2d3a52;display:flex;gap:4px;">
            <button class="chart-tf-btn" data-tf="1h" style="padding:5px 10px;border:none;border-radius:6px;cursor:pointer;background:#2563eb;color:#fff;font-size:12px;">1ч</button>
            <button class="chart-tf-btn" data-tf="4h" style="padding:5px 10px;border:none;border-radius:6px;cursor:pointer;background:transparent;color:#94a3b8;font-size:12px;">4ч</button>
            <button class="chart-tf-btn" data-tf="1d" style="padding:5px 10px;border:none;border-radius:6px;cursor:pointer;background:transparent;color:#94a3b8;font-size:12px;">1д</button>
          </div>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-size:12px;color:#94a3b8;">
        <div style="display:flex;gap:12px;align-items:center;">
          <span><b style="color:#f59e0b;">—</b> MA-50</span>
          <span><b style="color:#a855f7;">—</b> MA-200</span>
          <span id="ma-cross-hint" style="color:#38bdf8;"></span>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="toggleMaBtn" style="padding:3px 9px;border-radius:6px;border:1px solid #38bdf8;background:rgba(56,189,248,0.15);color:#38bdf8;cursor:pointer;font-size:11.5px;">✓ MA 50/200</button>
          <button id="toggleVolBtn" style="padding:3px 9px;border-radius:6px;border:1px solid #38bdf8;background:rgba(56,189,248,0.15);color:#38bdf8;cursor:pointer;font-size:11.5px;">✓ Объёмы</button>
        </div>
      </div>
      <div id="tv-candles-container" style="width:100%;height:350px;"></div>
    `;
    indGrid.parentNode.insertBefore(box, indGrid);

    const cont = document.getElementById('tv-candles-container');
    this.chart = LightweightCharts.createChart(cont, {
      layout: { background: { color: '#090e1a' }, textColor: '#94a3b8' },
      grid: { vertLines: { color: '#1b2436' }, horzLines: { color: '#1b2436' } },
      timeScale: { timeVisible: true, secondsVisible: false, borderColor: '#2d3a52' },
      rightPriceScale: { borderColor: '#2d3a52' }
    });

    this.candleSeries = this.chart.addCandlestickSeries({
      upColor: '#10b981', downColor: '#ef4444', borderVisible: false,
      wickUpColor: '#10b981', wickDownColor: '#ef4444'
    });
    this.volumeSeries = this.chart.addHistogramSeries({
      priceFormat: { type: 'volume' }, priceScaleId: '',
      scaleMargins: { top: 0.8, bottom: 0 }
    });
    this.ma50Series = this.chart.addLineSeries({ color: '#f59e0b', lineWidth: 2, priceLineVisible: false });
    this.ma200Series = this.chart.addLineSeries({ color: '#a855f7', lineWidth: 2, priceLineVisible: false });

    window.addEventListener('resize', () => {
      if (cont.clientWidth > 0) this.chart.applyOptions({ width: cont.clientWidth });
    });
    document.querySelectorAll('.chart-pair-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.chart-pair-btn').forEach(b => { b.style.background = 'transparent'; b.style.color = '#94a3b8'; });
        btn.style.background = '#2563eb'; btn.style.color = '#fff';
        this.pair = btn.dataset.pair;
        this.loadData();
      };
    });

    document.querySelectorAll('.chart-tf-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.chart-tf-btn').forEach(b => { b.style.background = 'transparent'; b.style.color = '#94a3b8'; });
        btn.style.background = '#2563eb'; btn.style.color = '#fff';
        this.interval = btn.dataset.tf;
        this.loadData();
      };
    });

    document.getElementById('toggleMaBtn').onclick = (e) => {
      this.showMA = !this.showMA;
      this.ma50Series.applyOptions({ visible: this.showMA });
      this.ma200Series.applyOptions({ visible: this.showMA });
      e.target.textContent = (this.showMA ? '✓ ' : '') + 'MA 50/200';
      e.target.style.opacity = this.showMA ? '1' : '0.5';
    };

    document.getElementById('toggleVolBtn').onclick = (e) => {
      this.showVol = !this.showVol;
      this.volumeSeries.applyOptions({ visible: this.showVol });
      e.target.textContent = (this.showVol ? '✓ ' : '') + 'Объёмы';
      e.target.style.opacity = this.showVol ? '1' : '0.5';
    };

    this.loadData();
    setInterval(() => this.loadData(), 30000);
  },

  calcSMA(data, period) {
    const res = Array.of();
    for (let i = period - 1; i < data.length; i++) {
      let sum = 0;
      for (let j = 0; j < period; j++) sum += data.at(i - j).close;
      res.push({ time: data.at(i).time, value: +(sum / period).toFixed(2) });
    }
    return res;
  },

  calcRSI(data, period = 14) {
    if (data.length <= period) return 50;
    let gains = 0, losses = 0;
    for (let i = data.length - period; i < data.length; i++) {
      const diff = data.at(i).close - data.at(i - 1).close;
      if (diff >= 0) gains += diff; else losses -= diff;
    }
    if (losses === 0) return 100;
    const rs = (gains / period) / (losses / period);
    return +(100 - (100 / (1 + rs))).toFixed(1);
  },

  async loadData() {
    try {
      if (this.pair === 'RUB' && window.BTC_Core) {
        const r = await BTC_Core.getUsdToRub();
        this.usdToRub = r.data;
      }
      const bTf = this.interval === '1h' ? '60' : (this.interval === '4h' ? '240' : 'D');
      const ccEp = this.interval === '1d' ? 'histoday' : 'histohour';
      const ccAg = this.interval === '4h' ? 4 : 1;

      const u1 = 'https://' + 'api.binance' + '.com/api/v3/klines?symbol=BTCUSDT&interval=' + this.interval + '&limit=300';
      const u2 = 'https://' + 'api.bybit' + '.com/v5/market/kline?category=spot&symbol=BTCUSDT&interval=' + bTf + '&limit=300';
      const u3 = 'https://' + 'min-api.cryptocompare' + '.com/data/v2/' + ccEp + '?fsym=BTC&tsym=USD&limit=300&aggregate=' + ccAg;

      const res = await BTC_Core.fetchWithFallback(Array.of(u1, u2, u3), 'candles_' + this.interval, (json, url) => {
        if (url.includes('binance')) return json.map(c => ({ time: Math.floor(c.at(0) / 1000), open: +c.at(1), high: +c.at(2), low: +c.at(3), close: +c.at(4), volume: +c.at(5) }));
        if (url.includes('bybit')) return json.result.list.reverse().map(c => ({ time: Math.floor(+c.at(0) / 1000), open: +c.at(1), high: +c.at(2), low: +c.at(3), close: +c.at(4), volume: +c.at(5) }));
        return json.Data.Data.map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volumeto }));
      });

      const mult = this.pair === 'RUB' ? this.usdToRub : 1;
      const candles = res.data.map(c => ({
        time: c.time, open: +(c.open * mult).toFixed(2), high: +(c.high * mult).toFixed(2),
        low: +(c.low * mult).toFixed(2), close: +(c.close * mult).toFixed(2), volume: c.volume
      }));

      this.candleSeries.setData(candles);
      this.volumeSeries.setData(candles.map(c => ({
        time: c.time, value: c.volume,
        color: c.close >= c.open ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.28)'
      })));

      const ma50 = this.calcSMA(candles, 50);
      const ma200 = this.calcSMA(candles, 200);
      this.ma50Series.setData(ma50);
      this.ma200Series.setData(ma200);

      const hint = document.getElementById('ma-cross-hint');
      if (hint && ma50.length && ma200.length) {
        const bullish = ma50.at(-1).value > ma200.at(-1).value;
        hint.textContent = bullish ? '• Бычий тренд (MA-50 > MA-200)' : '• Медвежий тренд (MA-50 < MA-200)';
        hint.style.color = bullish ? '#10b981' : '#ef4444';
      }

      const rsi = this.calcRSI(candles, 14);
      const tfRu = this.interval === '1h' ? '1ч' : (this.interval === '4h' ? '4ч' : '1д');
      const rsiEl = document.getElementById('chart-rsi-badge');
      if (rsiEl) {
        const status = rsi > 70 ? 'Перекупленность 🔥' : (rsi < 30 ? 'Перепроданность ❄️' : 'Нейтрально');
        const col = rsi > 70 ? '#ef4444' : (rsi < 30 ? '#10b981' : '#38bdf8');
        rsiEl.innerHTML = `RSI (14, ${tfRu}): <b style="color:${col}">${rsi}</b> (${status})`;
      }

      window.BTC_LatestCandles = candles;
      const badge = document.getElementById('chart-source-badge');
      if (badge) {
        badge.textContent = res.source === 'live' ? '● Live' : '● Cache';
        badge.style.color = res.source === 'live' ? '#10b981' : '#f59e0b';
      }
    } catch (e) { console.error('Candles error:', e); }
  }
};
const BTC_FearGreed = {
  async init() {
    if (document.getElementById('btc-fng-box')) return;
    const anchor = document.querySelector('.indicators-grid');
    if (!anchor || !anchor.parentNode) return;

    const box = document.createElement('div');
    box.id = 'btc-fng-box';
    box.style.cssText = 'margin-bottom:18px;padding:16px;background:#090e1a;border:1px solid #2d3a52;border-radius:14px;color:#f8fafc;';
    box.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
        <div>
          <h3 style="margin:0;font-size:15.5px;color:#38bdf8;">🌡 Индекс страха и жадности (Crypto Fear & Greed)</h3>
          <span style="font-size:12px;color:#94a3b8;">Эмоциональный термометр настроений рынка от 0 (паника) до 100 (эйфория)</span>
        </div>
        <div id="fng-main-val" style="font-size:20px;font-weight:800;padding:6px 14px;border-radius:10px;background:#1b2436;border:1px solid #2d3a52;">-- / 100</div>
      </div>
      <div style="position:relative;height:14px;border-radius:8px;background:linear-gradient(90deg,#ef4444 0%,#f97316 30%,#eab308 50%,#84cc16 75%,#10b981 100%);margin:14px 0;">
        <div id="fng-pointer" style="position:absolute;top:-5px;left:50%;width:6px;height:24px;background:#fff;border:2px solid #090e1a;border-radius:4px;transform:translateX(-50%);transition:left 0.6s ease;box-shadow:0 0 8px #fff;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-bottom:12px;">
        <span>0 • Экстр. страх</span><span>25 • Страх</span><span>50 • Нейтрально</span><span>75 • Жадность</span><span>100 • Эйфория</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;">
        <div style="background:#111827;padding:10px;border-radius:8px;border:1px solid #1e293b;">
          <div style="font-size:11px;color:#94a3b8;">Сейчас</div>
          <div id="fng-now-txt" style="font-size:13.5px;font-weight:700;margin-top:2px;">Загрузка...</div>
        </div>
        <div style="background:#111827;padding:10px;border-radius:8px;border:1px solid #1e293b;">
          <div style="font-size:11px;color:#94a3b8;">Вчера</div>
          <div id="fng-yest-txt" style="font-size:13.5px;font-weight:700;margin-top:2px;">--</div>
        </div>
        <div style="background:#111827;padding:10px;border-radius:8px;border:1px solid #1e293b;">
          <div style="font-size:11px;color:#94a3b8;">7 дней назад</div>
          <div id="fng-week-txt" style="font-size:13.5px;font-weight:700;margin-top:2px;">--</div>
        </div>
      </div>
    `;
    anchor.parentNode.insertBefore(box, anchor);
    this.load();
  },

  translateClass(val) {
    if (val <= 24) return { text: 'Экстремальный страх 😱', color: '#ef4444' };
    if (val <= 46) return { text: 'Страх 😨', color: '#f97316' };
    if (val <= 54) return { text: 'Нейтрально 😐', color: '#eab308' };
    if (val <= 75) return { text: 'Жадность 🤑', color: '#84cc16' };
    return { text: 'Экстремальная жадность 🔥', color: '#10b981' };
  },

  async load() {
    try {
      const api = 'https://' + 'api.alternative' + '.me/fng/?limit=8';
      const res = await BTC_Core.fetchWithFallback(Array.of(api), 'cache_fng', (json) => json.data);
      const list = res.data;
      const nowVal = parseInt(list.at(0).value);
      const yestVal = parseInt(list.at(1).value);
      const weekVal = parseInt(list.at(7)?.value || list.at(-1).value);

      const nowInfo = this.translateClass(nowVal);
      const yestInfo = this.translateClass(yestVal);
      const weekInfo = this.translateClass(weekVal);

      document.getElementById('fng-main-val').innerHTML = `<span style="color:${nowInfo.color}">${nowVal}</span> / 100`;
      document.getElementById('fng-pointer').style.left = Math.min(100, Math.max(0, nowVal)) + '%';

      const nEl = document.getElementById('fng-now-txt');
      nEl.textContent = nowInfo.text; nEl.style.color = nowInfo.color;
      const yEl = document.getElementById('fng-yest-txt');
      yEl.textContent = `${yestVal} — ${yestInfo.text}`; yEl.style.color = yestInfo.color;
      const wEl = document.getElementById('fng-week-txt');
      wEl.textContent = `${weekVal} — ${weekInfo.text}`; wEl.style.color = weekInfo.color;
    } catch (e) {
      document.getElementById('fng-now-txt').textContent = 'Сервер временно недоступен';
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  BTC_Candles.boot();
  BTC_FearGreed.init();
});
