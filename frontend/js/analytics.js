// ========== Analytics Page ==========

window.pages.analytics = {
  render(container) {
    container.innerHTML = `
      <div class="page-header">
        <h1>Market Analytics</h1>
        <p>Real estate market intelligence across OneGroup cities</p>
      </div>
      <div class="metrics-grid" id="marketMetrics">${createSkeleton(4)}</div>
      <div class="charts-grid" id="marketCharts">${createSkeleton(2)}</div>
      <div style="margin-top:24px;">
        <h2 style="font-family:'Sora',sans-serif;font-size:20px;font-weight:700;margin-bottom:16px;">City Deep Dive</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px;" id="cityTabs"></div>
        <div id="cityDetail"></div>
      </div>
    `;
    this.loadData();
  },

  async loadData() {
    const cities = ['Gurugram', 'Mohali', 'Rohtak', 'Bhiwadi', 'Bahadurgarh'];

    try {
      const marketDataArr = await Promise.all(
        cities.map(city => apiFetch(`/api/analytics/market/${city}`))
      );

      const marketMap = {};
      marketDataArr.forEach(d => { marketMap[d.city] = d; });

      // Top metrics
      const topGrowth = marketDataArr.reduce((a, b) => a.yoy_growth > b.yoy_growth ? a : b);
      const topDemand = marketDataArr.reduce((a, b) => a.demand_index > b.demand_index ? a : b);
      const avgPrice = Math.round(marketDataArr.reduce((s, d) => s + d.avg_price_psf, 0) / marketDataArr.length);

      document.getElementById('marketMetrics').innerHTML = `
        <div class="metric-card teal">
          <div class="metric-label">Highest Growth</div>
          <div class="metric-value" style="color:var(--teal);">${topGrowth.yoy_growth}%</div>
          <div class="metric-sub">${topGrowth.city} YoY</div>
        </div>
        <div class="metric-card coral">
          <div class="metric-label">Strongest Demand</div>
          <div class="metric-value" style="color:var(--coral);">${topDemand.demand_index}</div>
          <div class="metric-sub">${topDemand.city} demand index</div>
        </div>
        <div class="metric-card gold">
          <div class="metric-label">Avg Price/sqft</div>
          <div class="metric-value">&#8377;${avgPrice.toLocaleString()}</div>
          <div class="metric-sub">Across all cities</div>
        </div>
        <div class="metric-card primary">
          <div class="metric-label">Cities Covered</div>
          <div class="metric-value">${cities.length}</div>
          <div class="metric-sub">Active markets</div>
        </div>
      `;

      // Charts
      this.renderCharts(marketMap, cities);

      // City tabs
      const tabsDiv = document.getElementById('cityTabs');
      tabsDiv.innerHTML = cities.map((city, i) => `
        <button class="report-btn ${i === 0 ? 'active' : ''}" onclick="window.pages.analytics.showCity('${city}', this)">${city}</button>
      `).join('');

      this.showCityDetail(marketMap[cities[0]]);
    } catch (err) {
      console.error('Error loading analytics:', err);
    }
  },

  renderCharts(marketMap, cities) {
    const chartsDiv = document.getElementById('marketCharts');
    chartsDiv.innerHTML = `
      <div class="chart-card">
        <h3>Price Trends (Last 5 Quarters)</h3>
        <canvas id="priceTrendChart"></canvas>
      </div>
      <div class="chart-card">
        <h3>YoY Growth Comparison</h3>
        <canvas id="growthChart"></canvas>
      </div>
    `;

    // Price trends line chart
    const colors = ['#d4a843', '#2ec4b6', '#e8614d', '#1a1a2e', '#7c3aed'];
    const datasets = cities.map((city, i) => ({
      label: city,
      data: marketMap[city].quarterly_trend.map(q => q.avg_price),
      borderColor: colors[i],
      backgroundColor: colors[i] + '20',
      tension: 0.4,
      fill: false,
      borderWidth: 2,
      pointRadius: 4
    }));

    const labels = marketMap[cities[0]].quarterly_trend.map(q => q.quarter);

    new Chart(document.getElementById('priceTrendChart'), {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { font: { family: 'Plus Jakarta Sans', size: 11 } } } },
        scales: {
          y: { title: { display: true, text: 'Price/sqft (INR)' } },
          x: { grid: { display: false } }
        }
      }
    });

    // Growth bar chart
    new Chart(document.getElementById('growthChart'), {
      type: 'bar',
      data: {
        labels: cities,
        datasets: [{
          label: 'YoY Growth %',
          data: cities.map(c => marketMap[c].yoy_growth),
          backgroundColor: colors,
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { title: { display: true, text: 'Growth %' }, beginAtZero: true },
          x: { grid: { display: false } }
        }
      }
    });
  },

  showCity(city, btn) {
    document.querySelectorAll('#cityTabs .report-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    apiFetch(`/api/analytics/market/${city}`).then(data => this.showCityDetail(data));
  },

  showCityDetail(data) {
    const div = document.getElementById('cityDetail');
    const microMarkets = Object.entries(data.micro_markets || {});

    div.innerHTML = `
      <div class="chart-card" style="margin-bottom:20px;">
        <h3>${data.city} Market Overview</h3>
        <div class="metrics-grid" style="margin:16px 0;">
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;color:var(--teal);">&#8377;${data.avg_price_psf.toLocaleString()}</div>
            <div style="font-size:11px;color:var(--text-muted);">Avg Price/sqft</div>
          </div>
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;color:var(--coral);">${data.yoy_growth}%</div>
            <div style="font-size:11px;color:var(--text-muted);">YoY Growth</div>
          </div>
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;color:var(--gold);">${data.demand_index}</div>
            <div style="font-size:11px;color:var(--text-muted);">Demand Index</div>
          </div>
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;">${data.inventory_months}mo</div>
            <div style="font-size:11px;color:var(--text-muted);">Inventory</div>
          </div>
        </div>

        <p style="font-size:14px;color:var(--text-secondary);line-height:1.8;margin:16px 0;">${data.outlook}</p>

        <h4 style="font-family:'Sora',sans-serif;font-size:14px;font-weight:700;margin:16px 0 8px;">Micro Markets</h4>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead><tr><th>Area</th><th>Avg Price/sqft</th><th>Trend</th><th>Growth</th></tr></thead>
            <tbody>
              ${microMarkets.map(([area, d]) => `
                <tr>
                  <td><strong>${area}</strong></td>
                  <td>&#8377;${d.avg_price.toLocaleString()}</td>
                  <td><span style="color:${d.trend === 'rising' ? '#10b981' : '#f59e0b'};font-weight:600;">${d.trend.toUpperCase()}</span></td>
                  <td><span style="color:#10b981;font-weight:600;">+${d.growth}%</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <h4 style="font-family:'Sora',sans-serif;font-size:14px;font-weight:700;margin:16px 0 8px;">Key Competitors</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${(data.top_competitors || []).map(c => `<span class="amenity-tag" style="background:var(--coral-light);color:var(--coral);">${c}</span>`).join('')}
        </div>

        <h4 style="font-family:'Sora',sans-serif;font-size:14px;font-weight:700;margin:16px 0 8px;">Infrastructure Drivers</h4>
        <ul style="padding-left:20px;font-size:14px;color:var(--text-secondary);">
          ${(data.infrastructure || []).map(i => `<li style="margin:4px 0;">${i}</li>`).join('')}
        </ul>
      </div>
    `;
  }
};
