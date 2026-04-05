// ========== Projects Page ==========

window.pages.projects = {
  render(container) {
    container.innerHTML = `
      <div class="page-header">
        <h1>Projects</h1>
        <p>All OneGroup properties across 5 cities</p>
      </div>
      <div class="projects-grid" id="allProjectsGrid">${createSkeleton(6)}</div>
    `;
    this.loadData();
  },

  async loadData() {
    try {
      const projects = await apiFetch('/api/projects');
      const grid = document.getElementById('allProjectsGrid');

      grid.innerHTML = projects.map(p => `
        <div class="project-card" onclick="showProjectDetail('${p.id}')">
          <div class="project-card-header">
            <div>
              <h3>${p.name}</h3>
              <span style="font-size:12px;color:var(--text-muted);">${p.sector}</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
              <span class="city-badge">${p.city}</span>
              <span class="status-badge ${p.status}">${p.status}</span>
            </div>
          </div>
          <div class="project-meta">
            <span>${p.category}</span>
            <span>${p.type}</span>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar-label">
              <span>Completion</span>
              <span class="pct">${p.completion_pct}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: 0%" data-target="${p.completion_pct}"></div>
            </div>
          </div>
          <div class="project-card-footer">
            <span>${p.units_sold}/${p.total_units} sold (${p.units_available} left)</span>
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
    } catch (err) {
      console.error('Error loading projects:', err);
    }
  }
};
