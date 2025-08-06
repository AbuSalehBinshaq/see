/**
 * Language Switcher - مبدل اللغة
 * يدعم تغيير اللغة بين العربية والإنجليزية
 */

class LanguageSwitcher {
  constructor() {
    this.currentLanguage = 'ar';
    this.supportedLanguages = ['ar', 'en'];
    this.init();
  }

  async init() {
    try {
      // جلب اللغة الحالية من الخادم
      const response = await fetch('/api/current-language');
      const data = await response.json();
      this.currentLanguage = data.language;
      
      // تحديث واجهة المستخدم
      this.updateUI();
      
      // إضافة مستمعي الأحداث
      this.addEventListeners();
      
      console.log(`🌐 تم تهيئة مبدل اللغة. اللغة الحالية: ${this.currentLanguage}`);
    } catch (error) {
      console.error('خطأ في تهيئة مبدل اللغة:', error);
    }
  }

  async changeLanguage(language) {
    if (!this.supportedLanguages.includes(language)) {
      console.error('اللغة غير مدعومة:', language);
      return false;
    }

    try {
      const response = await fetch('/api/change-language', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ language })
      });

      const data = await response.json();
      
      if (data.success) {
        this.currentLanguage = language;
        this.updateUI();
        
        // إعادة تحميل الصفحة لتطبيق التغييرات
        setTimeout(() => {
          window.location.reload();
        }, 500);
        
        return true;
      } else {
        console.error('خطأ في تغيير اللغة:', data.error);
        return false;
      }
    } catch (error) {
      console.error('خطأ في تغيير اللغة:', error);
      return false;
    }
  }

  updateUI() {
    // تحديث اتجاه النص
    document.documentElement.dir = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = this.currentLanguage;
    
    // تحديث أزرار تغيير اللغة
    const languageButtons = document.querySelectorAll('.language-btn');
    languageButtons.forEach(btn => {
      const lang = btn.dataset.language;
      if (lang === this.currentLanguage) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // تحديث النصوص في الواجهة
    this.updateTexts();
  }

  updateTexts() {
    const texts = this.getTexts();
    const currentTexts = texts[this.currentLanguage];
    
    // تحديث النصوص حسب اللغة
    Object.keys(currentTexts).forEach(key => {
      const elements = document.querySelectorAll(`[data-text="${key}"]`);
      elements.forEach(element => {
        element.textContent = currentTexts[key];
      });
    });
  }

  getTexts() {
    return {
      ar: {
        'home': 'الرئيسية',
        'articles': 'المقالات',
        'about': 'حول الموقع',
        'contact': 'اتصل بنا',
        'search': 'بحث',
        'login': 'تسجيل الدخول',
        'logout': 'تسجيل الخروج',
        'read-more': 'اقرأ المزيد',
        'published-on': 'نشر في',
        'by': 'من',
        'loading': 'جاري التحميل...',
        'error': 'حدث خطأ',
        'success': 'تم بنجاح',
        'language': 'اللغة',
        'arabic': 'العربية',
        'english': 'English'
      },
      en: {
        'home': 'Home',
        'articles': 'Articles',
        'about': 'About',
        'contact': 'Contact',
        'search': 'Search',
        'login': 'Login',
        'logout': 'Logout',
        'read-more': 'Read More',
        'published-on': 'Published on',
        'by': 'By',
        'loading': 'Loading...',
        'error': 'Error occurred',
        'success': 'Success',
        'language': 'Language',
        'arabic': 'العربية',
        'english': 'English'
      }
    };
  }

  addEventListeners() {
    // مستمعي أحداث لأزرار تغيير اللغة
    const languageButtons = document.querySelectorAll('.language-btn');
    languageButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const language = btn.dataset.language;
        this.changeLanguage(language);
      });
    });

    // مستمع حدث لتغيير اللغة من القائمة المنسدلة
    const languageSelect = document.querySelector('#language-select');
    if (languageSelect) {
      languageSelect.addEventListener('change', (e) => {
        this.changeLanguage(e.target.value);
      });
    }
  }

  // دالة مساعدة لجلب المقالات حسب اللغة
  async getArticlesByLanguage(language = null, limit = 10) {
    const lang = language || this.currentLanguage;
    try {
      const response = await fetch(`/api/articles-by-language/${lang}?limit=${limit}`);
      const articles = await response.json();
      return articles;
    } catch (error) {
      console.error('خطأ في جلب المقالات:', error);
      return [];
    }
  }

  // دالة مساعدة لتنسيق التاريخ حسب اللغة
  formatDate(date, language = null) {
    const lang = language || this.currentLanguage;
    const locale = lang === 'ar' ? 'ar-SA' : 'en-US';
    return new Date(date).toLocaleDateString(locale);
  }
}

// تهيئة مبدل اللغة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
  window.languageSwitcher = new LanguageSwitcher();
});

// تصدير الكلاس للاستخدام في ملفات أخرى
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LanguageSwitcher;
} 