import type { DefaultTheme } from 'vitepress'

export const navId: DefaultTheme.NavItem[] = [
  { text: 'Home', link: '/' },
  {
    text: 'Concepts',
    activeMatch: '^/concepts/',
    items: [
      { text: '1. Ringkasan Sistem Operasi', link: '/concepts/overview' },
      { text: '2. Prinsip-prinsip Sistem Operasi', link: '/concepts/principles' },
      { text: '3. Threads', link: '/concepts/threads' },
      { text: '4. Konkurensi', link: '/concepts/concurrency' },
      { text: '5. Penjadwalan & Penugasan', link: '/concepts/scheduling' },
      { text: '6. Manajemen Memori', link: '/concepts/memory-management' },
      { text: '7. Sistem Berkas', link: '/concepts/file-systems' },
      { text: 'Capaian Pembelajaran', link: '/concepts/learning-outcomes' }
    ]
  },
  {
    text: 'Practicum',
    activeMatch: '^/practicum/',
    items: [
      { text: 'Lab 1: Bash, Cron & AWK', link: '/practicum/01-bash-scripting' },
      { text: 'Lab 2: Proses & Daemon', link: '/practicum/02-process-daemon' },
      { text: 'Lab 3: Signal & Thread', link: '/practicum/03-signal-thread' },
      { text: 'Lab 4: IPC (Pipe, SHM, MsgQ)', link: '/practicum/04-ipc' },
      { text: 'Lab 5: FUSE & Kernel Dasar', link: '/practicum/05-fuse-os' }
    ]
  },
  {
    text: 'Enrichment',
    activeMatch: '^/enrichment/',
    items: [
      { text: 'Docker Dasar & Container', link: '/enrichment/docker-intro' },
      { text: 'Dockerfile, Compose & Volume', link: '/enrichment/docker-lab' }
    ]
  },
  { text: 'References', link: '/references' }
]

export const navEn: DefaultTheme.NavItem[] = [
  { text: 'Home', link: '/en/' },
  {
    text: 'Concepts',
    activeMatch: '^/en/concepts/',
    items: [
      { text: '1. Overview of Operating Systems', link: '/en/concepts/overview' },
      { text: '2. Operating System Principles', link: '/en/concepts/principles' },
      { text: '3. Threads', link: '/en/concepts/threads' },
      { text: '4. Concurrency', link: '/en/concepts/concurrency' },
      { text: '5. Scheduling and Dispatch', link: '/en/concepts/scheduling' },
      { text: '6. Memory Management', link: '/en/concepts/memory-management' },
      { text: '7. File Systems', link: '/en/concepts/file-systems' },
      { text: 'Learning Outcomes', link: '/en/concepts/learning-outcomes' }
    ]
  },
  {
    text: 'Practicum',
    activeMatch: '^/en/practicum/',
    items: [
      { text: 'Lab 1: Bash, Cron & AWK', link: '/en/practicum/01-bash-scripting' },
      { text: 'Lab 2: Processes & Daemons', link: '/en/practicum/02-process-daemon' },
      { text: 'Lab 3: Signals & Multithreading', link: '/en/practicum/03-signal-thread' },
      { text: 'Lab 4: IPC (Pipe, SHM, MsgQ)', link: '/en/practicum/04-ipc' },
      { text: 'Lab 5: FUSE & Minimal OS', link: '/en/practicum/05-fuse-os' }
    ]
  },
  {
    text: 'Enrichment',
    activeMatch: '^/en/enrichment/',
    items: [
      { text: 'Docker Basics & Containers', link: '/en/enrichment/docker-intro' },
      { text: 'Dockerfile, Compose & Volumes', link: '/en/enrichment/docker-lab' }
    ]
  },
  { text: 'References', link: '/en/references' }
]
