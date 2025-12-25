/*
  # Create articles table

  1. New Tables
    - `articles`
      - `id` (uuid, primary key) - Unique identifier for each article
      - `title` (text) - Article title
      - `content` (text) - Full article content
      - `excerpt` (text) - Short excerpt or summary
      - `author` (text) - Article author name
      - `published_date` (timestamptz) - When the article was published
      - `source_url` (text) - Original URL of the article
      - `image_url` (text, nullable) - Article featured image
      - `status` (text) - Article status (draft, published, enhanced)
      - `citations` (jsonb, nullable) - Array of citation objects for reference articles
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Record last update timestamp
      
  2. Security
    - Enable RLS on `articles` table
    - Add policy for public read access to published articles
    - Add policy for authenticated users to manage articles
*/

CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  excerpt text DEFAULT '',
  author text DEFAULT '',
  published_date timestamptz DEFAULT now(),
  source_url text DEFAULT '',
  image_url text,
  status text DEFAULT 'published',
  citations jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published articles"
  ON articles FOR SELECT
  USING (status = 'published' OR status = 'enhanced');

CREATE POLICY "Authenticated users can insert articles"
  ON articles FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update articles"
  ON articles FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete articles"
  ON articles FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_articles_published_date ON articles(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);