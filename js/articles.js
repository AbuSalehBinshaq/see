/**
 * Articles Management for Kasrah Frontend
 * إدارة المقالات للواجهة الأمامية لموقع كسرة
 */

class ArticlesManager {
  constructor() {
    this.config = window.CONFIG;
    this.articles = [];
    this.currentPage = 1;
    this.hasMore = true;
    this.isLoading = false;
    this.currentCategory = null;
    this.currentLanguage = this.config.UTILS.getCurrentLanguage();
    
    this.init();
  }

  async init() {
    try {
      this.config.UTILS.log('info', 'Initializing Articles Manager...');
      
      this.initializeElements();
      this.initializeEventListeners();
      
      // Load initial articles
      await this.loadArticles();
      
      this.config.UTILS.log('info', 'Articles Manager initialized successfully');
    } catch (error) {
      this.config.UTILS.log('error', 'Failed to initialize Articles Manager:', error);
      this.showError('فشل في تحميل المقالات');
    }
  }

  initializeElements() {
    this.articlesGrid = document.getElementById('articles-grid');
    this.loadingEl = document.getElementById('articles-loading');
    this.loadMoreBtn = document.getElementById('load-more-btn');
    
    if (!this.articlesGrid) {
      this.config.UTILS.log('warn', 'Articles grid element not found');
    }
  }

  initializeEventListeners() {
    // Load more button
    if (this.loadMoreBtn) {
      this.loadMoreBtn.addEventListener('click', () => {
        this.loadMoreArticles();
      });
    }

    // Category filter links
    document.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        const category = this.extractCategoryFromUrl(card.href);
        this.filterByCategory(category);
      });
    });

    // Language change listener
    document.addEventListener('languageChanged', (e) => {
      this.currentLanguage = e.detail.language;
      this.reloadArticles();
    });

    // Intersection Observer for infinite scroll (optional)
    if ('IntersectionObserver' in window && this.loadMoreBtn) {
      this.setupInfiniteScroll();
    }
  }

  setupInfiniteScroll() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && this.hasMore && !this.isLoading) {
            this.loadMoreArticles();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(this.loadMoreBtn);
  }

  async loadArticles(reset = false) {
    if (this.isLoading) return;
    
    try {
      this.isLoading = true;
      this.showLoading();

      if (reset) {
        this.articles = [];
        this.currentPage = 1;
        this.hasMore = true;
        if (this.articlesGrid) {
          this.articlesGrid.innerHTML = '';
        }
      }

      const endpoint = this.currentCategory 
        ? `${this.config.API.ENDPOINTS.ARTICLES}?category=${this.currentCategory}&limit=${this.config.UI.PAGINATION.ARTICLES_PER_PAGE}&page=${this.currentPage}`
        : `${this.config.API.ENDPOINTS.ARTICLES_BY_LANGUAGE}/${this.currentLanguage}?limit=${this.config.UI.PAGINATION.ARTICLES_PER_PAGE}&offset=${(this.currentPage - 1) * this.config.UI.PAGINATION.ARTICLES_PER_PAGE}`;

      const articles = await window.kasrahApp.makeApiRequest(endpoint);
      
      if (articles && articles.length > 0) {
        this.articles.push(...articles);
        this.renderArticles(articles, reset);
        
        // Check if there are more articles
        this.hasMore = articles.length === this.config.UI.PAGINATION.ARTICLES_PER_PAGE;
        this.updateLoadMoreButton();
      } else {
        this.hasMore = false;
        this.updateLoadMoreButton();
        
        if (reset) {
          this.showNoArticles();
        }
      }

    } catch (error) {
      this.config.UTILS.log('error', 'Failed to load articles:', error);
      this.showError('فشل في تحميل المقالات');
    } finally {
      this.isLoading = false;
      this.hideLoading();
    }
  }

  async loadMoreArticles() {
    if (!this.hasMore || this.isLoading) return;
    
    this.currentPage++;
    await this.loadArticles(false);
  }

  async reloadArticles() {
    await this.loadArticles(true);
  }

  async filterByCategory(category) {
    this.currentCategory = category;
    await this.loadArticles(true);
  }

  renderArticles(articles, reset = false) {
    if (!this.articlesGrid) return;

    if (reset) {
      this.articlesGrid.innerHTML = '';
    }

    articles.forEach(article => {
      const articleCard = this.createArticleCard(article);
      this.articlesGrid.appendChild(articleCard);
    });

    // Show the grid
    this.articlesGrid.style.display = 'grid';

    // Animate new cards if IntersectionObserver is available
    if (window.animationObserver) {
      const newCards = this.articlesGrid.querySelectorAll('.article-card:not([data-animated])');
      newCards.forEach(card => {
        card.setAttribute('data-animated', 'true');
        window.animationObserver.observer.observe(card);
      });
    }
  }

  createArticleCard(article) {
    const card = document.createElement('div');
    card.className = 'article-card';
    card.setAttribute('data-id', article.id);
    card.setAttribute('dir', this.currentLanguage === 'ar' ? 'rtl' : 'ltr');

    const imageUrl = article.thumbnail_url || article.image_url || 'https://via.placeholder.com/400x250/1e3a8a/ffffff?text=كسرة';
    const title = this.getLocalizedText(article, 'title');
    const description = this.getLocalizedText(article, 'description');
    const author = article.author || 'كسرة - Kasrah';
    const publishDate = this.config.UTILS.formatDate(article.published_at, this.currentLanguage);

    card.innerHTML = `
      <div class="article-image">
        <img src="${imageUrl}" alt="${title}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x250/1e3a8a/ffffff?text=كسرة'">
      </div>
      <div class="article-content">
        <h3 class="article-title">${title}</h3>
        <p class="article-description">${description}</p>
        <div class="article-meta">
          <span class="article-author">${this.currentLanguage === 'ar' ? 'من:' : 'By:'} ${author}</span>
          <span class="article-date">${publishDate}</span>
        </div>
      </div>
    `;

    // Add click handler
    card.addEventListener('click', () => {
      this.openArticle(article.slug);
    });

    // Add keyboard navigation
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.openArticle(article.slug);
      }
    });

    return card;
  }

  getLocalizedText(article, field) {
    const englishField = `${field}_en`;
    
    if (this.currentLanguage === 'en') {
      return article[englishField] || article[field] || '';
    } else {
      return article[field] || article[englishField] || '';
    }
  }

  openArticle(slug) {
    // For static site, we'll navigate to the article page
    const articleUrl = `/articles/${slug}.html`;
    window.location.href = articleUrl;
  }

  extractCategoryFromUrl(url) {
    const match = url.match(/\/category\/([^\/]+)/);
    return match ? match[1] : null;
  }

  showLoading() {
    if (this.loadingEl) {
      this.loadingEl.style.display = 'flex';
    }
  }

  hideLoading() {
    if (this.loadingEl) {
      this.loadingEl.style.display = 'none';
    }
  }

  updateLoadMoreButton() {
    if (!this.loadMoreBtn) return;

    if (this.hasMore && this.articles.length > 0) {
      this.loadMoreBtn.style.display = 'inline-flex';
      this.loadMoreBtn.disabled = false;
      this.loadMoreBtn.textContent = this.currentLanguage === 'ar' ? 'تحميل المزيد' : 'Load More';
    } else {
      this.loadMoreBtn.style.display = 'none';
    }
  }

  showNoArticles() {
    if (!this.articlesGrid) return;

    const noArticlesMessage = document.createElement('div');
    noArticlesMessage.className = 'no-articles-message';
    noArticlesMessage.innerHTML = `
      <div style="text-align: center; padding: 3rem; color: var(--text-secondary);">
        <h3>${this.currentLanguage === 'ar' ? 'لا توجد مقالات' : 'No Articles Found'}</h3>
        <p>${this.currentLanguage === 'ar' ? 'لم نجد أي مقالات في هذا القسم' : 'We couldn\'t find any articles in this section'}</p>
      </div>
    `;

    this.articlesGrid.innerHTML = '';
    this.articlesGrid.appendChild(noArticlesMessage);
    this.articlesGrid.style.display = 'block';
  }

  showError(message) {
    if (window.kasrahApp) {
      window.kasrahApp.showError(message);
    }

    // Also show in articles grid if empty
    if (this.articlesGrid && this.articles.length === 0) {
      const errorMessage = document.createElement('div');
      errorMessage.className = 'error-message';
      errorMessage.innerHTML = `
        <div style="text-align: center; padding: 3rem; color: var(--error-color);">
          <h3>${this.currentLanguage === 'ar' ? 'خطأ في تحميل المقالات' : 'Error Loading Articles'}</h3>
          <p>${message}</p>
          <button class="btn btn-secondary" onclick="window.articlesManager.reloadArticles()" style="margin-top: 1rem;">
            ${this.currentLanguage === 'ar' ? 'إعادة المحاولة' : 'Try Again'}
          </button>
        </div>
      `;

      this.articlesGrid.innerHTML = '';
      this.articlesGrid.appendChild(errorMessage);
      this.articlesGrid.style.display = 'block';
    }
  }

  // Search functionality
  async searchArticles(query) {
    if (!query.trim()) {
      await this.reloadArticles();
      return;
    }

    try {
      this.isLoading = true;
      this.showLoading();

      // For now, we'll filter locally. In production, you'd want server-side search
      const filteredArticles = this.articles.filter(article => {
        const title = this.getLocalizedText(article, 'title').toLowerCase();
        const description = this.getLocalizedText(article, 'description').toLowerCase();
        const searchTerm = query.toLowerCase();

        return title.includes(searchTerm) || description.includes(searchTerm);
      });

      this.renderArticles(filteredArticles, true);

      if (filteredArticles.length === 0) {
        this.showNoArticles();
      }

    } catch (error) {
      this.config.UTILS.log('error', 'Search failed:', error);
      this.showError('فشل في البحث');
    } finally {
      this.isLoading = false;
      this.hideLoading();
    }
  }

  // Get articles by category
  async getArticlesByCategory(category) {
    try {
      const endpoint = `${this.config.API.ENDPOINTS.ARTICLES}?category=${category}&limit=10`;
      return await window.kasrahApp.makeApiRequest(endpoint);
    } catch (error) {
      this.config.UTILS.log('error', `Failed to get articles for category ${category}:`, error);
      return [];
    }
  }

  // Get related articles
  async getRelatedArticles(articleId, limit = 4) {
    try {
      const endpoint = `${this.config.API.ENDPOINTS.ARTICLES}?exclude=${articleId}&limit=${limit}`;
      return await window.kasrahApp.makeApiRequest(endpoint);
    } catch (error) {
      this.config.UTILS.log('error', `Failed to get related articles for ${articleId}:`, error);
      return [];
    }
  }
}

// Initialize Articles Manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize on pages that have articles
  if (document.getElementById('articles-grid')) {
    window.articlesManager = new ArticlesManager();
  }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ArticlesManager;
}