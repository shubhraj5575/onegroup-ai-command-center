// ========== Dashboard Page ==========

window.pages.dashboard = {
  render(container) {
    container.innerHTML = `
      <div class="page-header">
        <h1>Dashboard</h1>
        <p>OneGroup Developers - Real-time project intelligence across 5 cities</p>
      </div>
      <div class="metrics-grid" id="metricsGrid">${createSkeleton(4)}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <h2 style="font-family:'Sora',sans-serif;font-size:20px;font-weight:700;">Ongoing Projects</h2>
      </div>
      <div class="projects-grid" id="projectsGrid">${createSkeleton(6)}</div>
      <div class="charts-grid" id="dashboardCharts"></div>
    `;

    this.loadData();
  },

  async loadData() {
    try {
      const [analytics, projects] = await Promise.all([
        apiFetch('/api/analytics/dashboard'),
        apiFetch('/api/projects')
      ]);

      this.renderMetrics(analytics);
      this.renderProjects(projects.filter(p => p.status === 'ongoing'));
      this.renderCharts(analytics, projects);
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  },

  renderMetrics(data) {
    const grid = document.getElementById('metricsGrid');
    grid.innerHTML = `
      <div class="metric-card gold">
        <div class="metric-label">Total Projects</div>
        <div class="metric-value" id="mc-projects">0</div>
        <div class="metric-sub">${data.ongoing_projects} ongoing, ${data.completed_projects} completed</div>
      </div>
      <div class="metric-card coral">
        <div class="metric-label">Active Leads</div>
        <div class="metric-value" id="mc-leads">0</div>
        <div class="metric-sub"><span class="up">${data.hot_leads} hot</span> &bull; ${data.warm_leads} warm &bull; ${data.cold_leads} cold</div>
      </div>
      <div class="metric-card teal">
        <div class="metric-label">Avg Completion</div>
        <div class="metric-value" id="mc-completion">0</div>
        <div class="metric-sub">Across ${data.ongoing_projects} ongoing projects</div>
      </div>
      <div class="metric-card primary">
        <div class="metric-label">Revenue Pipeline</div>
        <div class="metric-value" id="mc-revenue">0</div>
        <div class="metric-sub">${data.total_units_sold.toLocaleString()} units sold across ${data.cities_active} cities</div>
      </div>
    `;

    // Animate counters
    animateCounter(document.getElementById('mc-projects'), data.total_projects, 800);
    animateCounter(document.getElementById('mc-leads'), data.total_leads, 800);
    animateCounter(document.getElementById('mc-completion'), data.avg_completion, 1000, '', '%');
    animateCounter(document.getElementById('mc-revenue'), data.revenue_pipeline_cr, 1200, '', ' Cr');
  },

  renderProjects(projects) {
    const grid = document.getElementById('projectsGrid');
    grid.innerHTML = projects.map(p => `
      <div class="project-card" onclick="showProjectDetail('${p.id}')">
        <div class="project-card-header">
          <h3>${p.name}</h3>
          <span class="city-badge">${p.city}</span>
        </div>
        <div class="project-meta">
          <span>${p.category}</span>
          <span>${p.configurations.join(', ')}</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar-label">
            <span>Progress</span>
            <span class="pct">${p.completion_pct}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: 0%" data-target="${p.completion_pct}"></div>
          </div>
        </div>
        <div class="project-card-footer">
          <span>${p.units_sold}/${p.total_units} units sold</span>
          <span>${p.price_range}</span>
        </div>
      </div>
    `).join('');

    // Animate progress bars
    setTimeout(() => {
      grid.querySelectorAll('.progress-fill').forEach(bar => {
        bar.style.width = bar.dataset.target + '%';
      });
    }, 100);
  },

  renderCharts(analytics, projects) {
    const chartsDiv = document.getElementById('dashboardCharts');
    chartsDiv.innerHTML = `
      <div class="chart-card">
        <h3>Lead Sources</h3>
        <canvas id="leadSourceChart"></canvas>
      </div>
      <div class="chart-card">
        <h3>Projects by City</h3>
        <canvas id="cityChart"></canvas>
      </div>
    `;

    // Lead sources pie chart
    const sources = analytics.lead_sources;
    new Chart(document.getElementById('leadSourceChart'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(sources),
        datasets: [{
          data: Object.values(sources),
          backgroundColor: ['#d4a843', '#e8614d', '#2ec4b6', '#1a1a2e', '#9ca3af', '#7c3aed'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { font: { family: 'Plus Jakarta Sans', size: 12 } } } }
      }
    });

    // City distribution bar chart
    const cityCounts = {};
    projects.forEach(p => { cityCounts[p.city] = (cityCounts[p.city] || 0) + 1; });

    new Chart(document.getElementById('cityChart'), {
      type: 'bar',
      data: {
        labels: Object.keys(cityCounts),
        datasets: [{
          label: 'Projects',
          data: Object.values(cityCounts),
          backgroundColor: ['#d4a843', '#2ec4b6', '#e8614d', '#1a1a2e', '#7c3aed'],
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
          x: { grid: { display: false } }
        }
      }
    });
  }
};

// Global function for project detail modal
async function showProjectDetail(projectId) {
  try {
    const project = await apiFetch(`/api/projects/${projectId}`);

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    overlay.innerHTML = `
      <div class="modal-content">
        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
        <h2 style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;margin-bottom:4px;">${project.name}</h2>
        <p style="color:var(--text-secondary);margin-bottom:20px;">${project.city} &bull; ${project.sector} &bull; ${project.category}</p>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px;">
          <div style="text-align:center;padding:12px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;color:var(--teal);">${project.completion_pct}%</div>
            <div style="font-size:11px;color:var(--text-muted);">Complete</div>
          </div>
          <div style="text-align:center;padding:12px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;color:var(--coral);">${project.units_sold}</div>
            <div style="font-size:11px;color:var(--text-muted);">Units Sold</div>
          </div>
          <div style="text-align:center;padding:12px;background:var(--bg);border-radius:10px;">
            <div style="font-family:'Sora',sans-serif;font-size:24px;font-weight:800;color:var(--gold);">${project.units_available}</div>
            <div style="font-size:11px;color:var(--text-muted);">Available</div>
          </div>
        </div>

        <p style="font-size:14px;color:var(--text-secondary);margin-bottom:16px;">${project.description}</p>
        <p style="font-size:13px;margin-bottom:20px;"><strong>USP:</strong> ${project.usp}</p>

        <h3 style="font-family:'Sora',sans-serif;font-size:16px;font-weight:700;margin-bottom:12px;">Construction Milestones</h3>
        <ul class="milestone-list">
          ${project.milestones.map(m => `
            <li class="milestone-item">
              <span class="milestone-dot ${m.status}"></span>
              <span style="flex:1;font-weight:${m.status === 'in_progress' ? '600' : '400'};">${m.name}</span>
              <span style="font-size:12px;color:var(--text-muted);font-family:'JetBrains Mono',monospace;">${m.date}</span>
            </li>
          `).join('')}
        </ul>

        <h3 style="font-family:'Sora',sans-serif;font-size:16px;font-weight:700;margin:20px 0 12px;">Amenities</h3>
        <div class="amenities-grid">
          ${project.amenities.map(a => `<span class="amenity-tag">${a}</span>`).join('')}
        </div>

        <div style="margin-top:20px;padding:12px 16px;background:var(--bg);border-radius:10px;font-size:12px;color:var(--text-muted);">
          <strong>RERA:</strong> ${project.rera_number} &bull;
          <strong>Price:</strong> ${project.price_range} &bull;
          <strong>Area:</strong> ${project.area_sqft.min}-${project.area_sqft.max} sq.ft &bull;
          <strong>Configs:</strong> ${project.configurations.join(', ')}
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
  } catch (err) {
    console.error('Error loading project detail:', err);
  }
}
