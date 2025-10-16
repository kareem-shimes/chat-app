/**
 * Main Application Module - Coordinates all other modules
 */

const App = {
  // Application state
  isInitialized: false,
  isOnline: true,

  /**
   * Initialize the application
   */
  init() {
    try {
      console.log("🚀 Initializing Pidima Chat Application...");

      // Wait for DOM to be ready
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.start());
      } else {
        this.start();
      }
    } catch (error) {
      ErrorHandler.handle(error, "App.init");
    }
  },

  /**
   * Start the application
   */
  start() {
    try {
      // Initialize modules in order
      this.initializeModules();

      // Setup application-level event listeners
      this.setupEventListeners();

      // Setup error handling
      this.setupErrorHandling();

      // Setup performance monitoring
      this.setupPerformanceMonitoring();

      // Mark as initialized
      this.isInitialized = true;

      console.log("✅ Pidima Chat Application initialized successfully");

      // Show initial status
      this.updateConnectionStatus();
    } catch (error) {
      ErrorHandler.handle(error, "App.start");
    }
  },

  /**
   * Initialize all modules
   */
  initializeModules() {
    console.log("📦 Initializing modules...");

    // Initialize UI first (handles DOM elements)
    UI.init();
    console.log("✓ UI module initialized");

    // Initialize Chat functionality
    Chat.init();
    console.log("✓ Chat module initialized");

    // Initialize advanced features
    ChatFeatures.init();
    console.log("✓ Chat features initialized");

    console.log("📦 All modules initialized");
  },

  /**
   * Setup application-level event listeners
   */
  setupEventListeners() {
    // Window events
    window.addEventListener("beforeunload", () => this.handleBeforeUnload());
    window.addEventListener("online", () => this.handleOnline());
    window.addEventListener("offline", () => this.handleOffline());
    window.addEventListener(
      "resize",
      Utils.debounce(() => this.handleResize(), 250)
    );

    // Visibility change (for notifications)
    document.addEventListener("visibilitychange", () =>
      this.handleVisibilityChange()
    );

    // Focus events (for better UX)
    window.addEventListener("focus", () => this.handleWindowFocus());
    window.addEventListener("blur", () => this.handleWindowBlur());

    console.log("✓ Application event listeners setup");
  },

  /**
   * Setup global error handling
   */
  setupErrorHandling() {
    // Catch unhandled JavaScript errors
    window.addEventListener("error", (event) => {
      ErrorHandler.handle(event.error, "Global Error");
    });

    // Catch unhandled promise rejections
    window.addEventListener("unhandledrejection", (event) => {
      ErrorHandler.handle(event.reason, "Unhandled Promise Rejection");
      event.preventDefault(); // Prevent console error
    });

    console.log("✓ Error handling setup");
  },

  /**
   * Setup performance monitoring
   */
  setupPerformanceMonitoring() {
    // Monitor page load performance
    if ("performance" in window) {
      window.addEventListener("load", () => {
        setTimeout(() => {
          const perfData = performance.getEntriesByType("navigation")[0];
          if (perfData) {
            console.log(
              `📊 Page load time: ${Math.round(
                perfData.loadEventEnd - perfData.fetchStart
              )}ms`
            );
          }
        }, 0);
      });
    }

    // Monitor memory usage (if available)
    if ("memory" in performance) {
      setInterval(() => {
        const memory = performance.memory;
        if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.9) {
          console.warn("⚠️ High memory usage detected");
        }
      }, 30000); // Check every 30 seconds
    }

    console.log("✓ Performance monitoring setup");
  },

  /**
   * Handle before page unload
   */
  handleBeforeUnload() {
    // Save any pending data
    if (Chat.messages.length > 0) {
      Chat.saveMessages();
    }

    // Could show confirmation if there are unsent messages
    const messageInput = UI.elements?.messageInput;
    if (messageInput && messageInput.value.trim()) {
      return "You have an unsent message. Are you sure you want to leave?";
    }
  },

  /**
   * Handle online status
   */
  handleOnline() {
    this.isOnline = true;
    this.updateConnectionStatus();
    console.log("🌐 Connection restored");
  },

  /**
   * Handle offline status
   */
  handleOffline() {
    this.isOnline = false;
    this.updateConnectionStatus();
    console.log("📵 Connection lost");
  },

  /**
   * Update connection status in UI
   */
  updateConnectionStatus() {
    if (UI.elements?.statusText) {
      UI.updateStatus(this.isOnline ? "Online" : "Offline");
    }
  },

  /**
   * Handle window resize
   */
  handleResize() {
    // Adjust UI for new window size
    if (UI.elements?.messageList) {
      // Scroll to bottom if user was at bottom before resize
      if (Utils.isScrolledToBottom(UI.elements.messageList)) {
        Utils.scrollToBottom(UI.elements.messageList, false);
      }
    }

    // Close modals on mobile orientation change
    if (Utils.isMobile()) {
      UI.hideEmojiPicker();
      UI.hideFileModal();
    }
  },

  /**
   * Handle visibility change
   */
  handleVisibilityChange() {
    if (document.hidden) {
      // Page is hidden - could pause animations or reduce activity
      console.log("📱 Page hidden");
    } else {
      // Page is visible - resume normal activity
      console.log("👁️ Page visible");

      // Focus message input when page becomes visible
      if (UI.elements?.messageInput && Utils.isMobile()) {
        // Small delay to ensure proper focus on mobile
        setTimeout(() => {
          UI.elements.messageInput.focus();
        }, 100);
      }
    }
  },

  /**
   * Handle window focus
   */
  handleWindowFocus() {
    // Clear any notifications when window gains focus
    if ("Notification" in window) {
      // Close existing notifications
      // Note: Modern browsers handle this automatically
    }
  },

  /**
   * Handle window blur
   */
  handleWindowBlur() {
    // Could save state or pause certain activities
  },

  /**
   * Get application information
   * @returns {Object} App info
   */
  getInfo() {
    return {
      name: "Pidima Chat Assistant",
      version: "1.0.0",
      initialized: this.isInitialized,
      online: this.isOnline,
      theme: UI.currentTheme,
      messages: Chat.messages.length,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    };
  },

  /**
   * Reset application to initial state
   */
  reset() {
    if (
      confirm("This will clear all data and reset the application. Continue?")
    ) {
      // Clear all stored data
      StorageManager.clear();

      // Reset modules
      Chat.clearMessages();
      UI.clearChat();

      // Reset theme to default
      UI.applyTheme("light");

      // Reload page to ensure clean state
      window.location.reload();
    }
  },

  /**
   * Export application data
   * @returns {Object} Exported data
   */
  exportData() {
    return {
      info: this.getInfo(),
      messages: Chat.messages,
      theme: UI.currentTheme,
      stats: Chat.getStats(),
      exportedAt: new Date().toISOString(),
    };
  },

  /**
   * Import application data
   * @param {Object} data - Data to import
   */
  importData(data) {
    try {
      if (data.messages) {
        Chat.importChat(JSON.stringify(data.messages));
      }

      if (data.theme) {
        UI.applyTheme(data.theme);
      }

      console.log("✅ Data imported successfully");
    } catch (error) {
      ErrorHandler.handle(error, "importData");
    }
  },
};

// Initialize application when script loads
App.init();

// Service Worker registration (for future PWA features)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    // Placeholder for service worker registration
    // navigator.serviceWorker.register('/sw.js');
  });
}

// Analytics and tracking (placeholder)
const Analytics = {
  /**
   * Track user interactions
   * @param {string} event - Event name
   * @param {Object} data - Event data
   */
  track(event, data = {}) {
    // Placeholder for analytics tracking
    console.log("📊 Analytics:", event, data);

    // In production, this would send to analytics service
    // gtag('event', event, data);
  },

  /**
   * Track page view
   */
  trackPageView() {
    this.track("page_view", {
      page: "chat",
      timestamp: Date.now(),
    });
  },

  /**
   * Track message sent
   */
  trackMessageSent() {
    this.track("message_sent", {
      timestamp: Date.now(),
    });
  },
};

// Initialize analytics
Analytics.trackPageView();

// Export for potential external use
if (typeof module !== "undefined" && module.exports) {
  module.exports = { App, UI, Chat, Utils, StorageManager };
}
