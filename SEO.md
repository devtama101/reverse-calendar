# SEO Documentation - Reverse Calendar

## Overview
This document describes the SEO implementation for Reverse Calendar app hosted at https://reverse-calendar.webartisan.id

## SEO Features Implemented

### 1. Meta Tags

#### Basic Meta Tags
- **Title**: "Reverse Calendar - Time Budget Tracker"
- **Description**: "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity."
- **Keywords**: time tracking app, weekly time budget, time management tracker, reverse calendar, productivity tracker, time analytics, weekly time report, time logging, budget tracker, productivity tool
- **Author**: Webartisan
- **Publisher**: Webartisan

#### Open Graph Tags (Facebook/LinkedIn)
- og:type: website
- og:locale: en_US
- og:title: Reverse Calendar - Time Budget Tracker
- og:description: Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity.
- og:url: https://reverse-calendar.webartisan.id
- og:site_name: Reverse Calendar
- og:image: https://reverse-calendar.webartisan.id/og-image.png (1200x630)

#### Twitter Card Tags
- twitter:card: summary_large_image
- twitter:creator: @webartisan
- twitter:title: Reverse Calendar - Time Budget Tracker
- twitter:description: Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights.
- twitter:image: https://reverse-calendar.webartisan.id/og-image.png

#### Other Meta Tags
- Canonical URL: https://reverse-calendar.webartisan.id
- Robots: index, follow
- Googlebot: index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1

### 2. Structured Data (JSON-LD)

```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Reverse Calendar",
  "description": "Track where your time actually goes. Set weekly time budgets, log activities, and get visual insights to improve your productivity.",
  "url": "https://reverse-calendar.webartisan.id",
  "applicationCategory": "ProductivityApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "featureList": [
    "Time tracking with categories",
    "Weekly budget setting",
    "Visual charts and analytics",
    "Weekly consistency score",
    "Time insights and recommendations"
  ]
}
```

### 3. robots.txt

**URL**: https://reverse-calendar.webartisan.id/robots.txt

```
User-agent: *
Allow: /

Disallow: /api/
Disallow: /dashboard/

Sitemap: https://reverse-calendar.webartisan.id/sitemap.xml
```

**File Location**: `app/robots.ts` and `public/robots.txt`

### 4. sitemap.xml

**URL**: https://reverse-calendar.webartisan.id/sitemap.xml

**Pages Included**:
- Home (priority: 1.0, weekly updates)
- /auth/login (priority: 0.8, monthly updates)
- /auth/register (priority: 0.8, monthly updates)

**File Location**: `app/sitemap.ts`

### 5. PWA Manifest

**URL**: https://reverse-calendar.webartisan.id/site.webmanifest

**File Location**: `public/site.webmanifest`

## File Structure

```
reverse-calendar/
├── app/
│   ├── layout.tsx          # Root metadata (Open Graph, Twitter, JSON-LD)
│   ├── page.tsx            # Home page metadata
│   ├── robots.ts           # Dynamic robots.txt generation
│   └── sitemap.ts          # Dynamic sitemap.xml generation
└── public/
    ├── robots.txt          # Fallback robots.txt
    └── site.webmanifest    # PWA manifest
```

## Target Keywords

1. time tracking app
2. weekly time budget
3. time management tracker
4. reverse calendar
5. productivity tracker
6. time analytics
7. weekly time report
8. time logging
9. budget tracker
10. productivity tool

## URLs

| URL | Purpose |
|-----|---------|
| https://reverse-calendar.webartisan.id | Main app |
| https://reverse-calendar.webartisan.id/robots.txt | Search engine rules |
| https://reverse-calendar.webartisan.id/sitemap.xml | Site map for crawlers |
| https://reverse-calendar.webartisan.id/site.webmanifest | PWA manifest |

## Next Steps for Better SEO

1. **Submit to Search Engines**
   - Google Search Console: https://search.google.com/search-console
   - Bing Webmaster Tools: https://www.bing.com/webmasters
   - Submit sitemap.xml to both

2. **Build Backlinks**
   - Create social media accounts
   - Guest post on productivity blogs
   - Submit to app directories

3. **Create Content**
   - Add blog section
   - Create how-to guides
   - Add case studies

4. **Monitor Performance**
   - Google Analytics
   - Google Search Console
   - Track keyword rankings

5. **Add Open Graph Image**
   - Create /public/og-image.png (1200x630)
   - Currently referenced but file doesn't exist

## Technical Notes

- Built with Next.js 16.1.1 App Router
- Uses Next.js Metadata API for dynamic meta tags
- robots.ts and sitemap.ts are route handlers that generate responses dynamically
- JSON-LD structured data embedded in head section

## Last Updated

January 12, 2026
