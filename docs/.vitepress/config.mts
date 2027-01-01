import { defineConfig } from 'vitepress'

const repository = 'https://github.com/vxwave/euryale-docs'

export default defineConfig({
  title: 'Euryale',
  description: 'Documentation of Euryale, the shop engine by VXwave',
  lang: 'en-GB',
  // For a site in a folder, such as https://example.com/docs/: DOCS_BASE=/docs/
  base: process.env.DOCS_BASE ?? '/',
  head: [['link', { rel: 'icon', href: `${process.env.DOCS_BASE ?? '/'}mark.svg` }]],
  metaChunk: true,
  ignoreDeadLinks: 'localhostLinks', // any other dead link fails the build

  themeConfig: {
    logo: { light: '/mark.svg', dark: '/mark-dark.svg', alt: '' },
    search: { provider: 'local' },
    outline: [2, 3],
    socialLinks: [{ icon: 'github', link: 'https://github.com/vxwave/Euryale' }],
    editLink: { pattern: `${repository}/edit/main/docs/:path`, text: 'Edit this page' },

    nav: [
      { text: 'Guide', link: '/getting-started' },
      { text: 'API', link: '/api' },
      { text: 'Settings', link: '/settings' },
    ],

    sidebar: [
      {
        text: 'Start here',
        items: [
          { text: 'What is Euryale?', link: '/' },
          { text: 'Getting started', link: '/getting-started' },
          { text: 'Architecture', link: '/architecture' },
        ],
      },
      {
        text: 'Set up a shop',
        items: [
          { text: 'Regions, tax and delivery', link: '/regions' },
          { text: 'Payments', link: '/payments' },
          { text: 'Email', link: '/email' },
          { text: 'Staff and logins', link: '/staff' },
          { text: 'Files and pictures', link: '/files' },
          { text: 'Translations', link: '/translations' },
          { text: 'Import and export', link: '/import-export' },
          { text: 'Printful', link: '/printful' },
          { text: 'Deployment', link: '/deployment' },
        ],
      },
      {
        text: 'Build on it',
        items: [
          { text: 'API', link: '/api' },
          { text: 'Plugins', link: '/plugins' },
          { text: 'Events and webhooks', link: '/events' },
          { text: 'Search', link: '/search' },
          { text: 'How checkout works', link: '/checkout' },
          { text: 'Changing an order', link: '/order-changes' },
        ],
      },
      {
        text: 'Look it up',
        items: [
          { text: 'Settings', link: '/settings' },
          { text: 'Commands', link: '/commands' },
          { text: 'Modules', link: '/modules' },
          { text: 'Table views', link: '/table-views' },
          { text: 'Differences from Medusa', link: '/medusa' },
        ],
      },
    ],
  },
})
