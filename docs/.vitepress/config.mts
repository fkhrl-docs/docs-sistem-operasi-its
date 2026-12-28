import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { navEn, navId } from './nav'
import { sidebarEn, sidebarId } from './sidebar'

export default withMermaid(
  defineConfig({
    title: 'Operating Systems Docs',
    description: 'Bilingual Operating Systems Learning Documentation (ID & EN)',
    base: '/docs-sistem-operasi-its/',
    cleanUrls: true,
    lastUpdated: true,

    head: [
      ['meta', { name: 'theme-color', content: '#cba6f7' }],
      ['meta', { name: 'og:type', content: 'website' }],
      ['meta', { name: 'og:title', content: 'Operating Systems Docs — ITS' }],
      [
        'meta',
        {
          name: 'og:description',
          content:
            'Comprehensive bilingual documentation for Operating Systems concepts, Linux practicum labs, and Docker enrichment.'
        }
      ]
    ],

    markdown: {
      lineNumbers: true
    },

    themeConfig: {
      logo: {
        light: '/images/logo-light.svg',
        dark: '/images/logo-dark.svg',
        alt: 'OS Docs Logo'
      },
      search: {
        provider: 'local'
      },
      socialLinks: [
        {
          icon: 'github',
          link: 'https://github.com/fkhrl-docs/docs-sistem-operasi-its'
        }
      ],
      footer: {
        message: 'Built with VitePress & Catppuccin Theme',
        copyright: 'Copyright © 2026 Operating Systems Learning Documentation'
      }
    },

    locales: {
      root: {
        label: 'Bahasa Indonesia',
        lang: 'id-ID',
        title: 'Sistem Operasi',
        description:
          'Dokumentasi Pembelajaran Sistem Operasi: Konsep, Praktikum Linux, dan Pengayaan Docker',
        themeConfig: {
          nav: navId,
          sidebar: sidebarId,
          editLink: {
            pattern:
              'https://github.com/fkhrl-docs/docs-sistem-operasi-its/edit/main/docs/:path',
            text: 'Edit this page on GitHub'
          },
          outline: {
            level: [2, 3],
            label: 'On this page'
          },
          docFooter: {
            prev: 'Previous page',
            next: 'Next page'
          }
        }
      },
      en: {
        label: 'English',
        lang: 'en-US',
        link: '/en/',
        title: 'Operating Systems',
        description:
          'Operating Systems Learning Documentation: Core Concepts, Linux Practicum Labs, and Docker Enrichment',
        themeConfig: {
          nav: navEn,
          sidebar: sidebarEn,
          editLink: {
            pattern:
              'https://github.com/fkhrl-docs/docs-sistem-operasi-its/edit/main/docs/:path',
            text: 'Edit this page on GitHub'
          },
          outline: {
            level: [2, 3],
            label: 'On this page'
          },
          docFooter: {
            prev: 'Previous page',
            next: 'Next page'
          }
        }
      }
    },

    mermaid: {
      theme: 'base',
      themeVariables: {
        primaryColor: '#313244',
        primaryTextColor: '#cdd6f4',
        primaryBorderColor: '#cba6f7',
        lineColor: '#89b4fa',
        secondaryColor: '#45475a',
        tertiaryColor: '#1e1e2e'
      }
    },
    mermaidPlugin: {
      class: 'mermaid my-mermaid-diagram'
    }
  })
)
