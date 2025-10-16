/**
 * Chat Module - Handles chat functionality and message management
 */

const Chat = {
  // Message storage
  messages: [],

  // Bot response templates
  botResponses: {
    greetings: [
      "Hello! I'm Pidima Assistant. How can I help you today?",
      "Hi there! I'm here to assist you with documentation and answer your questions.",
      "Welcome! I'm your AI documentation assistant. What would you like to know?",
    ],
    capabilities: [
      "I can help you with:\n• Documentation questions\n• Code explanations\n• Project guidance\n• File analysis\n• General assistance",
      "My capabilities include:\n• Answering technical questions\n• Helping with documentation\n• Analyzing code and files\n• Providing project guidance\n• Offering suggestions and examples",
    ],
    examples: [
      "Here are some things you can ask me:\n• 'Explain this code snippet'\n• 'Help me write documentation'\n• 'What's the best practice for...'\n• 'Review this file structure'",
      "I can assist with various tasks:\n• Code review and explanations\n• Documentation writing\n• Best practices guidance\n• Project structure advice\n• Technical problem solving",
    ],
    documentation: [
      "I'd be happy to help with documentation! You can:\n• Ask me to review existing docs\n• Get help writing new documentation\n• Learn about documentation best practices\n• Get templates for common doc types",
      "Documentation assistance available:\n• Writing clear, concise docs\n• Structuring information effectively\n• Creating user guides and API docs\n• Reviewing and improving existing documentation",
    ],
    fallback: [
      "That's an interesting question! Could you provide more details so I can give you a better answer?",
      "I'd like to help you with that. Can you tell me more about what you're looking for?",
      "I'm here to assist! Could you elaborate on your question or provide more context?",
      "Great question! To give you the most helpful response, could you share more details about what you need?",
    ],
    fileReceived: [
      "Thanks for sharing that file! I can see it's a {fileType}. How would you like me to help with it?",
      "I've received your {fileType} file. What would you like me to do with it?",
      "File received! I can help analyze, review, or answer questions about your {fileType}.",
    ],
  },

  /**
   * Initialize chat module
   */
  init() {
    this.loadMessages();
    this.setupResponsePatterns();
  },
  /**
   * Load messages from storage
   */
  loadMessages() {
    const savedMessages = StorageManager.loadMessages();
    this.messages = savedMessages; // Will be empty array if no saved messages
    if (savedMessages.length > 0) {
      this.renderSavedMessages();
    }
  },

  /**
   * Render previously saved messages
   */
  renderSavedMessages() {
    // Clear welcome message if it exists
    const welcomeMessage = document.querySelector(".welcome-message");
    if (welcomeMessage) {
      welcomeMessage.remove();
    }

    // Render each saved message
    this.messages.forEach((message) => {
      UI.renderMessage(message);
    });
  },

  /**
   * Setup response patterns for bot intelligence
   */
  setupResponsePatterns() {
    this.responsePatterns = [
      {
        patterns: [/hello/i, /hi/i, /hey/i, /greetings/i],
        responses: this.botResponses.greetings,
      },
      {
        patterns: [
          /help/i,
          /what.*can.*you.*do/i,
          /capabilities/i,
          /features/i,
        ],
        responses: this.botResponses.capabilities,
      },
      {
        patterns: [/example/i, /show.*me/i, /demonstrate/i],
        responses: this.botResponses.examples,
      },
      {
        patterns: [/documentation/i, /docs/i, /document/i, /write/i],
        responses: this.botResponses.documentation,
      },
      {
        patterns: [/thank/i, /thanks/i, /appreciate/i],
        responses: [
          "You're welcome! Happy to help!",
          "Glad I could assist!",
          "Anytime! Feel free to ask more questions.",
        ],
      },
      {
        patterns: [/bye/i, /goodbye/i, /see.*you/i],
        responses: [
          "Goodbye! Feel free to come back anytime.",
          "See you later! I'm here whenever you need help.",
          "Take care! Don't hesitate to reach out if you need assistance.",
        ],
      },
      {
        patterns: [/how.*are.*you/i, /how.*doing/i],
        responses: [
          "I'm doing great, thank you for asking! How can I help you today?",
          "I'm here and ready to help! What can I do for you?",
        ],
      },
      {
        patterns: [/what.*is.*pidima/i, /about.*pidima/i],
        responses: [
          "Pidima is an AI-powered documentation platform that helps teams create, maintain, and share knowledge effectively. I'm here to assist with documentation-related tasks!",
        ],
      },
    ];
  },

  /**
   * Send a text message
   * @param {string} text - Message text
   */
  sendMessage(text) {
    try {
      // Create user message
      const userMessage = this.createMessage(text, "user");
      this.addMessage(userMessage);
      UI.renderMessage(userMessage);

      // Simulate message status updates
      this.updateMessageStatus(userMessage.id, "delivered");
      setTimeout(() => this.updateMessageStatus(userMessage.id, "read"), 1000);

      // Generate bot response
      this.generateBotResponse(text);
    } catch (error) {
      ErrorHandler.handle(error, "sendMessage");
    }
  },

  /**
   * Send a file message
   * @param {File} file - File object
   * @param {string} preview - Preview URL for images
   */
  sendFileMessage(file, preview = null) {
    try {
      // Create user message with file
      const userMessage = this.createMessage(
        `Shared a file: ${file.name}`,
        "user",
        file,
        preview
      );
      this.addMessage(userMessage);
      UI.renderMessage(userMessage);

      // Update message status
      this.updateMessageStatus(userMessage.id, "delivered");
      setTimeout(() => this.updateMessageStatus(userMessage.id, "read"), 1000);

      // Generate bot response for file
      this.generateFileResponse(file);
    } catch (error) {
      ErrorHandler.handle(error, "sendFileMessage");
    }
  },

  /**
   * Create a message object
   * @param {string} text - Message text
   * @param {string} sender - Sender type ('user' or 'bot')
   * @param {File} file - Optional file attachment
   * @param {string} preview - Optional preview URL
   * @returns {Object} Message object
   */
  createMessage(text, sender, file = null, preview = null) {
    return {
      id: Utils.generateId(),
      text: text,
      sender: sender,
      timestamp: new Date(),
      status: "sent",
      file: file,
      preview: preview,
    };
  },

  /**
   * Add message to storage
   * @param {Object} message - Message object
   */
  addMessage(message) {
    this.messages.push(message);
    this.saveMessages();
  },

  /**
   * Save messages to storage
   */
  saveMessages() {
    // Keep only last 100 messages for performance
    if (this.messages.length > 100) {
      this.messages = this.messages.slice(-100);
    }
    StorageManager.saveMessages(this.messages);
  },

  /**
   * Generate bot response based on user input
   * @param {string} userText - User's message text
   */
  generateBotResponse(userText) {
    // Show typing indicator
    UI.showTypingIndicator();
    UI.updateStatus("Typing...");

    // Simulate thinking time
    const thinkingTime = Math.random() * 2000 + 1000; // 1-3 seconds

    setTimeout(() => {
      const response = this.getBotResponse(userText);
      const botMessage = this.createMessage(response, "bot");

      this.addMessage(botMessage);
      UI.hideTypingIndicator();
      UI.renderMessage(botMessage);
      UI.updateStatus("Online");

      // Show notification if page is not visible or chat is closed
      if (
        document.hidden ||
        UI.elements.chatPopup.classList.contains("hidden")
      ) {
        Utils.showNotification("Pidima Assistant", response);
      }
    }, thinkingTime);
  },

  /**
   * Generate bot response for file uploads
   * @param {File} file - Uploaded file
   */
  generateFileResponse(file) {
    UI.showTypingIndicator();
    UI.updateStatus("Analyzing file...");

    setTimeout(() => {
      const fileType = this.getFileType(file);
      const responses = this.botResponses.fileReceived;
      const template = Utils.getRandomItem(responses);
      const response = template.replace("{fileType}", fileType);

      const botMessage = this.createMessage(response, "bot");
      this.addMessage(botMessage);
      UI.hideTypingIndicator();
      UI.renderMessage(botMessage);
      UI.updateStatus("Online");
    }, 1500);
  },

  /**
   * Get appropriate bot response based on user input
   * @param {string} userText - User's message
   * @returns {string} Bot response
   */
  getBotResponse(userText) {
    const lowerText = userText.toLowerCase();

    // Check for pattern matches
    for (const pattern of this.responsePatterns) {
      for (const regex of pattern.patterns) {
        if (regex.test(lowerText)) {
          return Utils.getRandomItem(pattern.responses);
        }
      }
    }

    // Special responses for specific contexts
    if (lowerText.includes("code") || lowerText.includes("programming")) {
      return "I'd be happy to help with code! You can share code snippets, ask about best practices, or get explanations for specific programming concepts. What would you like to know?";
    }

    if (lowerText.includes("api") || lowerText.includes("endpoint")) {
      return "API documentation is one of my specialties! I can help you write clear API docs, explain endpoints, document parameters, or review existing API documentation. What do you need help with?";
    }

    if (lowerText.includes("markdown") || lowerText.includes("readme")) {
      return "Great choice! Markdown is perfect for documentation. I can help you with Markdown syntax, README structure, or converting existing docs to Markdown format. What specifically do you need help with?";
    }

    if (
      lowerText.includes("error") ||
      lowerText.includes("bug") ||
      lowerText.includes("problem")
    ) {
      return "I can help troubleshoot issues! Please share more details about the error or problem you're experiencing, and I'll do my best to help you find a solution.";
    }

    // Default fallback response
    return Utils.getRandomItem(this.botResponses.fallback);
  },

  /**
   * Get file type description
   * @param {File} file - File object
   * @returns {string} File type description
   */
  getFileType(file) {
    const extension = file.name.split(".").pop().toLowerCase();
    const typeMap = {
      // Images
      jpg: "image",
      jpeg: "image",
      png: "image",
      gif: "image",
      svg: "image",
      // Documents
      pdf: "PDF document",
      doc: "Word document",
      docx: "Word document",
      txt: "text file",
      // Code
      js: "JavaScript file",
      html: "HTML file",
      css: "CSS file",
      py: "Python file",
      java: "Java file",
      cpp: "C++ file",
      c: "C file",
      php: "PHP file",
      // Data
      json: "JSON file",
      xml: "XML file",
      csv: "CSV file",
      xlsx: "Excel file",
      // Archives
      zip: "ZIP archive",
      rar: "RAR archive",
      "7z": "7-Zip archive",
    };

    return typeMap[extension] || "file";
  },

  /**
   * Update message status
   * @param {string} messageId - Message ID
   * @param {string} status - New status
   */
  updateMessageStatus(messageId, status) {
    const message = this.messages.find((m) => m.id === messageId);
    if (message) {
      message.status = status;
      UI.updateMessageStatus(messageId, status);
      this.saveMessages();
    }
  },

  /**
   * Clear all messages
   */
  clearMessages() {
    this.messages = [];
    StorageManager.remove(StorageManager.KEYS.MESSAGES);

    // Clear UI - remove all rendered messages
    const messageList = document.getElementById("messageList");
    if (messageList) {
      messageList.innerHTML = "";
    }
  },

  /**
   * Search messages
   * @param {string} query - Search query
   * @returns {Array} Matching messages
   */
  searchMessages(query) {
    const lowerQuery = query.toLowerCase();
    return this.messages.filter((message) =>
      message.text.toLowerCase().includes(lowerQuery)
    );
  },

  /**
   * Get message statistics
   * @returns {Object} Message statistics
   */
  getStats() {
    const userMessages = this.messages.filter((m) => m.sender === "user");
    const botMessages = this.messages.filter((m) => m.sender === "bot");
    const filesShared = this.messages.filter((m) => m.file).length;

    return {
      total: this.messages.length,
      user: userMessages.length,
      bot: botMessages.length,
      files: filesShared,
      firstMessage: this.messages[0]?.timestamp,
      lastMessage: this.messages[this.messages.length - 1]?.timestamp,
    };
  },

  /**
   * Export chat history
   * @param {string} format - Export format ('json' or 'txt')
   * @returns {string} Exported data
   */
  exportChat(format = "json") {
    if (format === "json") {
      return JSON.stringify(this.messages, null, 2);
    } else if (format === "txt") {
      return this.messages
        .map((message) => {
          const time = new Date(message.timestamp).toLocaleString();
          const sender = message.sender === "user" ? "You" : "Pidima Assistant";
          return `[${time}] ${sender}: ${message.text}`;
        })
        .join("\n");
    }
  },

  /**
   * Import chat history
   * @param {string} data - JSON data to import
   */
  importChat(data) {
    try {
      const importedMessages = JSON.parse(data);
      if (Array.isArray(importedMessages)) {
        this.messages = importedMessages;
        this.saveMessages();
        // Re-render messages
        UI.elements.messageList.innerHTML = "";
        this.renderSavedMessages();
      }
    } catch (error) {
      ErrorHandler.handle(error, "importChat");
    }
  },
};

// Advanced features for the chat system
const ChatFeatures = {
  /**
   * Initialize advanced features
   */
  init() {
    this.setupKeyboardShortcuts();
    this.setupNotifications();
  },

  /**
   * Setup keyboard shortcuts
   */
  setupKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      // Ctrl/Cmd + K to focus message input
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        UI.elements.messageInput.focus();
      }

      // Ctrl/Cmd + L to clear chat
      if ((e.ctrlKey || e.metaKey) && e.key === "l") {
        e.preventDefault();
        UI.clearChat();
      }

      // Ctrl/Cmd + D to toggle theme
      if ((e.ctrlKey || e.metaKey) && e.key === "d") {
        e.preventDefault();
        UI.toggleTheme();
      }

      // Escape to close modals
      if (e.key === "Escape") {
        UI.hideEmojiPicker();
        UI.hideFileModal();
      }
    });
  },

  /**
   * Setup notification system
   */
  async setupNotifications() {
    if ("Notification" in window) {
      const permission = await Utils.requestNotificationPermission();
      if (permission === "granted") {
        console.log("Notifications enabled");
      }
    }
  },

  /**
   * Add message reactions (future feature)
   * @param {string} messageId - Message ID
   * @param {string} reaction - Reaction emoji
   */
  addReaction(messageId, reaction) {
    // Placeholder for future implementation
    console.log(`Added reaction ${reaction} to message ${messageId}`);
  },

  /**
   * Copy message text to clipboard
   * @param {string} messageId - Message ID
   */
  async copyMessage(messageId) {
    const message = Chat.messages.find((m) => m.id === messageId);
    if (message) {
      const success = await Utils.copyToClipboard(message.text);
      if (success) {
        UI.showError("Message copied to clipboard!"); // Reusing error notification for success
      }
    }
  },
};
