import { Article } from './supabase';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const headers = {
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
};

export const articlesAPI = {
  async getAll(): Promise<Article[]> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/articles`, { headers });
    if (!response.ok) throw new Error('Failed to fetch articles');
    return response.json();
  },

  async getById(id: string): Promise<Article> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/articles/${id}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch article');
    return response.json();
  },

  async create(article: Partial<Article>): Promise<Article> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/articles`, {
      method: 'POST',
      headers,
      body: JSON.stringify(article),
    });
    if (!response.ok) throw new Error('Failed to create article');
    return response.json();
  },

  async update(id: string, article: Partial<Article>): Promise<Article> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/articles/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(article),
    });
    if (!response.ok) throw new Error('Failed to update article');
    return response.json();
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/articles/${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to delete article');
  },

  async scrape(): Promise<any> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/scrape-beyondchats`, {
      method: 'POST',
      headers,
    });
    if (!response.ok) throw new Error('Failed to scrape articles');
    return response.json();
  },

  async enhance(openaiKey: string): Promise<any> {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/enhance-article`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ openai_key: openaiKey }),
    });
    if (!response.ok) throw new Error('Failed to enhance article');
    return response.json();
  },
};
