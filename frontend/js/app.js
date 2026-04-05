// ========== OneGroup AI Command Center - App Router ==========

window.pages = {};

const routes = {
  '': 'dashboard',
  '#dashboard': 'dashboard',
  '#chat': 'chat',
  '#projects': 'projects',
  '#leads': 'leads',
  '#analytics': 'analytics',
  '#reports': 'reports'
};

function renderPage(page) {
  const content = document.getElementById('mainContent');
  if (!content) return;

  // Update active nav
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });

  // Render page
  const pageModule = window.pages[page];
  if (pageModule && pageModule.render) {
    content.innerHTML = '';
    pageModule.render(content);
  }
}

// Router
function handleRoute() {
  const page = routes[location.hash] || 'dashboard';
  renderPage(page);
}

window.addEventListener('hashchange', handleRoute);
window.addEventListener('DOMContentLoaded', () => {
  handleRoute();
  checkSystemStatus();
  setupMobileNav();
});

// System status checks
async function checkSystemStatus() {
  const geminiDot = document.getElementById('gemini-status');
  const groqDot = document.getElementById('groq-status');

  geminiDot.className = 'status-dot checking';
  groqDot.className = 'status-dot checking';

  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      geminiDot.className = 'status-dot online';
      groqDot.className = 'status-dot online';
    }
  } catch {
    geminiDot.className = 'status-dot offline';
    groqDot.className = 'status-dot offline';
  }
}

// Mobile nav
function setupMobileNav() {
  const toggle = document.getElementById('mobileToggle');
  const sidebar = document.getElementById('sidebar');

  if (toggle) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth <= 860) {
        sidebar.classList.remove('open');
      }
    });
  });
}

// Utility: Animated counter
function animateCounter(element, target, duration = 1000, prefix = '', suffix = '') {
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
    const current = Math.round(start + (target - start) * eased);
    element.textContent = prefix + current.toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// Utility: Simple markdown-like formatting
function formatResponse(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n/g, '<br>');
}

// Utility: API fetch wrapper
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Utility: Create skeleton loader
function createSkeleton(count = 3) {
  let html = '';
  for (let i = 0; i < count; i++) {
    html += `<div class="skeleton" style="height: 120px; margin-bottom: 16px;"></div>`;
  }
  return html;
}
