// ============================================================
// SQL Autocomplete Engine
// Provides autocomplete suggestions for SQL keywords
// ============================================================

const SQL_KEYWORDS = [
  // DQL
  'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET',
  'DISTINCT', 'ALL', 'AS', 'ON', 'USING', 'BETWEEN', 'IN', 'NOT IN', 'LIKE', 'ILIKE',
  'IS NULL', 'IS NOT NULL', 'EXISTS', 'NOT EXISTS', 'AND', 'OR', 'NOT', 'CASE', 'WHEN',
  'THEN', 'ELSE', 'END',
  // Joins
  'JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN', 'CROSS JOIN',
  'LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'NATURAL JOIN', 'SELF JOIN',
  // Window
  'OVER', 'PARTITION BY', 'ROWS BETWEEN', 'RANGE BETWEEN', 'UNBOUNDED PRECEDING',
  'CURRENT ROW', 'UNBOUNDED FOLLOWING', 'PRECEDING', 'FOLLOWING',
  // Set
  'UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT',
  // CTE
  'WITH', 'WITH RECURSIVE', 'RECURSIVE',
  // Aggregates
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'GROUP_CONCAT', 'STRING_AGG', 'ARRAY_AGG',
  'COUNT(*)', 'COUNT(DISTINCT',
  // Window Functions
  'ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE(', 'LAG(', 'LEAD(',
  'FIRST_VALUE(', 'LAST_VALUE(', 'NTH_VALUE(', 'CUME_DIST()', 'PERCENT_RANK()',
  'PERCENTILE_CONT(', 'PERCENTILE_DISC(',
  // Date/Time
  'DATE_TRUNC(', 'DATE_FORMAT(', 'EXTRACT(', 'DATEADD(', 'DATEDIFF(',
  'DATE_PART(', 'AGE(', 'NOW()', 'CURRENT_DATE', 'CURRENT_TIMESTAMP',
  'INTERVAL', 'TO_DATE(', 'STR_TO_DATE(', 'YEAR', 'MONTH', 'DAY', 'QUARTER',
  'WITHIN GROUP',
  // String
  'CONCAT(', 'SUBSTRING(', 'SPLIT_PART(', 'LENGTH(', 'TRIM(', 'UPPER(', 'LOWER(',
  'REPLACE(', 'REGEXP_REPLACE(', 'LEFT(', 'RIGHT(', 'POSITION(', 'CHAR_LENGTH(',
  'SUBSTRING_INDEX(',
  // NULL/Type
  'COALESCE(', 'NULLIF(', 'IFNULL(', 'CAST(', 'CONVERT(', 'FILTER (',
  // Other Functions
  'ABS(', 'CEIL(', 'FLOOR(', 'ROUND(', 'MOD(', 'POWER(', 'SQRT(',
  'GREATEST(', 'LEAST(', 'GENERATE_SERIES(',
  // Sort
  'ASC', 'DESC', 'NULLS FIRST', 'NULLS LAST',
  // DML
  'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
  // DDL
  'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE', 'ADD COLUMN', 'PRIMARY KEY',
  'FOREIGN KEY', 'REFERENCES', 'INDEX', 'UNIQUE', 'DEFAULT', 'NOT NULL',
  // Grouping
  'ROLLUP', 'CUBE', 'GROUPING SETS', 'GROUPING(',
  // Types
  'INTEGER', 'VARCHAR', 'TEXT', 'BOOLEAN', 'DATE', 'TIMESTAMP', 'DECIMAL',
  'FLOAT', 'NUMERIC', 'BIGINT', 'SMALLINT', 'SERIAL',
  // Misc
  'TRUE', 'FALSE', 'NULL'
];

class SQLAutocomplete {
  constructor(textarea, popup) {
    this.textarea = textarea;
    this.popup = popup;
    this.items = [];
    this.selectedIndex = -1;
    this.isVisible = false;

    this.textarea.addEventListener('input', () => this.onInput());
    this.textarea.addEventListener('keydown', (e) => this.onKeyDown(e));
    this.textarea.addEventListener('blur', () => {
      setTimeout(() => this.hide(), 200);
    });

    document.addEventListener('click', (e) => {
      if (!this.popup.contains(e.target) && e.target !== this.textarea) {
        this.hide();
      }
    });
  }

  onInput() {
    const cursorPos = this.textarea.selectionStart;
    const text = this.textarea.value.substring(0, cursorPos);
    const match = text.match(/[A-Z_a-z]+$/);

    if (!match || match[0].length < 2) {
      this.hide();
      return;
    }

    const prefix = match[0].toUpperCase();
    const matches = SQL_KEYWORDS.filter(kw =>
      kw.toUpperCase().startsWith(prefix) && kw.toUpperCase() !== prefix
    ).slice(0, 10);

    if (matches.length === 0) {
      this.hide();
      return;
    }

    this.show(matches, match[0].length);
  }

  show(matches, prefixLen) {
    this.items = matches;
    this.selectedIndex = 0;
    this.prefixLen = prefixLen;

    this.popup.innerHTML = matches.map((item, i) => {
      const type = this.getType(item);
      return `<div class="autocomplete-item ${i === 0 ? 'selected' : ''}" data-index="${i}">
        <span>${this.escapeHtml(item)}</span>
        <span class="autocomplete-item-type">${type}</span>
      </div>`;
    }).join('');

    // Position
    const rect = this.textarea.getBoundingClientRect();
    const coords = this.getCaretCoordinates();
    this.popup.style.left = `${coords.left + 14}px`;
    this.popup.style.top = `${coords.top + 24}px`;

    this.popup.classList.add('visible');
    this.isVisible = true;

    // Click handlers
    this.popup.querySelectorAll('.autocomplete-item').forEach(el => {
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.accept(parseInt(el.dataset.index));
      });
    });
  }

  hide() {
    this.popup.classList.remove('visible');
    this.isVisible = false;
    this.items = [];
    this.selectedIndex = -1;
  }

  onKeyDown(e) {
    if (!this.isVisible) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selectedIndex = Math.min(this.selectedIndex + 1, this.items.length - 1);
      this.updateSelection();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
      this.updateSelection();
    } else if (e.key === 'Tab' || e.key === 'Enter') {
      if (this.selectedIndex >= 0) {
        e.preventDefault();
        this.accept(this.selectedIndex);
      }
    } else if (e.key === 'Escape') {
      this.hide();
    }
  }

  accept(index) {
    const selected = this.items[index];
    const cursorPos = this.textarea.selectionStart;
    const before = this.textarea.value.substring(0, cursorPos - this.prefixLen);
    const after = this.textarea.value.substring(cursorPos);

    this.textarea.value = before + selected + ' ' + after;
    const newPos = before.length + selected.length + 1;
    this.textarea.setSelectionRange(newPos, newPos);
    this.textarea.focus();
    this.hide();
  }

  updateSelection() {
    this.popup.querySelectorAll('.autocomplete-item').forEach((el, i) => {
      el.classList.toggle('selected', i === this.selectedIndex);
    });
    // Scroll into view
    const selected = this.popup.querySelector('.selected');
    if (selected) selected.scrollIntoView({ block: 'nearest' });
  }

  getType(keyword) {
    const kw = keyword.toUpperCase();
    if (kw.includes('JOIN')) return 'join';
    if (['SELECT','FROM','WHERE','GROUP BY','HAVING','ORDER BY','LIMIT','DISTINCT','AS'].includes(kw)) return 'clause';
    if (kw.includes('(') || kw.includes(')')) return 'func';
    if (['AND','OR','NOT','BETWEEN','IN','LIKE','EXISTS','IS NULL','IS NOT NULL','CASE','WHEN','THEN','ELSE','END'].includes(kw)) return 'op';
    if (['OVER','PARTITION BY','ROWS BETWEEN','UNBOUNDED PRECEDING','CURRENT ROW'].includes(kw)) return 'window';
    if (['WITH','WITH RECURSIVE','UNION','UNION ALL','INTERSECT','EXCEPT'].includes(kw)) return 'cte';
    return 'kw';
  }

  getCaretCoordinates() {
    const { selectionStart } = this.textarea;
    const text = this.textarea.value.substring(0, selectionStart);
    const lines = text.split('\n');
    const currentLine = lines.length - 1;
    const currentCol = lines[currentLine].length;

    const style = getComputedStyle(this.textarea);
    const lineHeight = parseInt(style.lineHeight) || parseInt(style.fontSize) * 1.6;
    const charWidth = parseInt(style.fontSize) * 0.6;

    const wrapperRect = this.textarea.parentElement.getBoundingClientRect();
    const textareaRect = this.textarea.getBoundingClientRect();

    return {
      left: Math.min(currentCol * charWidth, textareaRect.width - 200),
      top: (currentLine + 1) * lineHeight - this.textarea.scrollTop
    };
  }

  escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
