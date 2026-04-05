// ========== Reports Page ==========

window.pages.reports = {
  render(container) {
    container.innerHTML = `
      <div class="page-header">
        <h1>Report Generator</h1>
        <p>AI-powered reports using the Report Generator Agent (Groq)</p>
      </div>

      <div class="report-actions" id="reportTypes">
        <button class="report-btn active" data-type="executive_summary" onclick="window.pages.reports.selectType(this)">Executive Summary</button>
        <button class="report-btn" data-type="weekly_progress" onclick="window.pages.reports.selectType(this)">Weekly Progress</button>
        <button class="report-btn" data-type="lead_pipeline" onclick="window.pages.reports.selectType(this)">Lead Pipeline</button>
        <button class="report-btn" data-type="market_intelligence" onclick="window.pages.reports.selectType(this)">Market Intelligence</button>
      </div>

      <div style="display:flex;gap:12px;align-items:center;margin-bottom:24px;">
        <select id="reportCity" style="padding:10px 16px;border-radius:10px;border:1px solid var(--border);font-family:'Plus Jakarta Sans',sans-serif;font-size:14px;background:var(--bg-card);">
          <option value="">All Cities</option>
          <option value="Gurugram">Gurugram</option>
          <option value="Mohali">Mohali</option>
          <option value="Rohtak">Rohtak</option>
          <option value="Bhiwadi">Bhiwadi</option>
          <option value="Bahadurgarh">Bahadurgarh</option>
        </select>
        <button class="chat-send" onclick="window.pages.reports.generate()" id="generateBtn">Generate Report</button>
      </div>

      <div id="reportOutput"></div>
    `;
  },

  selectedType: 'executive_summary',

  selectType(btn) {
    document.querySelectorAll('#reportTypes .report-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    this.selectedType = btn.dataset.type;
  },

  async generate() {
    const city = document.getElementById('reportCity').value;
    const outputDiv = document.getElementById('reportOutput');
    const generateBtn = document.getElementById('generateBtn');

    generateBtn.disabled = true;
    generateBtn.textContent = 'Generating...';

    outputDiv.innerHTML = `
      <div class="report-output" style="text-align:center;padding:48px;">
        <div class="typing-indicator" style="justify-content:center;margin-bottom:16px;">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
        <p style="color:var(--text-muted);font-size:14px;">Report Generator Agent is compiling your ${this.selectedType.replace(/_/g, ' ')} report...</p>
      </div>
    `;

    try {
      const result = await apiFetch('/api/reports/generate', {
        method: 'POST',
        body: JSON.stringify({
          report_type: this.selectedType,
          city: city || null
        })
      });

      outputDiv.innerHTML = `
        <div class="report-output">
          ${formatResponse(result.report)}
        </div>
        <div class="response-meta" style="margin-top:12px;">
          <span>&#129302; ${result.agent_used}</span>
          <span>&#9201; ${result.generation_time_ms}ms</span>
          <span>&#128196; ${this.selectedType.replace(/_/g, ' ')}</span>
          ${city ? `<span>&#127961; ${city}</span>` : ''}
        </div>
      `;
    } catch (err) {
      outputDiv.innerHTML = `
        <div class="report-output" style="border-color:var(--coral);color:var(--coral);">
          Error generating report. Please check your API keys and try again.<br>
          <small>${err.message}</small>
        </div>
      `;
    }

    generateBtn.disabled = false;
    generateBtn.textContent = 'Generate Report';
  }
};
