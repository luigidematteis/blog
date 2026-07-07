# Vanilla Blog Compiler

A minimalist, high-performance, and SEO-optimized static blog architecture built from scratch. It compiles raw Markdown files into lightweight, semantic HTML pages designed to blend seamlessly with your portfolio website's layout and styling.

---

## 📁 Directory Structure

All source drafting files are located in `src/` while the root directories contain the compiled production assets.

```text
blog/
├── src/
│   ├── assets/             # Local images, diagrams, and files for posts
│   │   └── hello-world-cover.jpg          # Sample cover / icon image
│   ├── template.html       # The global HTML shell with dynamic SEO placeholders
│   └── posts/              # Your raw Markdown source posts
├── assets/                 # Compiled assets folder copied dynamically during build
│   └── hello-world-cover.jpg
├── posts/                  # Compiled output directory containing static HTML files
│   ├── hello-world.html
│   └── mastering-css-grid-layouts.html
├── index.html              # The static blog homepage listing all published articles
├── styles.css              # Premium responsive typography stylesheet aligned with portfolio
├── build.js                # Vanilla Node.js compiler using marked & gray-matter
├── package.json            # Dependencies and compile scripts
└── .gitignore              # Repository file exclusion rules
```

---

## 🚀 Getting Started

### 1. Install Dependencies
Make sure you have Node.js installed, navigate to the `blog` folder, and run:
```bash
npm install
```
This will install `marked` (Markdown compiler) and `gray-matter` (metadata front-matter parser).

### 2. Compile the Blog
To compile the static pages from your Markdown drafts and sync your assets:
```bash
npm run build
```
Once run, the output files `index.html`, `posts/*.html`, and `assets/*` will be generated or updated instantly.

---

## ✍️ Writing a New Post

To publish a new article, create a new Markdown file inside the `src/posts/` directory (e.g., `src/posts/my-new-post.md`).

### Front-Matter Format
Configure your post using the YAML metadata header enclosed in `---` at the top of the file:

```markdown
---
title: "Advanced System Design & Kubernetes Patterns"
date: "2026-07-07"
description: "A short description detailing cloud design patterns for search engine crawler optimization."
summary: "A brief card summary paragraph displayed in the list of articles on the homepage."
tags: ["devops", "cloud", "kubernetes"]
author: "Luigi De Matteis"
icon: "cloud"
image: "../assets/cloud-architecture-diagram.jpg"
---

Start writing your post content here directly in Markdown. 
```

> [!IMPORTANT]
> **No H1 Headings:** Do not start your markdown body with a `# Heading` tag. The compilation script automatically takes the `title` front-matter variable and injects it into a semantic `<h1 class="post-title">` tag within the post template header, maintaining a single `<h1>` hierarchy on the page for SEO best practices.

---

## 🖼️ Managing Local Images & Assets

### How to Add Post Images
1. Place the image file (e.g., `diagram.png`) inside the **`src/assets/`** folder.
2. Link the image in your Markdown file using a relative path:
   * **As a cover banner:** Set `image: "../assets/diagram.png"` in the front-matter.
   * **Inline in the body:** Use standard Markdown syntax:
     ```markdown
     ![My System Diagram](../assets/diagram.png)
     ```

### Why this path works
Both your draft files (`src/posts/post.md`) and compiled HTML outputs (`posts/post.html`) reside **one subfolder deep** inside the directory tree. This means they both use the exact same relative depth to reference asset files (`../assets/`), allowing images to render correctly in both local Markdown previews (like VS Code or GitHub editor) and the compiled static site.

---

## 🎨 Post Cards and Custom Header Icons

The circular icon box displayed next to your post titles on the homepage listing and at the top of individual articles supports two custom display modes:

### Mode A: Built-in SVG Masks
Pass a standard name matching your portfolio's CSS masks to the `icon` field. The compiler will render a vector dot-pattern icon colored with your portfolio highlight accents:
* `"cloud"` (Green)
* `"infinity"` (Amber)
* `"code"` (Orange)
* `"lock"` (Magenta)

```yaml
icon: "infinity"
```

### Mode B: Custom Circular Thumbnails
Pass a relative file path pointing to an image in your assets folder. The compiler will generate an `<img>` tag and scale/crop the image dynamically into a perfect circle using CSS `object-fit: cover` on any screen width:

```yaml
icon: "../assets/hello-world-cover.jpg"
```

*Note: The compilation script automatically rewrites relative paths from `../assets/...` to `./assets/...` for the homepage index cards so that links resolve cleanly.*

---

## 🌐 Deployment

Because this blog is compiled into static files (`index.html`, `posts/`, `assets/`, `styles.css`), hosting it is straightforward:

1. **Option A: Pre-compiled Deploy (GitHub Pages, Vercel, Netlify)**
   Compile your site locally with `npm run build`, and push the entire folder (including the compiled `index.html`, `posts/`, and `assets/` folders) to your target repository.
2. **Option B: Server-side Compile (CI/CD Pipeline)**
   Keep compiled files (`posts/`, `assets/`, `index.html`) ignored in git, and configure your hosting provider (Vercel, Netlify, or GitHub Actions) to run `npm run build` as part of the build step before deploying.
