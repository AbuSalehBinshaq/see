/**
 * Configuration file for Kasrah Frontend
 * إعدادات الواجهة الأمامية لموقع كسرة
 */

// API Configuration
const API_CONFIG = {
  // Base URL for the backend API
  BASE_URL: window.location.hostname === 'localhost' 
    ? 'http://localhost:3000'  // Development
    : 'https://api-20mk.onrender.com/',  // Production - Replace with your Render URL
  
  // API Endpoints
  ENDPOINTS: {
    ARTICLES: '/api/articles',
    ARTICLE_BY_SLUG: '/api/articles',
    ARTICLES_BY_LANGUAGE: '/api/articles-by-language',
    CHANGE_LANGUAGE: '/api/change-language',
    CURRENT_LANGUAGE: '/api/current-language',
    SETTINGS: '/api/settings',
    LOGIN: '/api/login',
    LOGOUT: '/api/logout'
  },
  
  // Request timeout in milliseconds
  TIMEOUT: 10000,
  
  // Default headers
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

// Language Configuration
const LANGUAGE_CONFIG = {
  SUPPORTED: ['ar', 'en'],
  DEFAULT: 'ar',
  STORAGE_KEY: 'kasrah_language'
};

// Site Configuration
const SITE_CONFIG = {
  NAME: 'كسرة - Kasrah',
  DESCRIPTION: 'كسرة – موقع رياضي يغطي اخبار في الدوري السعودي، الانتقالات ، متابعة مباريات',
  VERSION: '1.0.0',
  
  // Social Media Links
  SOCIAL: {
    FACEBOOK: 'https://facebook.com/kasrah_news',
    TWITTER: 'https://twitter.com/kasrah_news',
    INSTAGRAM: 'https://instagram.com/kasrah_news',
    YOUTUBE: 'https://youtube.com/kasrah_news'
  },
  
  // Contact Information
  CONTACT: {
    EMAIL: 'info@kasrah.com',
    PHONE: '+966 XX XXX XXXX'
  }
};

// UI Configuration
const UI_CONFIG = {
  // Animation durations
  ANIMATION: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500
  },
  
  // Pagination
  PAGINATION: {
    ARTICLES_PER_PAGE: 12,
    LOAD_MORE_INCREMENT: 6
  },
  
  // Breakpoints (should match CSS)
  BREAKPOINTS: {
    MOBILE: 768,
    TABLET: 1024,
    DESKTOP: 1200
  }
};

// Feature Flags
const FEATURES = {
  DARK_MODE: false,
  PUSH_NOTIFICATIONS: false,
  OFFLINE_MODE: false,
  ANALYTICS: true,
  SEARCH: true,
  COMMENTS: false
};

// Development Configuration
const DEV_CONFIG = {
  DEBUG: window.location.hostname === 'localhost',
  LOG_LEVEL: 'info', // 'debug', 'info', 'warn', 'error'
  MOCK_DATA: false
};

// Export configurations
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    API_CONFIG,
    LANGUAGE_CONFIG,
    SITE_CONFIG,
    UI_CONFIG,
    FEATURES,
    DEV_CONFIG
  };
}

// Global access
window.CONFIG = {
  API: API_CONFIG,
  LANGUAGE: LANGUAGE_CONFIG,
  SITE: SITE_CONFIG,
  UI: UI_CONFIG,
  FEATURES,
  DEV: DEV_CONFIG
};

// Utility functions
window.CONFIG.UTILS = {
  // Check if running in development
  isDevelopment: () => DEV_CONFIG.DEBUG,
  
  // Check if running in production
  isProduction: () => !DEV_CONFIG.DEBUG,
  
  // Get API URL
  getApiUrl: (endpoint) => {
    return `${API_CONFIG.BASE_URL}${endpoint}`;
  },
  
  // Get current language
  getCurrentLanguage: () => {
    return localStorage.getItem(LANGUAGE_CONFIG.STORAGE_KEY) || LANGUAGE_CONFIG.DEFAULT;
  },
  
  // Set language
  setLanguage: (lang) => {
    if (LANGUAGE_CONFIG.SUPPORTED.includes(lang)) {
      localStorage.setItem(LANGUAGE_CONFIG.STORAGE_KEY, lang);
      return true;
    }
    return false;
  },
  
  // Log function that respects log level
  log: (level, message, ...args) => {
    if (!DEV_CONFIG.DEBUG) return;
    
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(DEV_CONFIG.LOG_LEVEL);
    const messageLevelIndex = levels.indexOf(level);
    
    if (messageLevelIndex >= currentLevelIndex) {
      console[level](`[Kasrah ${level.toUpperCase()}]`, message, ...args);
    }
  },
  
  // Format date based on language
  formatDate: (date, language = null) => {
    const lang = language || window.CONFIG.UTILS.getCurrentLanguage();
    const locale = lang === 'ar' ? 'ar-SA' : 'en-US';
    return new Date(date).toLocaleDateString(locale);
  },
  
  // Check if device is mobile
  isMobile: () => {
    return window.innerWidth <= UI_CONFIG.BREAKPOINTS.MOBILE;
  },
  
  // Debounce function
  debounce: (func, wait, immediate) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        timeout = null;
        if (!immediate) func(...args);
      };
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      if (callNow) func(...args);
    };
  },
  
  // Throttle function
  throttle: (func, limit) => {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};

// Initialize configuration
document.addEventListener('DOMContentLoaded', () => {
  window.CONFIG.UTILS.log('info', 'Configuration initialized', window.CONFIG);
  
  // Set initial language
  const savedLanguage = window.CONFIG.UTILS.getCurrentLanguage();
  if (savedLanguage) {
    document.documentElement.lang = savedLanguage;
    document.documentElement.dir = savedLanguage === 'ar' ? 'rtl' : 'ltr';
  }
  
  // Add viewport meta tag if not present
  if (!document.querySelector('meta[name="viewport"]')) {
    const viewport = document.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1.0';
    document.head.appendChild(viewport);
  }
  
  // Add loading class to body
  document.body.classList.add('loading');
  
  // Remove loading class after page load
  window.addEventListener('load', () => {
    document.body.classList.remove('loading');
  });
});
