import { useState, useEffect } from 'react';
import { Article } from './lib/supabase';
import { articlesAPI } from './lib/api';
import { ArticleCard } from './components/ArticleCard';
import { ArticleDetail } from './components/ArticleDetail';
import { ArticleForm } from './components/ArticleForm';
import { Plus, RefreshCw, Sparkles, Loader2 } from 'lucide-react';

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [openaiKey, setOpenaiKey] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const data = await articlesAPI.getAll();
      setArticles(data);
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScrape = async () => {
    if (!confirm('This will scrape articles from BeyondChats blog. Continue?')) return;

    try {
      setScraping(true);
      await articlesAPI.scrape();
      await loadArticles();
      alert('Articles scraped successfully!');
    } catch (error) {
      alert('Failed to scrape articles: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setScraping(false);
    }
  };

  const handleEnhance = async () => {
    setShowApiKeyModal(true);
  };

  const handleEnhanceWithKey = async () => {
    if (!openaiKey) {
      alert('Please enter an OpenAI API key');
      return;
    }

    try {
      setEnhancing(true);
      setShowApiKeyModal(false);
      await articlesAPI.enhance(openaiKey);
      await loadArticles();
      alert('Article enhanced successfully!');
    } catch (error) {
      alert('Failed to enhance article: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setEnhancing(false);
    }
  };

  const handleCreate = async (articleData: Partial<Article>) => {
    await articlesAPI.create(articleData);
    await loadArticles();
    setShowCreateForm(false);
  };

  const handleUpdate = async (articleData: Partial<Article>) => {
    if (!editingArticle) return;
    await articlesAPI.update(editingArticle.id, articleData);
    await loadArticles();
    setEditingArticle(null);
    setSelectedArticle(null);
  };

  const handleDelete = async (article: Article) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    try {
      await articlesAPI.delete(article.id);
      await loadArticles();
      setSelectedArticle(null);
    } catch (error) {
      alert('Failed to delete article: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Article Management System</h1>
              <p className="text-gray-600 mt-1">Scrape, enhance, and manage articles</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleScrape}
                disabled={scraping}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {scraping ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Scraping...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    <span>Scrape Articles</span>
                  </>
                )}
              </button>
              <button
                onClick={handleEnhance}
                disabled={enhancing || articles.length === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {enhancing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Enhancing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Enhance Latest</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setShowCreateForm(true)}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>New Article</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <RefreshCw className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No articles yet</h3>
            <p className="text-gray-600 mb-6">Get started by scraping articles or creating a new one</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleScrape}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Scrape Articles
              </button>
              <button
                onClick={() => setShowCreateForm(true)}
                className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                Create Article
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onClick={() => setSelectedArticle(article)}
              />
            ))}
          </div>
        )}
      </main>

      {selectedArticle && (
        <ArticleDetail
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          onEdit={() => {
            setEditingArticle(selectedArticle);
            setSelectedArticle(null);
          }}
          onDelete={() => handleDelete(selectedArticle)}
        />
      )}

      {editingArticle && (
        <ArticleForm
          article={editingArticle}
          onClose={() => setEditingArticle(null)}
          onSubmit={handleUpdate}
        />
      )}

      {showCreateForm && (
        <ArticleForm
          onClose={() => setShowCreateForm(false)}
          onSubmit={handleCreate}
        />
      )}

      {showApiKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Enter OpenAI API Key</h3>
            <p className="text-gray-600 mb-4">
              An OpenAI API key is required to enhance articles using GPT-3.5
            </p>
            <input
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowApiKeyModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleEnhanceWithKey}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Enhance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
