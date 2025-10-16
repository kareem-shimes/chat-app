/**
 * UI Module - Handles all user interface updates and interactions
 */

const UI = {
  // DOM element cache
  elements: {},

  // Current theme
  currentTheme: "light",

  // Animation queue for smooth message rendering
  animationQueue: [],

  /**
   * Initialize UI module
   */
  init() {
    this.cacheDOMElements();
    this.bindEvents();
    this.initializeTheme();
    this.setupEmojiPicker();
    this.setupFileHandling();
    this.initializePopupState();
    this.showWelcomeMessage();
  },

  /**
   * Cache DOM elements for better performance
   */
  cacheDOMElements() {
    this.elements = {
      // Main containers
      chatContainer: document.getElementById("chatContainer"),
      messageList: document.getElementById("messageList"),
      messageInput: document.getElementById("messageInput"),
      sendButton: document.getElementById("sendButton"),

      // Popup elements
      chatTrigger: document.getElementById("chatTrigger"),
      chatPopup: document.getElementById("chatPopup"),
      chatHeader: document.getElementById("chatHeader"),
      chatBadge: document.getElementById("chatBadge"),
      minimizeChat: document.getElementById("minimizeChat"),
      closeChat: document.getElementById("closeChat"),

      // Header elements
      statusText: document.getElementById("statusText"),
      themeToggle: document.getElementById("themeToggle"),
      clearChat: document.getElementById("clearChat"),

      // Input elements
      charCount: document.getElementById("charCount"),
      emojiButton: document.getElementById("emojiButton"),
      attachButton: document.getElementById("attachButton"),

      // Typing indicator
      typingIndicator: document.getElementById("typingIndicator"),

      // Emoji picker
      emojiPicker: document.getElementById("emojiPicker"),
      emojiGrid: document.getElementById("emojiGrid"),
      closeEmojiPicker: document.getElementById("closeEmojiPicker"),

      // File modal
      fileModal: document.getElementById("fileModal"),
      fileDropZone: document.getElementById("fileDropZone"),
      fileInput: document.getElementById("fileInput"),
      browseFiles: document.getElementById("browseFiles"),
      filePreview: document.getElementById("filePreview"),
      closeFileModal: document.getElementById("closeFileModal"),
    };
  },

  /**
   * Bind event listeners
   */
  bindEvents() {
    // Popup controls
    this.elements.chatTrigger.addEventListener("click", () => this.openChat());
    this.elements.closeChat.addEventListener("click", () => this.closeChat());
    this.elements.minimizeChat.addEventListener("click", () =>
      this.minimizeChat()
    );

    // Click header when minimized to restore
    this.elements.chatHeader.addEventListener("click", (e) => {
      if (this.elements.chatPopup.classList.contains("minimized")) {
        // Don't trigger if clicking on a button in the header
        if (!e.target.closest(".btn-icon")) {
          this.minimizeChat();
        }
      }
    });

    // Message sending
    this.elements.sendButton.addEventListener("click", () =>
      this.handleSendMessage()
    );
    this.elements.messageInput.addEventListener("keydown", (e) =>
      this.handleKeyDown(e)
    );
    this.elements.messageInput.addEventListener("input", () =>
      this.handleInputChange()
    );

    // Theme toggle
    this.elements.themeToggle.addEventListener("click", () =>
      this.toggleTheme()
    );

    // Clear chat
    this.elements.clearChat?.addEventListener("click", () => this.clearChat());

    // Emoji picker
    this.elements.emojiButton.addEventListener("click", () =>
      this.toggleEmojiPicker()
    );
    this.elements.closeEmojiPicker.addEventListener("click", () =>
      this.hideEmojiPicker()
    );

    // File handling
    this.elements.attachButton.addEventListener("click", () =>
      this.showFileModal()
    );
    this.elements.browseFiles.addEventListener("click", () =>
      this.elements.fileInput.click()
    );
    this.elements.fileInput.addEventListener("change", (e) =>
      this.handleFileSelect(e)
    );
    this.elements.closeFileModal.addEventListener("click", () =>
      this.hideFileModal()
    );

    // Click outside to close modals
    document.addEventListener("click", (e) => this.handleOutsideClick(e));

    // Drag and drop
    this.setupDragAndDrop();

    // Auto-resize textarea
    this.elements.messageInput.addEventListener("input", () => {
      Utils.autoResizeTextarea(this.elements.messageInput);
    });

    // Scroll detection
    this.elements.messageList.addEventListener(
      "scroll",
      Utils.throttle(() => this.handleScroll(), 100)
    );

    // Popup dragging
    this.setupPopupDragging();
  },

  /**
   * Initialize theme system
   */
  initializeTheme() {
    // Load saved theme or detect system preference
    const savedTheme = StorageManager.loadTheme();
    const systemTheme = Utils.prefersDarkMode() ? "dark" : "light";
    const initialTheme = savedTheme || systemTheme;

    this.applyTheme(initialTheme);

    // Listen for system theme changes
    if (window.matchMedia) {
      window
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", (e) => {
          if (!StorageManager.loadTheme()) {
            this.applyTheme(e.matches ? "dark" : "light");
          }
        });
    }
  },

  /**
   * Apply theme to the application
   * @param {string} theme - Theme name ('light' or 'dark')
   */
  applyTheme(theme) {
    this.currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);

    // Update theme toggle icon
    const themeIcon = this.elements.themeToggle.querySelector(".theme-icon");
    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";

    // Save theme preference
    StorageManager.saveTheme(theme);
  },

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const newTheme = this.currentTheme === "light" ? "dark" : "light";
    this.applyTheme(newTheme);
  },

  /**
   * Setup emoji picker
   */
  setupEmojiPicker() {
    const emojis = [
      "😀",
      "",
      "😄",
      "😁",
      "😆",
      "😅",
      "😂",
      "🤣",
      "😊",
      "",
      "🙂",
      "🙃",
      "😉",
      "😌",
      "😍",
      "🥰",
      "😘",
      "�",
      "😙",
      "😚",
      "😋",
      "😛",
      "😝",
      "😜",
      "🤪",
      "🤨",
      "🧐",
      "🤓",
      "😎",
      "🤩",
      "🥳",
      "😏",
      "😒",
      "😞",
      "😔",
      "😟",
      "😕",
      "🙁",
      "☹️",
      "😣",
      "😖",
      "😫",
      "😩",
      "🥺",
      "😢",
      "😭",
      "😤",
      "😠",
      "😡",
      "🤬",
      "🤯",
      "😳",
      "🥵",
      "🥶",
      "😱",
      "😨",
      "😰",
      "😥",
      "😓",
      "🤗",
      "🤔",
      "🤭",
      "🤫",
      "🤥",
      "😶",
      "😐",
      "😑",
      "😬",
      "🙄",
      "😯",
      "😦",
      "😧",
      "😮",
      "😲",
      "🥱",
      "😴",
      "🤤",
      "😪",
      "😵",
      "🤐",
      "🥴",
      "🤢",
      "🤮",
      "🤧",
      "😷",
      "🤒",
      "🤕",
      "🤑",
      "🤠",
      "😈",
      "👿",
      "👹",
      "👺",
      "🤡",
      "💩",
      "👻",
      "💀",
      "☠️",
      "👽",
      "👾",
      "🤖",
      "🎃",
      "😺",
      "😸",
      "😹",
      "😻",
      "😼",
      "😽",
      "🙀",
      "😿",
      "😾",
      "👋",
      "🤚",
      "🖐️",
      "✋",
      "🖖",
      "👌",
      "🤏",
      "✌️",
      "🤞",
      "🤟",
      "🤘",
      "🤙",
      "👈",
      "👉",
      "👆",
      "🖕",
      "👇",
      "☝️",
      "👍",
      "👎",
      "👊",
      "✊",
      "🤛",
      "🤜",
      "👏",
      "🙌",
      "👐",
      "🤲",
      "🤝",
      "🙏",
      "✍️",
      "💅",
      "🤳",
      "💪",
      "🦾",
      "🦿",
      "🦵",
      "🦶",
      "👂",
      "🦻",
      "👃",
      "🧠",
      "🫀",
      "🫁",
      "🦷",
      "🦴",
      "👀",
      "👁️",
      "👅",
    ];

    emojis.forEach((emoji) => {
      const button = document.createElement("button");
      button.className = "emoji-btn";
      button.textContent = emoji;
      button.addEventListener("click", () => this.insertEmoji(emoji));
      this.elements.emojiGrid.appendChild(button);
    });
  },

  /**
   * Insert emoji into message input
   * @param {string} emoji - Emoji to insert
   */
  insertEmoji(emoji) {
    const input = this.elements.messageInput;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;

    input.value = text.substring(0, start) + emoji + text.substring(end);
    input.selectionStart = input.selectionEnd = start + emoji.length;
    input.focus();

    this.hideEmojiPicker();
    this.updateCharCount();
    Utils.autoResizeTextarea(input);
  },

  /**
   * Toggle emoji picker visibility
   */
  toggleEmojiPicker() {
    if (this.elements.emojiPicker.classList.contains("hidden")) {
      this.showEmojiPicker();
    } else {
      this.hideEmojiPicker();
    }
  },

  /**
   * Show emoji picker
   */
  showEmojiPicker() {
    this.elements.emojiPicker.classList.remove("hidden");
  },

  /**
   * Hide emoji picker
   */
  hideEmojiPicker() {
    this.elements.emojiPicker.classList.add("hidden");
  },

  /**
   * Setup file handling
   */
  setupFileHandling() {
    // File modal backdrop click
    this.elements.fileModal
      .querySelector(".file-modal__backdrop")
      .addEventListener("click", () => this.hideFileModal());
  },

  /**
   * Setup drag and drop functionality
   */
  setupDragAndDrop() {
    const messageList = this.elements.messageList;

    // Prevent default drag behaviors
    ["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
      messageList.addEventListener(eventName, this.preventDefaults, false);
      document.body.addEventListener(eventName, this.preventDefaults, false);
    });

    // Highlight drop area
    ["dragenter", "dragover"].forEach((eventName) => {
      messageList.addEventListener(
        eventName,
        () => this.highlightDropArea(),
        false
      );
    });

    ["dragleave", "drop"].forEach((eventName) => {
      messageList.addEventListener(
        eventName,
        () => this.unhighlightDropArea(),
        false
      );
    });

    // Handle dropped files
    messageList.addEventListener("drop", (e) => this.handleDrop(e), false);
  },

  /**
   * Prevent default drag behaviors
   * @param {Event} e - Event object
   */
  preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  },

  /**
   * Highlight drop area
   */
  highlightDropArea() {
    this.elements.messageList.classList.add("chat-messages--dragover");
  },

  /**
   * Remove drop area highlight
   */
  unhighlightDropArea() {
    this.elements.messageList.classList.remove("chat-messages--dragover");
  },

  /**
   * Handle dropped files
   * @param {Event} e - Drop event
   */
  handleDrop(e) {
    const files = e.dataTransfer.files;
    this.handleFiles(files);
  },

  /**
   * Handle file selection
   * @param {Event} e - Change event
   */
  handleFileSelect(e) {
    const files = e.target.files;
    this.handleFiles(files);
  },

  /**
   * Process selected files
   * @param {FileList} files - Selected files
   */
  async handleFiles(files) {
    const fileArray = Array.from(files);

    for (const file of fileArray) {
      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        this.showError("File size must be less than 10MB");
        continue;
      }

      try {
        if (Utils.isImage(file)) {
          const preview = await Utils.createImagePreview(file);
          Chat.sendFileMessage(file, preview);
        } else {
          Chat.sendFileMessage(file);
        }
      } catch (error) {
        ErrorHandler.handle(error, "handleFiles");
      }
    }

    this.hideFileModal();
    // Clear file input
    this.elements.fileInput.value = "";
  },

  /**
   * Show file modal
   */
  showFileModal() {
    this.elements.fileModal.classList.remove("hidden");
  },

  /**
   * Hide file modal
   */
  hideFileModal() {
    this.elements.fileModal.classList.add("hidden");
  },

  /**
   * Handle clicks outside modals
   * @param {Event} e - Click event
   */
  handleOutsideClick(e) {
    // Close emoji picker if clicked outside
    if (
      !this.elements.emojiPicker.contains(e.target) &&
      !this.elements.emojiButton.contains(e.target)
    ) {
      this.hideEmojiPicker();
    }
  },

  /**
   * Handle send message action
   */
  handleSendMessage() {
    const text = this.elements.messageInput.value.trim();
    if (text) {
      Chat.sendMessage(text);
      this.clearInput();
    }
  },

  /**
   * Handle keyboard input
   * @param {KeyboardEvent} e - Keyboard event
   */
  handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      this.handleSendMessage();
    }
  },

  /**
   * Handle input changes
   */
  handleInputChange() {
    this.updateCharCount();
    this.updateSendButtonState();
  },

  /**
   * Update character count display
   */
  updateCharCount() {
    const length = this.elements.messageInput.value.length;
    this.elements.charCount.textContent = `${length}/1000`;

    // Remove existing classes
    this.elements.charCount.classList.remove("warning", "error");

    // Add appropriate class based on character count
    if (length > 900) {
      this.elements.charCount.classList.add("error");
    } else if (length > 800) {
      this.elements.charCount.classList.add("warning");
    }
  },

  /**
   * Update send button state
   */
  updateSendButtonState() {
    const hasText = this.elements.messageInput.value.trim().length > 0;
    this.elements.sendButton.disabled = !hasText;
  },

  /**
   * Clear message input
   */
  clearInput() {
    this.elements.messageInput.value = "";
    this.elements.messageInput.style.height = "auto";
    this.updateCharCount();
    this.updateSendButtonState();
    this.elements.messageInput.focus();
  },

  /**
   * Render a message in the chat
   * @param {Object} message - Message object
   */
  renderMessage(message) {
    const messageElement = this.createMessageElement(message);
    this.elements.messageList.appendChild(messageElement);

    // Auto-scroll if user is at bottom
    if (Utils.isScrolledToBottom(this.elements.messageList)) {
      Utils.scrollToBottom(this.elements.messageList);
    }
  },

  /**
   * Create message DOM element
   * @param {Object} message - Message object
   * @returns {HTMLElement} Message element
   */
  createMessageElement(message) {
    const messageDiv = document.createElement("div");
    messageDiv.className = `message message--${message.sender}`;
    messageDiv.setAttribute("data-id", message.id);

    let content = "";

    // Add avatar for bot messages
    if (message.sender === "bot") {
      content += `
                <div class="message__avatar">
                    <div class="avatar avatar--small">AI</div>
                </div>
            `;
    }

    content += `
            <div class="message__content">
                <div class="message__bubble">
        `;

    // Add message text
    if (message.text) {
      const processedText = Utils.linkify(Utils.escapeHTML(message.text));
      content += `<p class="message__text">${processedText}</p>`;
    }

    // Add file attachment if present
    if (message.file) {
      content += this.createFileAttachment(message.file, message.preview);
    }

    content += `
                </div>
                <div class="message__meta">
                    <span class="message__time">${Utils.formatTime(
                      message.timestamp
                    )}</span>
        `;

    // Add status for user messages
    if (message.sender === "user") {
      content += `<span class="message__status message__status--${message.status}"></span>`;
    }

    content += `
                </div>
            </div>
        `;

    messageDiv.innerHTML = content;
    return messageDiv;
  },

  /**
   * Create file attachment HTML
   * @param {File} file - File object
   * @param {string} preview - Preview URL for images
   * @returns {string} HTML string
   */
  createFileAttachment(file, preview = null) {
    if (preview && Utils.isImage(file)) {
      return `
                <div class="message__attachment">
                    <img src="${preview}" alt="${file.name}" class="message__attachment-image">
                </div>
            `;
    } else {
      return `
                <div class="message__attachment">
                    <div class="message__attachment-file">
                        <span class="message__attachment-icon">${Utils.getFileIcon(
                          file.name
                        )}</span>
                        <div class="message__attachment-info">
                            <p class="message__attachment-name">${Utils.escapeHTML(
                              file.name
                            )}</p>
                            <p class="message__attachment-size">${Utils.formatFileSize(
                              file.size
                            )}</p>
                        </div>
                    </div>
                </div>
            `;
    }
  },

  /**
   * Show typing indicator
   */
  showTypingIndicator() {
    this.elements.typingIndicator.classList.remove("hidden");
    Utils.scrollToBottom(this.elements.messageList);
  },

  /**
   * Hide typing indicator
   */
  hideTypingIndicator() {
    this.elements.typingIndicator.classList.add("hidden");
  },

  /**
   * Update message status
   * @param {string} messageId - Message ID
   * @param {string} status - New status
   */
  updateMessageStatus(messageId, status) {
    const messageElement = document.querySelector(`[data-id="${messageId}"]`);
    if (messageElement) {
      const statusElement = messageElement.querySelector(".message__status");
      if (statusElement) {
        statusElement.className = `message__status message__status--${status}`;
      }
    }
  },

  /**
   * Show welcome message
   */
  showWelcomeMessage() {
    // Only show if there are no existing messages
    if (Chat.messages.length > 0) return;

    const welcomeDiv = document.createElement("div");
    welcomeDiv.className = "welcome-message";
    welcomeDiv.innerHTML = `
            <div class="welcome-message__icon">👋</div>
            <h2 class="welcome-message__title">Hi there!</h2>
            <p class="welcome-message__text">
                I'm your Pidima AI assistant. I can help you with documentation, code questions, 
                and project guidance. What would you like to know?
            </p>
            <div class="welcome-message__suggestions">
                <button class="suggestion-btn" data-suggestion="How can you help me?">
                    How can you help me?
                </button>
                <button class="suggestion-btn" data-suggestion="What are your capabilities?">
                    What are your capabilities?
                </button>
                <button class="suggestion-btn" data-suggestion="Show me an example">
                    Show me an example
                </button>
                <button class="suggestion-btn" data-suggestion="Help with documentation">
                    Help with documentation
                </button>
            </div>
        `;

    // Add click handlers for suggestions
    welcomeDiv.querySelectorAll(".suggestion-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const suggestion = btn.getAttribute("data-suggestion");
        this.elements.messageInput.value = suggestion;
        this.handleSendMessage();
        welcomeDiv.remove();
      });
    });

    this.elements.messageList.appendChild(welcomeDiv);
  },

  /**
   * Clear all messages
   */
  clearChat() {
    if (confirm("Are you sure you want to clear all messages?")) {
      this.elements.messageList.innerHTML = "";
      Chat.clearMessages();
      this.showWelcomeMessage();
    }
  },

  /**
   * Handle scroll events
   */
  handleScroll() {
    // Could implement scroll-to-top button or other scroll-based features
  },

  /**
   * Show error message
   * @param {string} message - Error message
   */
  showError(message) {
    // Create temporary error notification
    const errorDiv = document.createElement("div");
    errorDiv.className = "error-notification";
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-error, #ff4444);
            color: white;
            padding: var(--spacing-md);
            border-radius: var(--radius-md);
            z-index: var(--z-tooltip);
            animation: slideIn 0.3s ease-out;
        `;

    document.body.appendChild(errorDiv);

    // Remove after 3 seconds
    setTimeout(() => {
      errorDiv.remove();
    }, 3000);
  },

  /**
   * Update status text
   * @param {string} status - Status text
   */
  updateStatus(status) {
    this.elements.statusText.textContent = status;
  },

  /**
   * Open chat popup
   */
  openChat() {
    this.elements.chatPopup.classList.remove("hidden");
    this.elements.chatTrigger.style.display = "none";
    this.elements.messageInput.focus();

    // Hide notification badge
    this.hideChatBadge();

    // Save popup state
    StorageManager.save("chat_popup_open", true);
  },

  /**
   * Close chat popup
   */
  closeChat() {
    this.elements.chatPopup.classList.add("hidden");
    this.elements.chatTrigger.style.display = "flex";

    // Remove minimized state if present
    this.elements.chatPopup.classList.remove("minimized");

    // Save popup state
    StorageManager.save("chat_popup_open", false);
  },

  /**
   * Minimize chat popup
   */
  minimizeChat() {
    const isMinimized = this.elements.chatPopup.classList.contains("minimized");

    if (isMinimized) {
      // Restore from minimized state
      this.elements.chatPopup.classList.remove("minimized");
      const minimizeIcon =
        this.elements.minimizeChat.querySelector(".minimize-icon");
      minimizeIcon.textContent = "−";
    } else {
      // Minimize popup
      this.elements.chatPopup.classList.add("minimized");
      const minimizeIcon =
        this.elements.minimizeChat.querySelector(".minimize-icon");
      minimizeIcon.textContent = "□";
    }
  },

  /**
   * Show chat notification badge
   * @param {number} count - Number of unread messages
   */
  showChatBadge(count = 1) {
    this.elements.chatBadge.textContent = count;
    this.elements.chatBadge.classList.remove("hidden");
    this.elements.chatTrigger.classList.add("has-notification");
  },

  /**
   * Hide chat notification badge
   */
  hideChatBadge() {
    this.elements.chatBadge.classList.add("hidden");
    this.elements.chatTrigger.classList.remove("has-notification");
  },

  /**
   * Setup popup dragging functionality
   */
  setupPopupDragging() {
    let isDragging = false;
    let dragOffset = { x: 0, y: 0 };

    const header = this.elements.chatPopup.querySelector(".chat-header");

    header.addEventListener("mousedown", (e) => {
      isDragging = true;
      const rect = this.elements.chatPopup.getBoundingClientRect();
      dragOffset.x = e.clientX - rect.left;
      dragOffset.y = e.clientY - rect.top;

      document.addEventListener("mousemove", handleDrag);
      document.addEventListener("mouseup", stopDrag);
      e.preventDefault();
    });

    const handleDrag = (e) => {
      if (!isDragging) return;

      const x = e.clientX - dragOffset.x;
      const y = e.clientY - dragOffset.y;

      // Keep popup within viewport bounds
      const maxX = window.innerWidth - this.elements.chatPopup.offsetWidth;
      const maxY = window.innerHeight - this.elements.chatPopup.offsetHeight;

      const boundedX = Math.max(0, Math.min(x, maxX));
      const boundedY = Math.max(0, Math.min(y, maxY));

      this.elements.chatPopup.style.left = boundedX + "px";
      this.elements.chatPopup.style.top = boundedY + "px";
      this.elements.chatPopup.style.right = "auto";
      this.elements.chatPopup.style.bottom = "auto";
    };

    const stopDrag = () => {
      isDragging = false;
      document.removeEventListener("mousemove", handleDrag);
      document.removeEventListener("mouseup", stopDrag);
    };
  },

  /**
   * Initialize popup state from storage
   */
  initializePopupState() {
    const isOpen = StorageManager.load("chat_popup_open", false);
    if (isOpen) {
      this.openChat();
    }
  },

  /**
   * Render a message in the chat
   * @param {Object} message - Message object
   */
  renderMessage(message) {
    const messageElement = this.createMessageElement(message);
    this.elements.messageList.appendChild(messageElement);

    // Auto-scroll if user is at bottom
    if (Utils.isScrolledToBottom(this.elements.messageList)) {
      Utils.scrollToBottom(this.elements.messageList);
    }

    // Show notification if popup is closed
    if (
      message.sender === "bot" &&
      this.elements.chatPopup.classList.contains("hidden")
    ) {
      this.showChatBadge();
    }
  },
};
