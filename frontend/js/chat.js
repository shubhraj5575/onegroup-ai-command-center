// ========== AI Chat Page - The Showpiece ==========

window.pages.chat = {
  messages: [],

  render(container) {
    container.innerHTML = `
      <div class="chat-container">
        <div class="chat-header">
          <div class="chat-header-icon">&#129504;</div>
          <div>
            <h3>AI Command Center</h3>
            <p>Ask anything about OneGroup projects, leads, or markets</p>
          </div>
        </div>

        <div class="chat-messages" id="chatMessages">
          <div class="message assistant">
            <div class="message-bubble">
              Welcome to the <strong>OneGroup AI Command Center</strong>. I'm your orchestrator - I'll analyze your question and route it to the right specialist agent:<br><br>
              &#127959; <strong>Project Status Agent</strong> - Construction progress & milestones<br>
              &#127919; <strong>Lead Qualifier Agent</strong> - Lead scoring & property matching<br>
              &#128200; <strong>Market Analyst Agent</strong> - Price trends & competitor analysis<br>
              &#128203; <strong>Report Generator Agent</strong> - Formatted reports & summaries<br><br>
              Try one of the suggestions below, or ask your own question!
            </div>
          </div>
        </div>

        <div class="chat-suggestions" id="chatSuggestions">
          <button class="suggestion-chip" onclick="window.pages.chat.sendMessage('What is the construction status of The Saavira in Gurugram?')">&#127959; Saavira construction status</button>
          <button class="suggestion-chip" onclick="window.pages.chat.sendMessage('Score this lead: Budget 3 Crore, looking for 4BHK in Gurugram, IT professional')">&#127919; Score a lead</button>
          <button class="suggestion-chip" onclick="window.pages.chat.sendMessage('Compare the real estate markets of Mohali and Gurugram')">&#128200; Compare markets</button>
          <button class="suggestion-chip" onclick="window.pages.chat.sendMessage('Generate a weekly project progress report for all ongoing projects')">&#128203; Generate report</button>
        </div>

        <div class="chat-input-area">
          <input type="text" class="chat-input" id="chatInput" placeholder="Ask about projects, leads, markets, or request a report..."
            onkeypress="if(event.key==='Enter') window.pages.chat.sendFromInput()">
          <button class="chat-send" id="chatSend" onclick="window.pages.chat.sendFromInput()">Send</button>
        </div>
      </div>
    `;
  },

  sendFromInput() {
    const input = document.getElementById('chatInput');
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    this.sendMessage(msg);
  },

  async sendMessage(message) {
    const messagesDiv = document.getElementById('chatMessages');
    const sendBtn = document.getElementById('chatSend');
    const suggestionsDiv = document.getElementById('chatSuggestions');

    // Hide suggestions after first use
    if (suggestionsDiv) suggestionsDiv.style.display = 'none';

    // Disable send button
    sendBtn.disabled = true;

    // Add user message
    messagesDiv.innerHTML += `
      <div class="message user">
        <div class="message-bubble">${this.escapeHtml(message)}</div>
      </div>
    `;

    // Add routing card (orchestrator analyzing)
    const routingId = 'routing-' + Date.now();
    messagesDiv.innerHTML += `
      <div class="message assistant" id="${routingId}">
        <div class="agent-routing-card">
          <div class="routing-header">
            <div class="routing-brain">&#129504;</div>
            <span>Orchestrator analyzing your query...</span>
          </div>
          <div class="agent-icons-row">
            <div class="agent-icon-box" data-agent="PROJECT_STATUS">
              <span class="icon">&#127959;</span>
              <span class="label">Project Status</span>
            </div>
            <div class="agent-icon-box" data-agent="LEAD_QUALIFIER">
              <span class="icon">&#127919;</span>
              <span class="label">Lead Qualifier</span>
            </div>
            <div class="agent-icon-box" data-agent="MARKET_ANALYST">
              <span class="icon">&#128200;</span>
              <span class="label">Market Analyst</span>
            </div>
            <div class="agent-icon-box" data-agent="REPORT_GENERATOR">
              <span class="icon">&#128203;</span>
              <span class="label">Report Gen</span>
            </div>
          </div>
          <div class="routing-result" id="${routingId}-result" style="display:none;"></div>
          <div class="routing-reasoning" id="${routingId}-reasoning" style="display:none;"></div>
        </div>
      </div>
    `;

    // Add typing indicator
    const typingId = 'typing-' + Date.now();
    messagesDiv.innerHTML += `
      <div class="message assistant" id="${typingId}">
        <div class="message-bubble">
          <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        </div>
      </div>
    `;

    this.scrollToBottom();

    try {
      const response = await apiFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message })
      });

      // Animate agent selection
      const routingCard = document.getElementById(routingId);
      if (routingCard) {
        const selectedAgent = routingCard.querySelector(`[data-agent="${response.agent_selected}"]`);
        if (selectedAgent) {
          selectedAgent.classList.add('selected');
        }

        const resultDiv = document.getElementById(`${routingId}-result`);
        if (resultDiv) {
          resultDiv.style.display = 'flex';
          resultDiv.innerHTML = `
            <strong style="color:var(--gold);">${response.agent_name}</strong>
            <span>&bull;</span>
            <span>Confidence:</span>
            <div class="confidence-bar">
              <div class="confidence-fill" style="width: ${Math.round(response.confidence * 100)}%"></div>
            </div>
            <span>${Math.round(response.confidence * 100)}%</span>
            <span>&bull;</span>
            <span>${response.agent_model}</span>
          `;
        }

        const reasoningDiv = document.getElementById(`${routingId}-reasoning`);
        if (reasoningDiv && response.reasoning) {
          reasoningDiv.style.display = 'block';
          reasoningDiv.textContent = response.reasoning;
        }
      }

      // Remove typing indicator
      const typingEl = document.getElementById(typingId);
      if (typingEl) typingEl.remove();

      // Add agent response
      messagesDiv.innerHTML += `
        <div class="message assistant" style="animation: fadeInUp 0.3s ease;">
          <div class="message-bubble">${formatResponse(response.response)}</div>
          <div class="response-meta">
            <span>&#129302; ${response.agent_name}</span>
            <span>&#9889; ${response.agent_model}</span>
            <span>&#9201; ${response.response_time_ms}ms</span>
            ${response.cached ? '<span>&#128230; Cached</span>' : ''}
          </div>
        </div>
      `;

    } catch (err) {
      // Remove typing indicator
      const typingEl = document.getElementById(typingId);
      if (typingEl) typingEl.remove();

      messagesDiv.innerHTML += `
        <div class="message assistant">
          <div class="message-bubble" style="border-color: var(--coral); background: var(--coral-light);">
            Sorry, I encountered an error. Please make sure your API keys are configured and try again.<br>
            <small style="color:var(--text-muted);">${err.message}</small>
          </div>
        </div>
      `;
    }

    sendBtn.disabled = false;
    this.scrollToBottom();
  },

  scrollToBottom() {
    const messagesDiv = document.getElementById('chatMessages');
    if (messagesDiv) {
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};
