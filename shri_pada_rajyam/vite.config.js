import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {
  BUSINESS_DESCRIPTION,
  PAGE_DESCRIPTION,
  PAGE_LANGUAGE,
  PAGE_TITLE,
  PROPERTY_CITY,
  PROPERTY_STATE,
  SITE_NAME,
} from './src/data/seo.js'

const escapeXml = (value) =>
  value.replace(/[<>&'"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  })[character])

function seoPlugin(siteUrl, allowAiCrawlers, propertyDetails) {
  const homepageUrl = siteUrl ? `${siteUrl}/` : null
  const businessId = homepageUrl ? `${homepageUrl}#lodgingbusiness` : undefined
  const websiteId = homepageUrl ? `${homepageUrl}#website` : undefined
  const webpageId = homepageUrl ? `${homepageUrl}#webpage` : undefined
  const lodgingBusiness = {
    '@type': 'LodgingBusiness',
    ...(businessId ? { '@id': businessId, url: homepageUrl } : {}),
    name: SITE_NAME,
    description: BUSINESS_DESCRIPTION,
    ...(propertyDetails.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: propertyDetails.address,
            addressLocality: PROPERTY_CITY,
            addressRegion: PROPERTY_STATE,
            addressCountry: 'IN',
          },
        }
      : {}),
    ...(propertyDetails.phone
      ? { telephone: propertyDetails.phone }
      : {}),
    ...(propertyDetails.coordinates
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: propertyDetails.coordinates.latitude,
            longitude: propertyDetails.coordinates.longitude,
          },
        }
      : {}),
    areaServed: {
      '@type': 'City',
      name: PROPERTY_CITY,
      containedInPlace: {
        '@type': 'State',
        name: PROPERTY_STATE,
        containedInPlace: {
          '@type': 'Country',
          name: 'India',
        },
      },
    },
  }
  const website = {
    '@type': 'WebSite',
    ...(websiteId ? { '@id': websiteId, url: homepageUrl } : {}),
    name: SITE_NAME,
    inLanguage: PAGE_LANGUAGE,
    ...(businessId ? { publisher: { '@id': businessId } } : {}),
  }
  const webpage = {
    '@type': 'WebPage',
    ...(webpageId ? { '@id': webpageId, url: homepageUrl } : {}),
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    inLanguage: PAGE_LANGUAGE,
    ...(websiteId ? { isPartOf: { '@id': websiteId } } : {}),
    ...(businessId ? { mainEntity: { '@id': businessId } } : {}),
  }
  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [lodgingBusiness, website, webpage],
  }).replace(/</g, '\\u003c')

  function getRobotsText() {
    const robotsLines = ['User-agent: *', 'Allow: /']
    if (!allowAiCrawlers) {
      for (const crawler of [
        'GPTBot',
        'OAI-SearchBot',
        'ChatGPT-User',
        'Google-Extended',
        'PerplexityBot',
        'ClaudeBot',
        'Claude-User',
        'anthropic-ai',
        'Applebot-Extended',
      ]) {
        robotsLines.push('', `User-agent: ${crawler}`, 'Disallow: /')
      }
    }
    if (homepageUrl) {
      robotsLines.push('', `Sitemap: ${siteUrl}/sitemap.xml`)
    }
    return `${robotsLines.join('\n')}\n`
  }

  function getSitemapText() {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${escapeXml(homepageUrl)}</loc>\n  </url>\n</urlset>\n`
  }

  return {
    name: 'seo-assets',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = (request.url || '').split('?')[0]
        if (pathname === '/robots.txt') {
          response.setHeader('Content-Type', 'text/plain; charset=utf-8')
          response.end(getRobotsText())
          return
        }
        if (pathname === '/sitemap.xml' && homepageUrl) {
          response.setHeader('Content-Type', 'application/xml; charset=utf-8')
          response.end(getSitemapText())
          return
        }
        next()
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler() {
        const tags = [
          { tag: 'title', children: PAGE_TITLE, injectTo: 'head' },
          {
            tag: 'meta',
            attrs: { name: 'description', content: PAGE_DESCRIPTION },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { name: 'robots', content: 'index,follow' },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:type', content: 'website' },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:locale', content: 'en_IN' },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:site_name', content: SITE_NAME },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:title', content: PAGE_TITLE },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { property: 'og:description', content: PAGE_DESCRIPTION },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { name: 'twitter:card', content: 'summary_large_image' },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { name: 'twitter:title', content: PAGE_TITLE },
            injectTo: 'head',
          },
          {
            tag: 'meta',
            attrs: { name: 'twitter:description', content: PAGE_DESCRIPTION },
            injectTo: 'head',
          },
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: structuredData,
            injectTo: 'head',
          },
        ]

        if (homepageUrl) {
          tags.push(
            {
              tag: 'link',
              attrs: { rel: 'canonical', href: homepageUrl },
              injectTo: 'head',
            },
            {
              tag: 'meta',
              attrs: { property: 'og:url', content: homepageUrl },
              injectTo: 'head',
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image',
                content: `${siteUrl}/images/preview.webp`,
              },
              injectTo: 'head',
            },
            {
              tag: 'meta',
              attrs: {
                property: 'og:image:alt',
                content: `Accommodation preview for ${SITE_NAME}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:image',
                content: `${siteUrl}/images/preview.webp`,
              },
              injectTo: 'head',
            },
          )
        }

        return { tags }
      },
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: getRobotsText(),
      })
      if (homepageUrl) {
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: getSitemapText(),
        })
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawSiteUrl = (env.VITE_SITE_URL || '').trim()
  const address = (env.VITE_PROPERTY_ADDRESS || '').trim()
  const phone = (env.VITE_CONTACT_PHONE || '').trim()
  const latitude = (env.VITE_PROPERTY_LATITUDE || '').trim()
  const longitude = (env.VITE_PROPERTY_LONGITUDE || '').trim()
  let siteUrl = null
  let coordinates = null

  if (Boolean(latitude) !== Boolean(longitude)) {
    throw new Error(
      'Set both VITE_PROPERTY_LATITUDE and VITE_PROPERTY_LONGITUDE, or leave both blank.',
    )
  }
  if (latitude && longitude) {
    const latitudeValue = Number(latitude)
    const longitudeValue = Number(longitude)
    if (
      !Number.isFinite(latitudeValue) ||
      !Number.isFinite(longitudeValue) ||
      latitudeValue < -90 ||
      latitudeValue > 90 ||
      longitudeValue < -180 ||
      longitudeValue > 180
    ) {
      throw new Error('Configured property coordinates are invalid.')
    }
    coordinates = { latitude: latitudeValue, longitude: longitudeValue }
  }
  if (phone && !/^\+?[\d\s()-]{10,20}$/.test(phone)) {
    throw new Error('VITE_CONTACT_PHONE must be a confirmed phone number.')
  }

  if (rawSiteUrl) {
    let parsedUrl
    try {
      parsedUrl = new URL(rawSiteUrl)
    } catch {
      throw new Error('VITE_SITE_URL must be an absolute HTTPS website URL.')
    }
    if (
      parsedUrl.protocol !== 'https:' ||
      parsedUrl.search ||
      parsedUrl.hash
    ) {
      throw new Error(
        'VITE_SITE_URL must use HTTPS and must not include a query or fragment.',
      )
    }
    siteUrl = parsedUrl.href.replace(/\/+$/, '')
  } else if (mode === 'production') {
    console.warn(
      '[seo] VITE_SITE_URL is unset; canonical metadata and sitemap.xml will not be generated.',
    )
  }

  const allowAiCrawlers = !['false', '0', 'no'].includes(
    (env.VITE_ALLOW_AI_CRAWLERS || 'true').toLowerCase(),
  )

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoPlugin(siteUrl, allowAiCrawlers, { address, phone, coordinates }),
    ],
  }
})
