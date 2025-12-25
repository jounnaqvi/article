import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface Article {
  title: string;
  content: string;
  excerpt: string;
  author: string;
  published_date: string;
  source_url: string;
  image_url?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('Fetching BeyondChats blogs page...');
    const response = await fetch('https://beyondchats.com/blogs/');
    const html = await response.text();

    const articles: Article[] = [];
    
    const articleRegex = /<article[^>]*>([\s\S]*?)<\/article>/gi;
    const titleRegex = /<h[2-4][^>]*>([^<]+)<\/h[2-4]>/i;
    const linkRegex = /<a[^>]*href=["']([^"']+)["'][^>]*>/i;
    const imgRegex = /<img[^>]*src=["']([^"']+)["'][^>]*>/i;
    const dateRegex = /<time[^>]*datetime=["']([^"']+)["'][^>]*>([^<]*)<\/time>/i;
    
    let match;
    while ((match = articleRegex.exec(html)) !== null) {
      const articleHtml = match[1];
      
      const titleMatch = titleRegex.exec(articleHtml);
      const linkMatch = linkRegex.exec(articleHtml);
      const imgMatch = imgRegex.exec(articleHtml);
      const dateMatch = dateRegex.exec(articleHtml);
      
      if (titleMatch && linkMatch) {
        const title = titleMatch[1].trim();
        const url = linkMatch[1].startsWith('http') ? linkMatch[1] : `https://beyondchats.com${linkMatch[1]}`;
        const imageUrl = imgMatch ? (imgMatch[1].startsWith('http') ? imgMatch[1] : `https://beyondchats.com${imgMatch[1]}`) : undefined;
        const publishedDate = dateMatch ? dateMatch[1] : new Date().toISOString();
        
        console.log(`Found article: ${title}`);
        
        try {
          const articleResponse = await fetch(url);
          const articleHtml = await articleResponse.text();
          
          const contentMatch = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(articleHtml);
          const content = contentMatch ? contentMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().substring(0, 2000) : 'Content not available';
          const excerpt = content.substring(0, 200) + '...';
          
          articles.push({
            title,
            content,
            excerpt,
            author: 'BeyondChats',
            published_date: publishedDate,
            source_url: url,
            image_url: imageUrl,
          });
        } catch (error) {
          console.error(`Error fetching article ${url}:`, error);
        }
      }
    }
    
    articles.sort((a, b) => new Date(a.published_date).getTime() - new Date(b.published_date).getTime());
    const oldestFive = articles.slice(0, 5);
    
    console.log(`Storing ${oldestFive.length} articles in database...`);
    
    const { data, error } = await supabase
      .from('articles')
      .insert(oldestFive)
      .select();
    
    if (error) {
      throw error;
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        message: `Successfully scraped and stored ${oldestFive.length} articles`,
        articles: data,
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