// ============================================================
// SQL GRIND — Main App Logic
// Handles navigation, rendering, theming, and fonts
// ============================================================

// Global utilities
function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

class App {
  constructor() {
    this.contentContainer = document.getElementById('main-content');
    this.navContainer = document.getElementById('nav-menu');
    this.titleElement = document.getElementById('current-section-title');
    
    this.practiceController = new PracticeController();
    this.aiChat = new AIChatController();
    
    this.currentSectionId = 'all';
    
    // Settings
    this.theme = localStorage.getItem('sql-theme') || 'light';
    this.fontFamily = localStorage.getItem('sql-font') || 'inter';
    this.fontSize = parseInt(localStorage.getItem('sql-fontsize')) || 14;
    
    this.init();
  }

  init() {
    this.applySettings();
    this.renderNav();
    this.renderAllSections();
    this.setupEventListeners();
    
    this.practiceController.init('practice-container');
    this.aiChat.init('chat-panel', 'chat-overlay', 'chat-fab', 'chat-close');
    
    this.showSection('all');
  }

  // ──────────────────────────────────────────
  // Rendering
  // ──────────────────────────────────────────

  renderNav() {
    this.navContainer.innerHTML = '';
    
    // Add "All Patterns"
    let allBtn = document.createElement('button');
    allBtn.className = 'nav-item active';
    allBtn.id = 'nav-all';
    allBtn.innerHTML = `<span class="nav-item-icon">🧠</span><span class="nav-item-text">All Guides</span>`;
    allBtn.onclick = () => this.showSection('all');
    this.navContainer.appendChild(allBtn);
    
    let div = document.createElement('div');
    div.className = 'nav-divider';
    this.navContainer.appendChild(div);

    // Categories label
    let lbl = document.createElement('div');
    lbl.className = 'nav-label';
    lbl.textContent = 'Patterns';
    this.navContainer.appendChild(lbl);

    PATTERNS_DATA.categories.forEach(cat => {
      let btn = document.createElement('button');
      btn.className = 'nav-item';
      btn.id = `nav-${cat.id}`;
      btn.innerHTML = `<span class="nav-item-icon">${cat.icon}</span><span class="nav-item-text">${cat.title.split('—')[0]}</span>`;
      btn.onclick = () => this.showSection(cat.id);
      this.navContainer.appendChild(btn);
    });
  }

  renderAllSections() {
    // Decision Guides (All)
    this.renderDecisionGuides();
    
    // Categories
    PATTERNS_DATA.categories.forEach(cat => this.renderCategory(cat));
  }

  renderDecisionGuides() {
    let html = `
      <div id="section-all" class="section-view active">
        <div class="section-header">
          <div class="section-icon" style="background:#EDE9FE; color:#5B21B6">🧠</div>
          <div>
            <div class="section-title">Quick Decision Guide</div>
            <div class="section-subtitle">Read the question keyword → pick the right pattern instantly</div>
          </div>
        </div>
    `;

    PATTERNS_DATA.decisionGuides.forEach(gd => {
      html += `<div class="decision-tree"><div class="dt-question">${gd.question}</div><div class="dt-row">`;
      gd.items.forEach(item => {
        html += `<div class="dt-item"><span class="dt-condition">${item.condition}</span><span class="dt-answer">${item.answer}</span></div>`;
      });
      html += `</div></div>`;
    });

    html += `
        <div class="quick-ref">
          <div class="quick-ref-title">Pattern → Function Quick Reference</div>
          <div class="quick-ref-pills">
            ${PATTERNS_DATA.quickRef.map(p => `<span class="pill pill-${p.color}">${p.text}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    this.contentContainer.insertAdjacentHTML('beforeend', html);
  }

  renderCategory(cat) {
    let html = `
      <div id="section-${cat.id}" class="section-view">
        <div class="section-header">
          <div class="section-icon" style="background:${cat.iconBg}">${cat.icon}</div>
          <div>
            <div class="section-title">${cat.title}</div>
            <div class="section-subtitle">${cat.subtitle}</div>
          </div>
        </div>
    `;

    // References / Core Insights / Tips
    if (cat.coreInsight) {
      html += `<div class="insight-box"><div class="tip-label">${cat.coreInsight.label}</div>${cat.coreInsight.text}</div>`;
    }
    
    if (cat.tips) {
      cat.tips.forEach(tip => {
        html += `<div class="tip-box tip-${tip.type}"><div class="tip-label">${tip.label}</div>${tip.text}</div>`;
      });
    }

    if (cat.referenceTable) {
      html += `
        <div class="ref-card">
          <table class="ref-table">
            <thead>
              <tr>${cat.referenceTable.columns.map(c => `<th>${c}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${cat.referenceTable.rows.map(row => `<tr>${row.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (cat.anatomy) {
      html += `
        <div class="anatomy-card">
          <div class="card-header" style="border:none; padding-bottom:8px">
            <div class="card-title">${cat.anatomy.title}</div>
            <span class="tag tag-key">Must Know</span>
          </div>
          <div class="code-block-wrapper">
            <button class="copy-btn" onclick="app.copyCode(this)"><span>Copy</span><span class="copy-icon">📋</span></button>
            <div class="code-block">${this.highlightSQL(escapeHtml(cat.anatomy.sql))}</div>
          </div>
          <div class="pill-row" style="border-top:1px solid var(--border-tertiary)">
            ${cat.anatomy.pills.map(p => `<span class="pill pill-${p.color}">${p.text}</span>`).join('')}
          </div>
        </div>
      `;
    }

    // Pattern Cards
    html += `<div class="cards-grid">`;
    if (cat.patterns) {
      cat.patterns.forEach((pat, index) => {
        const id = `${cat.id}-pat-${index}`;
        html += `
          <div class="pattern-card" id="${id}">
            <div class="card-header">
              <div>
                <div class="card-title">${pat.title}</div>
                <div class="card-desc">${pat.desc}</div>
              </div>
              <span class="tag tag-${pat.difficulty}">${pat.difficulty}</span>
            </div>
            
            <div class="code-block-wrapper">
              <button class="copy-btn" onclick="app.copyCode(this)"><span>Copy</span></button>
              <div class="code-block">${this.highlightSQL(escapeHtml(pat.sql))}</div>
            </div>
            
            ${pat.tables ? `
            <div class="tables-section">
              <button class="tables-toggle" onclick="app.toggleCardTables('${id}')">
                <span>View Schema & Data (${pat.tables.length})</span>
                <span class="tables-toggle-icon" id="${id}-icon">▼</span>
              </button>
              <div class="tables-content" id="${id}-tables">
                ${this.practiceController.renderTables(pat.tables)}
              </div>
            </div>
            ` : ''}

            <div class="card-footer">
              <div class="when-label">${pat.whenToUse.label}</div>
              <div class="when-text">${pat.whenToUse.text}</div>
            </div>
          </div>
        `;
      });
    }
    html += `</div></div>`; // End cards-grid and section-view

    this.contentContainer.insertAdjacentHTML('beforeend', html);
  }

  // ──────────────────────────────────────────
  // Interactions
  // ──────────────────────────────────────────

  showSection(id) {
    // Hide all
    document.querySelectorAll('.section-view').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    
    // Show target
    document.getElementById(`section-${id}`).classList.add('active');
    document.getElementById(`nav-${id}`).classList.add('active');
    window.scrollTo(0, 0);
    
    // Update title
    const selected = id === 'all' ? {title: 'Decision Guide'} : PATTERNS_DATA.categories.find(c => c.id === id);
    this.titleElement.textContent = selected.title.split('—')[0];
    
    // Mobile sidebar close
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('mobile-overlay').classList.remove('visible');

    // Inform AI
    this.aiChat.setContext(id === 'all' ? 'All Patterns' : selected.title);

    // Render Practice
    if (id !== 'all') {
      this.practiceController.render(PATTERNS_DATA.categories.find(c => c.id === id));
    } else {
      document.getElementById('practice-container').style.display = 'none';
    }
  }

  toggleCardTables(cardId) {
    const content = document.getElementById(`${cardId}-tables`);
    const icon = document.getElementById(`${cardId}-icon`);
    const toggleBtn = icon.parentElement;
    
    if (content.classList.contains('open')) {
      content.classList.remove('open');
      toggleBtn.classList.remove('open');
    } else {
      content.classList.add('open');
      toggleBtn.classList.add('open');
    }
  }

  async copyCode(btnElement) {
    const codeBlock = btnElement.nextElementSibling;
    const text = codeBlock.textContent; // Preserves newlines
    
    try {
      await navigator.clipboard.writeText(text);
      const span = btnElement.querySelector('span');
      span.textContent = 'Copied!';
      btnElement.classList.add('copied');
      setTimeout(() => {
        span.textContent = 'Copy';
        btnElement.classList.remove('copied');
      }, 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  }

  // Very simple SQL highligher
  highlightSQL(sql) {
    const kws = ['SELECT','FROM','WHERE','GROUP BY','HAVING','ORDER BY','LIMIT','JOIN','LEFT JOIN','RIGHT JOIN','INNER JOIN','FULL OUTER JOIN','CROSS JOIN','ON','AS','WITH','OVER','PARTITION BY','ROWS BETWEEN','UNBOUNDED PRECEDING','CURRENT ROW','AND','OR','NOT','EXISTS','IS NULL','IS NOT NULL','CASE','WHEN','THEN','ELSE','END','WITH RECURSIVE','UNION ALL','UNION','USING'];
    const fns = ['COUNT','SUM','AVG','MIN','MAX','RANK','DENSE_RANK','ROW_NUMBER','LAG','LEAD','FIRST_VALUE','LAST_VALUE','PERCENT_RANK','CUME_DIST','EXTRACT','DATE_TRUNC','COALESCE','NULLIF'];
    
    let res = sql;
    
    // Comments
    res = res.replace(/(--.*$)/gm, '<span class="syn-cm">$1</span>');
    
    // Strings
    res = res.replace(/('[^']*')/g, '<span class="syn-str">$1</span>');
    
    // Numbers
    res = res.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="syn-num">$1</span>');
    
    // Highlighting must not conflict with HTML tags, we do simple replace
    kws.forEach(kw => {
      const reg = new RegExp(`\\b(${kw})\\b`, 'gi');
      res = res.replace(reg, '<span class="syn-kw">$1</span>');
    });
    
    fns.forEach(fn => {
      const reg = new RegExp(`\\b(${fn})\\b`, 'gi');
      res = res.replace(reg, '<span class="syn-fn">$1</span>');
    });
    
    return res;
  }

  // ──────────────────────────────────────────
  // Settings & Theme
  // ──────────────────────────────────────────

  setupEventListeners() {
    // Mobile menu
    document.getElementById('mobile-menu').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('mobile-overlay').classList.add('visible');
    });
    
    document.getElementById('mobile-overlay').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('mobile-overlay').classList.remove('visible');
    });

    // Settings dropdown
    document.getElementById('settings-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('settings-dropdown').classList.toggle('visible');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#settings-dropdown') && !e.target.closest('#settings-btn')) {
        document.getElementById('settings-dropdown').classList.remove('visible');
      }
    });

    // Themes
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.theme = btn.dataset.val;
        this.saveAndApplySettings();
      });
    });

    // Fonts
    document.querySelectorAll('.font-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.fontFamily = btn.dataset.val;
        this.saveAndApplySettings();
      });
    });

    // Font Size
    const fsSlider = document.getElementById('fs-slider');
    const fsTop = document.getElementById('top-fs-slider');
    
    const updateSize = (val) => {
      this.fontSize = parseInt(val);
      this.saveAndApplySettings();
    };

    if(fsSlider) fsSlider.addEventListener('input', (e) => updateSize(e.target.value));
    if(fsTop) fsTop.addEventListener('input', (e) => updateSize(e.target.value));
  }

  saveAndApplySettings() {
    localStorage.setItem('sql-theme', this.theme);
    localStorage.setItem('sql-font', this.fontFamily);
    localStorage.setItem('sql-fontsize', this.fontSize);
    this.applySettings();
  }

  applySettings() {
    // Theme
    document.documentElement.setAttribute('data-theme', this.theme);
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.val === this.theme));
    
    // Font
    const root = document.documentElement;
    if (this.fontFamily === 'inter') {
      root.style.setProperty('--font-body', "'Inter', sans-serif");
      root.style.setProperty('--font-heading', "'Inter', sans-serif");
    } else if (this.fontFamily === 'sora') {
      root.style.setProperty('--font-body', "'Sora', sans-serif");
      root.style.setProperty('--font-heading', "'Sora', sans-serif");
    } else if (this.fontFamily === 'outfit') {
      root.style.setProperty('--font-body', "'Outfit', sans-serif");
      root.style.setProperty('--font-heading', "'Outfit', sans-serif");
    }
    document.querySelectorAll('.font-btn').forEach(b => b.classList.toggle('active', b.dataset.val === this.fontFamily));
    
    // Font Size
    root.style.setProperty('--font-size-base', `${this.fontSize}px`);
    document.querySelectorAll('#fs-val').forEach(el => el.textContent = this.fontSize);
    if(document.getElementById('fs-slider')) document.getElementById('fs-slider').value = this.fontSize;
    if(document.getElementById('top-fs-slider')) document.getElementById('top-fs-slider').value = this.fontSize;
  }
}

// Init
let app;
window.addEventListener('DOMContentLoaded', () => {
  app = new App();
});
