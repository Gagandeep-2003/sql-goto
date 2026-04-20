// ============================================================
// SQL GRIND — AI Chat Controller (Pollinations.ai Free API)
// Integrates community-driven LLM for free contextual help
// ============================================================

const POLLINATIONS_API_URL = "https://text.pollinations.ai/";

class AIChatController {
  constructor() {
    this.history = [
      {
        role: "system",
        content: "You are an expert SQL tutor. The user is a data analyst preparing for technical interviews. Provide clear, concise answers, mostly focusing on pattern recognition, window functions, CTEs, and edge cases. Make sure to use markdown for code blocks. Be encouraging."
      },
      {
        role: "assistant",
        content: "Understood. I'm ready to help you master SQL patterns and ace your interviews!"
      }
    ];
    this.currentContext = "";
    this.isTyping = false;
  }

  init(panelId, overlayId, fabId, closeId) {
    this.panel = document.getElementById(panelId);
    this.overlay = document.getElementById(overlayId);
    this.fab = document.getElementById(fabId);
    this.closeBtn = document.getElementById(closeId);
    
    this.messagesContainer = document.getElementById('chat-messages');
    this.inputField = document.getElementById('chat-input');
    this.sendBtn = document.getElementById('chat-send-btn');
    this.typingIndicator = document.getElementById('chat-typing');

    this.fab.addEventListener('click', () => this.openChat());
    this.closeBtn.addEventListener('click', () => this.closeChat());
    this.overlay.addEventListener('click', () => this.closeChat());
    
    this.sendBtn.addEventListener('click', () => this.handleSend());
    this.inputField.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSend();
    });
    
    // Initial greeting
    this.addMessage("Hi! I'm your Free AI SQL Tutor. I automatically know which pattern you're looking at. What would you like to know?", "assistant");
  }

  setContext(categoryName) {
    this.currentContext = categoryName;
    const badge = document.getElementById('chat-context');
    if (badge) {
      badge.textContent = `Studying: ${categoryName}`;
    }
  }

  openChat() {
    this.panel.classList.add('open');
    this.overlay.classList.add('visible');
    setTimeout(() => this.inputField.focus(), 300);
  }

  closeChat() {
    this.panel.classList.remove('open');
    this.overlay.classList.remove('visible');
  }

  async handleSend() {
    const text = this.inputField.value.trim();
    if (!text || this.isTyping) return;

    this.inputField.value = '';
    this.addMessage(text, "user");
    
    this.setTyping(true);

    try {
      const response = await this.callFreeAI(text);
      this.setTyping(false);
      this.addMessage(response, "assistant");
    } catch (err) {
      console.error(err);
      this.setTyping(false);
      this.addMessage(`Error: ${err.message}`, "assistant");
    }
  }

  addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `chat-message ${sender}`;
    
    if (sender === 'assistant') {
      // Basic markdown rendering for assistant
      let html = text
        .replace(/```sql\n([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\n\n/g, '<br><br>');
      div.innerHTML = html;
    } else {
      div.textContent = text;
    }
    
    this.messagesContainer.insertBefore(div, this.typingIndicator);
    this.scrollToBottom();
  }

  setTyping(isTyping) {
    this.isOutputting = isTyping; // Prevent sending while typing
    this.sendBtn.disabled = isTyping;
    if (isTyping) {
      this.typingIndicator.classList.add('visible');
    } else {
      this.typingIndicator.classList.remove('visible');
    }
    this.scrollToBottom();
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  async callFreeAI(prompt) {
    // Add current context to the user's prompt
    let contextualizedPrompt = prompt;
    if (this.currentContext && this.currentContext !== 'All Patterns') {
      contextualizedPrompt = `(Context: I am currently studying "${this.currentContext}".)\n${prompt}`;
    }

    const payload = {
      messages: [
        ...this.history,
        { role: "user", content: contextualizedPrompt }
      ],
      model: "openai" // Defaults to GPT-4o or Claude via pollinations
    };

    const response = await fetch(POLLINATIONS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`API Connection Failed. Status: ${response.status}`);
    }

    // Pollinations returns the text straight as a string, not JSON
    const modelText = await response.text();

    // Update history
    this.history.push({ role: "user", content: contextualizedPrompt });
    this.history.push({ role: "assistant", content: modelText });

    return modelText;
  }
}
