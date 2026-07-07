import fs from 'fs';
import path from 'path';
import { marked } from 'marked';
import matter from 'gray-matter';

// Paths
const SRC_DIR = path.resolve('src');
const SRC_POSTS_DIR = path.join(SRC_DIR, 'posts');
const SRC_ASSETS_DIR = path.join(SRC_DIR, 'assets');
const DIST_POSTS_DIR = path.resolve('posts');
const DIST_ASSETS_DIR = path.resolve('assets');
const INDEX_OUTPUT = path.resolve('index.html');
const TEMPLATE_PATH = path.join(SRC_DIR, 'template.html');

// Helper to format ISO dates (e.g. 2026-07-06) into readable titles (e.g. July 6, 2026)
function formatReadableDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  // Check if dateString is valid
  const dateObj = new Date(dateString);
  if (isNaN(dateObj.getTime())) {
    return dateString; // fallback
  }
  return dateObj.toLocaleDateString('en-US', options);
}

// Simple template replacement function
function renderTemplate(template, data) {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    // Replace all occurrences of {{KEY}} with value
    const placeholder = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(placeholder, value || '');
  }
  return result;
}

function build() {
  console.log('Starting blog build process...');

  // Ensure output directory for posts exists
  if (!fs.existsSync(DIST_POSTS_DIR)) {
    fs.mkdirSync(DIST_POSTS_DIR, { recursive: true });
    console.log(`Created directory: ${DIST_POSTS_DIR}`);
  }

  // Copy assets folder if it exists
  if (fs.existsSync(SRC_ASSETS_DIR)) {
    fs.cpSync(SRC_ASSETS_DIR, DIST_ASSETS_DIR, { recursive: true });
    console.log(`Copied assets: ${SRC_ASSETS_DIR} -> ${DIST_ASSETS_DIR}`);
  }

  // Ensure template file exists
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`Error: Template file not found at ${TEMPLATE_PATH}`);
    process.exit(1);
  }

  const templateHTML = fs.readFileSync(TEMPLATE_PATH, 'utf-8');

  // Read all markdown files in src/posts
  if (!fs.existsSync(SRC_POSTS_DIR)) {
    console.error(`Error: Source posts directory not found at ${SRC_POSTS_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(SRC_POSTS_DIR);
  const markdownFiles = files.filter(file => file.endsWith('.md'));

  console.log(`Found ${markdownFiles.length} markdown post(s) to process.`);
  
  const postsMetadataList = [];

  // Compile each post
  for (const file of markdownFiles) {
    const filePath = path.join(SRC_POSTS_DIR, file);
    const rawContent = fs.readFileSync(filePath, 'utf-8');
    
    // Parse front matter and markdown body
    const { data: frontMatter, content: markdownBody } = matter(rawContent);
    
    // Parse Markdown to HTML
    const htmlContent = marked.parse(markdownBody);
    
    const slug = path.parse(file).name;
    const outputFilename = `${slug}.html`;
    const outputPath = path.join(DIST_POSTS_DIR, outputFilename);
    const postRelativeUrl = `posts/${outputFilename}`;

    // Format the date
    const formattedDate = frontMatter.date ? formatReadableDate(frontMatter.date) : 'Undated';
    
    // Prepare tags HTML
    const tagsArray = frontMatter.tags || [];
    const tagsHtml = tagsArray.map(tag => `<span class="chip">#${tag}</span>`).join('\n');

    const iconType = frontMatter.icon || 'code';
    const isImagePath = iconType.includes('.') || iconType.includes('/');
    
    let headerIconHtml = '';
    if (isImagePath) {
      headerIconHtml = `
        <div class="card-icon-container" style="margin: 0 auto 1.5rem;">
          <img src="${iconType}" class="card-icon-image" alt="Article icon" />
        </div>
      `;
    } else {
      headerIconHtml = `<div class="dot-icon ${iconType}" style="margin: 0 auto 1.5rem; display: block;" aria-hidden="true"></div>`;
    }

    // Build the post article layout
    const articleHtml = `
      <article class="post">
        <header class="post-header">
          ${headerIconHtml}
          <p class="eyebrow">${formattedDate} &bull; By ${frontMatter.author || 'Author'}</p>
          <h1 class="post-title">${frontMatter.title || 'Untitled Post'}</h1>
          <div class="chips" style="justify-content: center; margin-top: 16px; margin-bottom: 24px;">
            ${tagsHtml}
          </div>
        </header>
        ${frontMatter.image ? `<div class="post-hero-image"><img src="${frontMatter.image}" alt="${frontMatter.title}" /></div>` : ''}
        <div class="post-body">
          ${htmlContent}
        </div>
        <div class="post-footer">
          <a href="../index.html" class="back-link">&larr; Back to Articles</a>
        </div>
      </article>
    `;

    // Replace placeholders for the individual post page
    const finalPostHTML = renderTemplate(templateHTML, {
      TITLE: `${frontMatter.title || 'Post'} — Luigi De Matteis Blog`,
      DESCRIPTION: frontMatter.description || frontMatter.summary || 'Blog article',
      OG_TYPE: 'article',
      OG_IMAGE: frontMatter.image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
      OG_URL: `posts/${outputFilename}`,
      ROOT_PATH: '../', // Root is up one directory from the posts folder
      CONTENT: articleHtml
    });

    // Write file to output folder
    fs.writeFileSync(outputPath, finalPostHTML, 'utf-8');
    console.log(`Compiled: ${file} -> ${postRelativeUrl}`);

    // Store metadata for homepage indexing (include raw date for sorting)
    postsMetadataList.push({
      title: frontMatter.title || 'Untitled Post',
      date: frontMatter.date || '1970-01-01',
      formattedDate,
      description: frontMatter.description || '',
      summary: frontMatter.summary || '',
      tags: tagsArray,
      url: postRelativeUrl,
      author: frontMatter.author || 'Author',
      icon: iconType
    });
  }

  // Sort posts chronologically (newest first)
  postsMetadataList.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Generate the posts list for the homepage index
  let homepageContent = `
    <div class="hero">
      <h1 class="hero-title">Reflections on <span class="gradient-text">System Design &amp; Technology</span></h1>
      <p class="hero-subtitle">Articles on software engineering, cloud infrastructures, and system performance optimizations.</p>
    </div>
    
    <section class="posts-section" style="padding-top: 0;">
      <p class="eyebrow">Published Articles</p>
      <div class="cards">
  `;

  if (postsMetadataList.length === 0) {
    homepageContent += `<p class="no-posts">No articles published yet. Check back soon!</p>`;
  } else {
    for (const post of postsMetadataList) {
      const iconValue = post.icon || 'code';
      const isPostImagePath = iconValue.includes('.') || iconValue.includes('/');
      
      let iconHtml = '';
      if (isPostImagePath) {
        // Resolve path for homepage (replace ../assets/ with ./assets/)
        const homepageIconPath = iconValue.startsWith('../assets/') 
          ? iconValue.replace('../assets/', './assets/') 
          : iconValue;
          
        iconHtml = `
          <div class="card-icon-container">
            <img src="${homepageIconPath}" class="card-icon-image" alt="Article icon" />
          </div>
        `;
      } else {
        iconHtml = `<div class="dot-icon ${iconValue}" aria-hidden="true"></div>`;
      }

      const tagsHtml = post.tags.map(tag => `<span class="chip">#${tag}</span>`).join(' ');
      
      homepageContent += `
        <article class="card">
          <div class="card-head">
            ${iconHtml}
            <div>
              <h3><a href="${post.url}">${post.title}</a></h3>
              <p class="meta"><time datetime="${post.date}">${post.formattedDate}</time> &bull; By ${post.author}</p>
            </div>
          </div>
          <p>${post.summary || post.description || 'No summary available.'}</p>
          <div class="card-footer" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; margin-top: 10px;">
            <div class="chips">${tagsHtml}</div>
            <a href="${post.url}" class="card-read-more">Read Article &rarr;</a>
          </div>
        </article>
      `;
    }
  }

  homepageContent += `
      </div>
    </section>
  `;

  // Compile the homepage index
  const finalIndexHTML = renderTemplate(templateHTML, {
    TITLE: 'Luigi De Matteis — Blog',
    DESCRIPTION: 'Luigi De Matteis — Software engineering, DevOps, and cloud blog. Articles about Kubernetes, DevOps tools, high-performance software, and query optimization.',
    OG_TYPE: 'website',
    OG_IMAGE: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    OG_URL: 'index.html',
    ROOT_PATH: './', // Root is the current folder
    CONTENT: homepageContent
  });

  fs.writeFileSync(INDEX_OUTPUT, finalIndexHTML, 'utf-8');
  console.log(`Generated homepage: ${INDEX_OUTPUT}`);
  console.log('Build completed successfully.');
}

build();
