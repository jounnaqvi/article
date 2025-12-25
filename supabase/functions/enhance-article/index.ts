import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface Citation {
  title: string;
  url: string;
  content: string;
}

async function searchGoogle(query: string): Promise<string[]> {
  try {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    const html = await response.text();
    
    const urlRegex = /<a[^>]*href=["'](\/url\?q=([^&"']+))["'][^>]*>/gi;
    const urls: string[] = [];
    let match;
    
    while ((match = urlRegex.exec(html)) !== null && urls.length < 5) {
      try {
        const url = decodeURIComponent(match[2]);
        if (url.startsWith('http') && !url.includes('google.com') && !url.includes('youtube.com')) {
          urls.push(url);
        }
      } catch (e) {
        continue;
      }
    }
    
    return urls.slice(0, 2);
  } catch (error) {
    console.error('Google search error:', error);
    return [];
  }
}

async function scrapeArticle(url: string): Promise<Citation | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    const html = await response.text();
    
    const titleMatch = /<title>([^<]+)<\/title>/i.exec(html);
    const title = titleMatch ? titleMatch[1].replace(/ - .*$/, '').trim() : 'Untitled';
    
    const articleMatch = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(html);
    const mainMatch = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(html);
    const contentHtml = articleMatch ? articleMatch[1] : (mainMatch ? mainMatch[1] : html);
    
    const content = contentHtml
      .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, '')
      .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 3000);
    
    return {
      title,
      url,
      content,
    };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    return null;
  }
}

async function enhanceArticleWithLLM(
  originalTitle: string,
  originalContent: string,
  citations: Citation[],
  openaiKey: string
): Promise<string> {
  try {
    const citationsText = citations
      .map((c, i) => `[Reference ${i + 1}]\nTitle: ${c.title}\nContent: ${c.content}\n`)
      .join('\n');
    
    const prompt = `You are an expert content writer. Your task is to rewrite and enhance the following article to make it more comprehensive, well-structured, and of higher quality, similar to the top-ranking articles provided as references.

Original Article Title: ${originalTitle}

Original Content:
${originalContent}

Reference Articles:
${citationsText}

Instructions:
1. Rewrite the article with improved structure, clarity, and depth
2. Use insights from the reference articles to enhance the content
3. Maintain the core message and topic of the original article
4. Use proper formatting with headings, paragraphs, and bullet points where appropriate
5. Make it more engaging and informative
6. Ensure the content is original and not copied
7. Aim for at least 1000 words

Enhanced Article:`;
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert content writer specializing in creating high-quality, SEO-optimized articles.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    return data.choices[0].message.content;
  } catch (error) {
    console.error('LLM enhancement error:', error);
    throw error;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const body = await req.json();
    const openaiKey = body.openai_key;

    if (!openaiKey) {
      return new Response(
        JSON.stringify({ error: 'OpenAI API key is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Fetching latest article...');
    const { data: articles, error: fetchError } = await supabase
      .from('articles')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(1);

    if (fetchError) throw fetchError;
    if (!articles || articles.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No articles found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const article = articles[0];
    console.log(`Processing article: ${article.title}`);

    console.log('Searching Google...');
    const searchResults = await searchGoogle(article.title);
    console.log(`Found ${searchResults.length} search results`);

    console.log('Scraping top articles...');
    const citations: Citation[] = [];
    for (const url of searchResults) {
      const citation = await scrapeArticle(url);
      if (citation) {
        citations.push(citation);
      }
    }
    console.log(`Scraped ${citations.length} articles`);

    if (citations.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Could not scrape reference articles' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Enhancing article with LLM...');
    const enhancedContent = await enhanceArticleWithLLM(
      article.title,
      article.content,
      citations,
      openaiKey
    );

    const citationsFormatted = citations.map(c => ({
      title: c.title,
      url: c.url,
    }));

    console.log('Updating article in database...');
    const { data: updatedArticle, error: updateError } = await supabase
      .from('articles')
      .update({
        content: enhancedContent,
        status: 'enhanced',
        citations: citationsFormatted,
        updated_at: new Date().toISOString(),
      })
      .eq('id', article.id)
      .select()
      .single();

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Article enhanced successfully',
        article: updatedArticle,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});