// ============================================================
// SQL GRIND — Practice Mode
// Handles SQL Editor, Hint toggles, and Copy All feature
// ============================================================

class PracticeController {
  constructor() {
    this.autocompletes = [];
  }

  init(containerId) {
    this.container = document.getElementById(containerId);
  }

  render(category) {
    if (!category.practiceQuestions || category.practiceQuestions.length === 0) {
      this.container.innerHTML = '';
      this.container.style.display = 'none';
      return;
    }

    this.container.style.display = 'block';

    let html = `
      <div class="practice-header">
        <div class="practice-icon">✏️</div>
        <div class="practice-title">Practice Questions</div>
      </div>
    `;

    category.practiceQuestions.forEach((q, index) => {
      // Build tables schema string
      let schemaText = '';
      q.tables.forEach(table => {
        schemaText += `Table: ${table.name}\nColumns: ${table.columns.join(', ')}\n\n`;
      });

      html += `
        <div class="practice-card" data-index="${index}">
          <div class="practice-card-header">
            <div class="practice-card-title">Q${index + 1}: ${q.title}</div>
            <div class="practice-card-desc">${q.description}</div>
            ${q.hint ? `
              <button class="practice-hint-btn" onclick="app.practiceController.toggleHint(${index})">Show Hint 👀</button>
              <div class="practice-hint" id="hint-${index}">${q.hint}</div>
            ` : ''}
          </div>
          <div class="practice-tables">
            <div class="practice-tables-label">Database Schema Available</div>
            ${q.tables.map(t => `<span class="pill pill-blue" style="margin-right: 6px;">${t.name}</span>`).join('')}
            <button class="tables-toggle" style="padding: 10px 0 0;" onclick="app.practiceController.toggleTables(${index})">
              <span>View Data</span>
              <span class="tables-toggle-icon" id="t-icon-p${index}">▼</span>
            </button>
            <div class="tables-content" id="t-content-p${index}">
              ${this.renderTables(q.tables)}
            </div>
          </div>
          <div class="editor-wrapper">
            <div class="editor-label">Your Query</div>
            <textarea class="sql-editor" id="editor-${index}" placeholder="Type your SQL query here..."></textarea>
            <div class="autocomplete-popup" id="autocomplete-${index}"></div>
            <div class="editor-actions">
              <div></div>
              <button class="copy-all-btn" id="copy-all-${index}" onclick="app.practiceController.copyForChatGPT(${index})">
                <span>Copy for ChatGPT</span>
                <span>📋</span>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    this.container.innerHTML = html;

    // Initialize autocompletes
    this.autocompletes = [];
    category.practiceQuestions.forEach((q, index) => {
      const textarea = document.getElementById(`editor-${index}`);
      const popup = document.getElementById(`autocomplete-${index}`);
      if (textarea && popup) {
        this.autocompletes.push(new SQLAutocomplete(textarea, popup));
      }
    });

    this.currentCategory = category;
  }

  renderTables(tables) {
    let tablesHtml = '';
    tables.forEach(table => {
      tablesHtml += `<div class="table-wrapper">
        <div class="table-name">${table.name}</div>
        <div style="overflow-x: auto;">
          <table class="sample-table">
            <thead>
              <tr>${table.columns.map(c => `<th>${c}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${table.rows.map(row => `
                <tr>${row.map(val => `<td class="${val === null ? 'null-val' : ''}">${val === null ? 'NULL' : escapeHtml(String(val))}</td>`).join('')}</tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    });
    return tablesHtml;
  }

  toggleTables(index) {
    const content = document.getElementById(`t-content-p${index}`);
    const icon = document.getElementById(`t-icon-p${index}`);
    const toggleBtn = icon.parentElement;
    
    if (content.classList.contains('open')) {
      content.classList.remove('open');
      toggleBtn.classList.remove('open');
    } else {
      content.classList.add('open');
      toggleBtn.classList.add('open');
    }
  }

  toggleHint(index) {
    const hint = document.getElementById(`hint-${index}`);
    hint.classList.toggle('visible');
  }

  copyForChatGPT(index) {
    const q = this.currentCategory.practiceQuestions[index];
    const userQuery = document.getElementById(`editor-${index}`).value;
    
    let textToCopy = `I am practicing SQL. Please review my query for the following question.\n\n`;
    textToCopy += `Question: ${q.description}\n\n`;
    textToCopy += `Database Schema:\n`;
    
    q.tables.forEach(table => {
      textToCopy += `- Table: ${table.name}\n`;
      textToCopy += `  Columns: ${table.columns.join(', ')}\n`;
    });
    
    textToCopy += `\nMy Query:\n\`\`\`sql\n${userQuery || '-- [No query written yet]'}\n\`\`\`\n\n`;
    textToCopy += `Is my query correct? If not, please explain what's wrong and provide the right answer.`;

    navigator.clipboard.writeText(textToCopy).then(() => {
      const btn = document.getElementById(`copy-all-${index}`);
      const originalHtml = btn.innerHTML;
      btn.innerHTML = `<span>Copied! Ready to Paste</span> <span>✅</span>`;
      btn.classList.add('copied');
      
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.classList.remove('copied');
      }, 2500);
    }).catch(err => {
      console.error('Failed to copy: ', err);
      prompt("Copy this text:", textToCopy);
    });
  }
}
