// ========== Leads Page ==========

window.pages.leads = {
  render(container) {
    container.innerHTML = `
      <div class="page-header">
        <h1>Lead Management</h1>
        <p>AI-powered lead qualification and property matching</p>
      </div>
      <div class="metrics-grid" id="leadMetrics"></div>
      <div class="data-table-wrapper" id="leadsTable">${createSkeleton(3)}</div>

      <div id="qualifyModal"></div>
    `;
    this.loadData();
  },

  async loadData() {
    try {
      const leads = await apiFetch('/api/leads');

      const hot = leads.filter(l => l.status === 'hot').length;
      const warm = leads.filter(l => l.status === 'warm').length;
      const cold = leads.filter(l => l.status === 'cold').length;

      // Metrics
      document.getElementById('leadMetrics').innerHTML = `
        <div class="metric-card coral">
          <div class="metric-label">Hot Leads</div>
          <div class="metric-value" style="color:var(--coral);">${hot}</div>
          <div class="metric-sub">Ready to convert</div>
        </div>
        <div class="metric-card gold">
          <div class="metric-label">Warm Leads</div>
          <div class="metric-value" style="color:var(--gold);">${warm}</div>
          <div class="metric-sub">Need nurturing</div>
        </div>
        <div class="metric-card primary">
          <div class="metric-label">Cold Leads</div>
          <div class="metric-value">${cold}</div>
          <div class="metric-sub">Long-term pipeline</div>
        </div>
        <div class="metric-card teal">
          <div class="metric-label">Total Pipeline</div>
          <div class="metric-value" style="color:var(--teal);">${leads.length}</div>
          <div class="metric-sub">Across all projects</div>
        </div>
      `;

      // Table
      document.getElementById('leadsTable').innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Project</th>
              <th>Budget</th>
              <th>Source</th>
              <th>Status</th>
              <th>Visits</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${leads.map(l => `
              <tr>
                <td>
                  <strong style="color:var(--text);">${l.name}</strong><br>
                  <span style="font-size:11px;">${l.occupation || ''}</span>
                </td>
                <td>${l.interested_project}<br><span style="font-size:11px;color:var(--text-muted);">${l.interested_city}</span></td>
                <td><strong>${l.budget}</strong></td>
                <td>${l.source}</td>
                <td><span class="lead-score ${l.status}">${l.status.toUpperCase()}</span></td>
                <td>${l.site_visits}</td>
                <td><button class="qualify-btn" onclick="qualifyLead('${l.name}', '${l.budget}', '${l.interested_city}', '${l.configuration_pref}', '${l.occupation || ''}')">AI Qualify</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      console.error('Error loading leads:', err);
    }
  }
};

// Global qualify function
async function qualifyLead(name, budget, city, config, occupation) {
  const modal = document.getElementById('qualifyModal');
  modal.innerHTML = `
    <div class="modal-overlay" onclick="if(event.target===this)this.innerHTML=''">
      <div class="modal-content" style="max-width:500px;">
        <button class="modal-close" onclick="document.getElementById('qualifyModal').innerHTML=''">&times;</button>
        <h2 style="font-family:'Sora',sans-serif;font-size:20px;font-weight:800;margin-bottom:16px;">AI Lead Qualification</h2>
        <div style="padding:20px;background:var(--bg);border-radius:12px;margin-bottom:16px;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Budget:</strong> ${budget}</p>
          <p><strong>City:</strong> ${city}</p>
          <p><strong>Looking for:</strong> ${config}</p>
        </div>
        <div style="text-align:center;padding:24px;">
          <div class="typing-indicator" style="justify-content:center;">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
          <p style="font-size:13px;color:var(--text-muted);margin-top:8px;">Lead Qualifier Agent (Groq) analyzing...</p>
        </div>
      </div>
    </div>
  `;

  try {
    const result = await apiFetch('/api/leads/qualify', {
      method: 'POST',
      body: JSON.stringify({ name, budget, city, configuration: config, occupation })
    });

    const q = result.qualification;
    const scoreColor = q.score >= 80 ? 'var(--coral)' : q.score >= 50 ? 'var(--gold)' : 'var(--text-muted)';

    modal.querySelector('.modal-content').innerHTML = `
      <button class="modal-close" onclick="document.getElementById('qualifyModal').innerHTML=''">&times;</button>
      <h2 style="font-family:'Sora',sans-serif;font-size:20px;font-weight:800;margin-bottom:16px;">AI Qualification Result</h2>
      <div style="text-align:center;padding:24px;background:var(--bg);border-radius:12px;margin-bottom:16px;">
        <div style="font-family:'Sora',sans-serif;font-size:48px;font-weight:800;color:${scoreColor};">${q.score}/100</div>
        <div style="font-size:14px;font-weight:700;color:${scoreColor};">${q.category}</div>
      </div>
      <div style="font-size:14px;line-height:1.8;">
        <p><strong>Recommended Project:</strong> ${q.recommended_project}</p>
        <p><strong>Reasoning:</strong> ${q.reasoning}</p>
        <p><strong>Next Action:</strong> ${q.next_action}</p>
      </div>
      <div class="response-meta" style="margin-top:16px;">
        <span>&#129302; ${result.agent_used}</span>
      </div>
    `;
  } catch (err) {
    modal.innerHTML = '';
    console.error('Qualification error:', err);
  }
}
