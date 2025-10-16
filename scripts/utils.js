/**
 * Utility functions for the chat application
 */

const Utils = {
  /**
   * Format timestamp for display
   * @param {Date} timestamp - The timestamp to format
   * @returns {string} Formatted time string
   */
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / 60000);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;

    // For older messages, show actual time
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  },

  /**
   * Debounce function to limit function calls
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} Debounced function
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func.apply(this, args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Throttle function to limit function calls
   * @param {Function} func - Function to throttle
   * @param {number} limit - Time limit in milliseconds
   * @returns {Function} Throttled function
   */
  throttle(func, limit) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  /**
   * Escape HTML to prevent XSS attacks
   * @param {string} text - Text to escape
   * @returns {string} Escaped HTML
   */
  escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },

  /**
   * Generate unique ID
   * @returns {string} Unique identifier
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  /**
   * Format file size for display
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted file size
   */
  formatFileSize(bytes) {
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  },

  /**
   * Check if a string is a valid URL
   * @param {string} string - String to check
   * @returns {boolean} True if valid URL
   */
  isValidURL(string) {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  },

  /**
   * Convert URLs in text to clickable links
   * @param {string} text - Text to process
   * @returns {string} Text with clickable links
   */
  linkify(text) {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(
      urlRegex,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
  },

  /**
   * Get file type icon based on file extension
   * @param {string} filename - Name of the file
   * @returns {string} Icon emoji
   */
  getFileIcon(filename) {
    const extension = filename.split(".").pop().toLowerCase();
    const iconMap = {
      // Images
      jpg: "🖼️",
      jpeg: "🖼️",
      png: "🖼️",
      gif: "🖼️",
      svg: "🖼️",
      webp: "🖼️",
      // Documents
      pdf: "📄",
      doc: "📝",
      docx: "📝",
      txt: "📄",
      rtf: "📄",
      // Spreadsheets
      xls: "📊",
      xlsx: "📊",
      csv: "📊",
      // Presentations
      ppt: "📊",
      pptx: "📊",
      // Archives
      zip: "🗜️",
      rar: "🗜️",
      "7z": "🗜️",
      tar: "🗜️",
      gz: "🗜️",
      // Code
      js: "💻",
      html: "💻",
      css: "💻",
      py: "💻",
      java: "💻",
      cpp: "💻",
      // Audio
      mp3: "🎵",
      wav: "🎵",
      flac: "🎵",
      aac: "🎵",
      // Video
      mp4: "🎬",
      avi: "🎬",
      mov: "🎬",
      wmv: "🎬",
      flv: "🎬",
    };

    return iconMap[extension] || "📎";
  },

  /**
   * Check if file is an image
   * @param {File} file - File to check
   * @returns {boolean} True if file is an image
   */
  isImage(file) {
    return file.type.startsWith("image/");
  },

  /**
   * Create image preview from file
   * @param {File} file - Image file
   * @returns {Promise<string>} Promise that resolves to data URL
   */
  createImagePreview(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  /**
   * Auto-resize textarea based on content
   * @param {HTMLTextAreaElement} textarea - Textarea element
   */
  autoResizeTextarea(textarea) {
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
  },

  /**
   * Scroll element to bottom smoothly
   * @param {HTMLElement} element - Element to scroll
   * @param {boolean} smooth - Whether to scroll smoothly
   */
  scrollToBottom(element, smooth = true) {
    element.scrollTo({
      top: element.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  },

  /**
   * Check if element is scrolled to bottom
   * @param {HTMLElement} element - Element to check
   * @returns {boolean} True if scrolled to bottom
   */
  isScrolledToBottom(element) {
    const threshold = 5; // 5px threshold for better UX
    return (
      element.scrollHeight - element.scrollTop - element.clientHeight <=
      threshold
    );
  },

  /**
   * Copy text to clipboard
   * @param {string} text - Text to copy
   * @returns {Promise<boolean>} Promise that resolves to success status
   */
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        return true;
      } catch (err) {
        return false;
      } finally {
        document.body.removeChild(textArea);
      }
    }
  },

  /**
   * Show notification (if permission granted)
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {string} icon - Notification icon URL
   */
  showNotification(title, body, icon = null) {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, {
        body: body,
        icon: icon,
        tag: "chat-notification",
      });
    }
  },

  /**
   * Request notification permission
   * @returns {Promise<string>} Permission status
   */
  async requestNotificationPermission() {
    if ("Notification" in window) {
      return await Notification.requestPermission();
    }
    return "denied";
  },

  /**
   * Detect if user is on mobile device
   * @returns {boolean} True if mobile device
   */
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  },

  /**
   * Detect if user prefers dark mode
   * @returns {boolean} True if dark mode preferred
   */
  prefersDarkMode() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  },

  /**
   * Get random item from array
   * @param {Array} array - Array to pick from
   * @returns {*} Random item
   */
  getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
  },

  /**
   * Validate email address
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid email
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Get contrast color (black or white) for given background color
   * @param {string} hexColor - Hex color code
   * @returns {string} 'black' or 'white'
   */
  getContrastColor(hexColor) {
    // Convert hex to RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);

    // Calculate luminance
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    return luminance > 0.5 ? "black" : "white";
  },
};

// Storage Manager for localStorage operations
const StorageManager = {
  KEYS: {
    MESSAGES: "chat_messages",
    THEME: "chat_theme",
    USER_PREFS: "chat_user_preferences",
  },

  /**
   * Save data to localStorage
   * @param {string} key - Storage key
   * @param {*} data - Data to save
   */
  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.warn("Failed to save to localStorage:", error);
    }
  },

  /**
   * Load data from localStorage
   * @param {string} key - Storage key
   * @param {*} defaultValue - Default value if key doesn't exist
   * @returns {*} Loaded data or default value
   */
  load(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.warn("Failed to load from localStorage:", error);
      return defaultValue;
    }
  },

  /**
   * Remove data from localStorage
   * @param {string} key - Storage key
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.warn("Failed to remove from localStorage:", error);
    }
  },

  /**
   * Clear all chat data
   */
  clear() {
    Object.values(this.KEYS).forEach((key) => {
      this.remove(key);
    });
  },

  /**
   * Save messages to localStorage
   * @param {Array} messages - Messages array
   */
  saveMessages(messages) {
    this.save(this.KEYS.MESSAGES, messages);
  },

  /**
   * Load messages from localStorage
   * @returns {Array} Messages array
   */
  loadMessages() {
    return this.load(this.KEYS.MESSAGES, []);
  },

  /**
   * Save theme preference
   * @param {string} theme - Theme name
   */
  saveTheme(theme) {
    this.save(this.KEYS.THEME, theme);
  },

  /**
   * Load theme preference
   * @returns {string|null} Theme name or null if not set
   */
  loadTheme() {
    return this.load(this.KEYS.THEME, null);
  },
};

// Error Handler for centralized error management
const ErrorHandler = {
  /**
   * Handle and log errors
   * @param {Error} error - Error object
   * @param {string} context - Context where error occurred
   */
  handle(error, context) {
    console.error(`Error in ${context}:`, error);

    // Show user-friendly message
    this.showUserMessage("Something went wrong. Please try again.");

    // Could send to error tracking service here
    // this.reportError(error, context);
  },

  /**
   * Show error message to user
   * @param {string} message - Error message
   */
  showUserMessage(message) {
    // This will be implemented when UI module is ready
    console.warn("User message:", message);
  },

  /**
   * Report error to tracking service (placeholder)
   * @param {Error} error - Error object
   * @param {string} context - Context where error occurred
   */
  reportError(error, context) {
    // Placeholder for error reporting service
    // e.g., Sentry, LogRocket, etc.
  },
};
