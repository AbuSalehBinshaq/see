/**
 * Main JavaScript file for Kasrah Frontend
 * الملف الرئيسي للواجهة الأمامية لموقع كسرة
 */

class KasrahApp {
  constructor() {
    this.config = window.CONFIG;
    this.currentLanguage = this.config.UTILS.getCurrentLanguage();
    this.isLoading = false;
    
    this.init();
  }

  async init() {
    try {
      this.config.UTILS.log('info', 'Initializing Kasrah App...');
      
      // Initialize components
      this.initializeEventListeners();
      this.initializeMobileMenu();
      this.initializeScrollEffects();
      
      // Load initial data
      await this.loadSiteSettings();
      
      this.config.UTILS.log('info', 'Kasrah App initialized successfully');
    } catch (error) {
      this.config.UTILS.log('error', 'Failed to initialize app:', error);
      this.showError('فشل في تحميل التطبيق');
    }
  }

  initializeEventListeners() {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });

    // Handle external links
    document.querySelectorAll('a[href^="http"]').forEach(link => {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });

    // Keyboard navigation support
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeMobileMenu();
      }
    });

    // Window resize handler
    window.addEventListener('resize', this.config.UTILS.throttle(() => {
      this.handleResize();
    }, 250));

    // Online/offline detection
    window.addEventListener('online', () => {
      this.config.UTILS.log('info', 'Connection restored');
      this.hideOfflineMessage();
    });

    window.addEventListener('offline', () => {
      this.config.UTILS.log('warn', 'Connection lost');
      this.showOfflineMessage();
    });
  }

  initializeMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navbar = document.querySelector('.navbar');
    
    if (mobileToggle && navbar) {
      mobileToggle.addEventListener('click', () => {
        navbar.classList.toggle('mobile-menu-open');
        mobileToggle.classList.toggle('active');
      });

      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target) && navbar.classList.contains('mobile-menu-open')) {
          this.closeMobileMenu();
        }
      });
    }
  }

  closeMobileMenu() {
    const navbar = document.querySelector('.navbar');
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    
    if (navbar) navbar.classList.remove('mobile-menu-open');
    if (mobileToggle) mobileToggle.classList.remove('active');
  }

  initializeScrollEffects() {
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', this.config.UTILS.throttle(() => {
      const currentScrollY = window.scrollY;
      
      if (header) {
        if (currentScrollY > 100) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }

        // Hide/show header on scroll (optional)
        if (Math.abs(currentScrollY - lastScrollY) > 10) {
          if (currentScrollY > lastScrollY && currentScrollY > 200) {
            header.classList.add('header-hidden');
          } else {
            header.classList.remove('header-hidden');
          }
          lastScrollY = currentScrollY;
        }
      }
    }, 100));
  }

  async loadSiteSettings() {
    try {
      const response = await this.makeApiRequest(this.config.API.ENDPOINTS.SETTINGS);
      if (response) {
        this.applySiteSettings(response);
      }
    } catch (error) {
      this.config.UTILS.log('warn', 'Failed to load site settings:', error);
      // Continue with default settings
    }
  }

  applySiteSettings(settings) {
    // Apply theme colors
    if (settings.primary_color) {
      document.documentElement.style.setProperty('--primary-color', settings.primary_color);
    }
    if (settings.secondary_color) {
      document.documentElement.style.setProperty('--secondary-color', settings.secondary_color);
    }
    if (settings.accent_color) {
      document.documentElement.style.setProperty('--accent-color', settings.accent_color);
    }

    // Update site name
    if (settings.site_name) {
      const brandTexts = document.querySelectorAll('.brand-text');
      brandTexts.forEach(el => el.textContent = settings.site_name);
      
      // Update page title
      document.title = settings.site_name;
    }

    // Update meta description
    if (settings.site_description) {
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', settings.site_description);
      }
    }

    this.config.UTILS.log('info', 'Site settings applied', settings);
  }

  async makeApiRequest(endpoint, options = {}) {
    const url = this.config.UTILS.getApiUrl(endpoint);
    const defaultOptions = {
      method: 'GET',
      headers: {
        ...this.config.API.HEADERS,
        'Accept-Language': this.currentLanguage
      },
      credentials: 'include' // Include cookies for session management
    };

    const requestOptions = { ...defaultOptions, ...options };

    try {
      this.config.UTILS.log('debug', `Making API request to: ${url}`, requestOptions);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.API.TIMEOUT);
      
      const response = await fetch(url, {
        ...requestOptions,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      this.config.UTILS.log('debug', `API response:`, data);
      
      return data;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('طلب انتهت مهلته الزمنية');
      }
      
      this.config.UTILS.log('error', `API request failed:`, error);
      throw error;
    }
  }

  showError(message, duration = 5000) {
    this.showMessage(message, 'error', duration);
  }

  showSuccess(message, duration = 3000) {
    this.showMessage(message, 'success', duration);
  }

  showMessage(message, type = 'info', duration = 3000) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message-toast');
    existingMessages.forEach(msg => msg.remove());

    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `message-toast message-${type}`;
    messageEl.textContent = message;

    // Add styles
    Object.assign(messageEl.style, {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '12px 20px',
      borderRadius: '8px',
      color: 'white',
      fontSize: '14px',
      fontWeight: '500',
      zIndex: '9999',
      maxWidth: '300px',
      wordWrap: 'break-word',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease-in-out',
      backgroundColor: type === 'error' ? '#ef4444' : 
                      type === 'success' ? '#10b981' : 
                      type === 'warning' ? '#f59e0b' : '#3b82f6'
    });

    // Add to page
    document.body.appendChild(messageEl);

    // Animate in
    setTimeout(() => {
      messageEl.style.transform = 'translateX(0)';
    }, 100);

    // Auto remove
    setTimeout(() => {
      messageEl.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (messageEl.parentNode) {
          messageEl.remove();
        }
      }, 300);
    }, duration);
  }

  showOfflineMessage() {
    this.showMessage('لا يوجد اتصال بالإنترنت', 'warning', 0);
  }

  hideOfflineMessage() {
    const offlineMessage = document.querySelector('.message-toast.message-warning');
    if (offlineMessage) {
      offlineMessage.remove();
    }
  }

  handleResize() {
    // Close mobile menu on resize to desktop
    if (window.innerWidth > this.config.UI.BREAKPOINTS.MOBILE) {
      this.closeMobileMenu();
    }
  }

  // Utility method to format numbers with Arabic/English locale
  formatNumber(number, language = null) {
    const lang = language || this.currentLanguage;
    const locale = lang === 'ar' ? 'ar-SA' : 'en-US';
    return new Intl.NumberFormat(locale).format(number);
  }

  // Utility method to get relative time
  getRelativeTime(date, language = null) {
    const lang = language || this.currentLanguage;
    const locale = lang === 'ar' ? 'ar' : 'en';
    
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const now = new Date();
    const past = new Date(date);
    const diffInSeconds = Math.floor((past - now) / 1000);
    
    const intervals = [
      { label: 'year', seconds: 31536000 },
      { label: 'month', seconds: 2592000 },
      { label: 'day', seconds: 86400 },
      { label: 'hour', seconds: 3600 },
      { label: 'minute', seconds: 60 }
    ];
    
    for (const interval of intervals) {
      const count = Math.floor(Math.abs(diffInSeconds) / interval.seconds);
      if (count >= 1) {
        return rtf.format(-count, interval.label);
      }
    }
    
    return rtf.format(diffInSeconds, 'second');
  }

  // Method to handle language changes
  onLanguageChange(newLanguage) {
    this.currentLanguage = newLanguage;
    this.config.UTILS.log('info', `Language changed to: ${newLanguage}`);
    
    // Update page direction
    document.documentElement.lang = newLanguage;
    document.documentElement.dir = newLanguage === 'ar' ? 'rtl' : 'ltr';
    
    // Update font family
    document.body.style.fontFamily = newLanguage === 'ar' ? 
      'var(--font-arabic)' : 'var(--font-english)';
  }
}

// Intersection Observer for animations
class AnimationObserver {
  constructor() {
    this.observer = new IntersectionObserver(
      this.handleIntersect.bind(this),
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );
    
    this.init();
  }

  init() {
    // Observe elements that should animate on scroll
    const animatedElements = document.querySelectorAll(
      '.article-card, .category-card, .section-header'
    );
    
    animatedElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      this.observer.observe(el);
    });
  }

  handleIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const element = entry.target;
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
        this.observer.unobserve(element);
      }
    });
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize main app
  window.kasrahApp = new KasrahApp();
  
  // Initialize animations if supported
  if ('IntersectionObserver' in window) {
    window.animationObserver = new AnimationObserver();
  }
  
  // Initialize service worker if supported
  if ('serviceWorker' in navigator && window.CONFIG.FEATURES.OFFLINE_MODE) {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        window.CONFIG.UTILS.log('info', 'Service Worker registered:', registration);
      })
      .catch(error => {
        window.CONFIG.UTILS.log('warn', 'Service Worker registration failed:', error);
      });
  }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KasrahApp, AnimationObserver };
}