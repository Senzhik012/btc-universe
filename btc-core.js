const BTC_Core = {
  async fetchWithFallback(urls, cacheKey, parserFn) {
    for (const url of urls) {
      try {
        const response = await fetch(url);
        if (!response.ok) continue;
        const rawData = await response.json();
        const parsed = parserFn ? parserFn(rawData, url) : rawData;
        localStorage.setItem(cacheKey, JSON.stringify({ data: parsed, time: Date.now() }));
        return { data: parsed, source: 'live' };
      } catch (err) {}
    }
    const cached = localStorage.getItem(cacheKey);
    if (cached) return { data: JSON.parse(cached).data, source: 'cache' };
    throw new Error('All sources failed');
  },

  async getUsdToRub() {
    const urls = Array.of(
      'https://cbr-xml-daily.ru',
      'https://er-api.com'
    );
    return await this.fetchWithFallback(urls, 'cache_usd_rub', (json, url) => {
      return url.includes('cbr-xml-daily') ? json.Valute.USD.Value : json.rates.RUB;
    });
  }
};
