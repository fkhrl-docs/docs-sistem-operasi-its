import type { DefaultTheme } from 'vitepress'

export const sidebarId: DefaultTheme.Sidebar = [
  {
    text: 'Concept Material (Teori)',
    collapsed: false,
    items: [
      { text: '1. Ringkasan Sistem Operasi', link: '/concepts/overview' },
      { text: '2. Prinsip-prinsip Sistem Operasi', link: '/concepts/principles' },
      { text: '3. Threads dalam Sistem Operasi', link: '/concepts/threads' },
      { text: '4. Konkurensi (Concurrency)', link: '/concepts/concurrency' },
      { text: '5. Penjadwalan & Penugasan', link: '/concepts/scheduling' },
      { text: '6. Manajemen Memori', link: '/concepts/memory-management' },
      { text: '7. Sistem Berkas (File Systems)', link: '/concepts/file-systems' },
      { text: 'Capaian Pembelajaran', link: '/concepts/learning-outcomes' }
    ]
  },
  {
    text: 'Practicum Labs (Modul Utama)',
    collapsed: false,
    items: [
      { text: 'Lab 1: Bash Scripting, Cron & AWK', link: '/practicum/01-bash-scripting' },
      { text: 'Lab 2: Proses, fork/exec & Daemon', link: '/practicum/02-process-daemon' },
      { text: 'Lab 3: Signal & Multithreading', link: '/practicum/03-signal-thread' },
      { text: 'Lab 4: IPC (Pipe, SHM, MsgQ)', link: '/practicum/04-ipc' },
      { text: 'Lab 5: FUSE & Sistem Operasi Dasar', link: '/practicum/05-fuse-os' }
    ]
  },
  {
    text: 'Enrichment (Pengayaan Docker)',
    collapsed: false,
    items: [
      { text: 'Pengenalan Docker & Container', link: '/enrichment/docker-intro' },
      { text: 'Dockerfile, Compose & Data Mount', link: '/enrichment/docker-lab' }
    ]
  },
  {
    text: 'References',
    items: [{ text: 'Daftar Referensi', link: '/references' }]
  }
]

export const sidebarEn: DefaultTheme.Sidebar = [
  {
    text: 'Concept Material (Theory)',
    collapsed: false,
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
    text: 'Practicum Labs (Main Modules)',
    collapsed: false,
    items: [
      { text: 'Lab 1: Bash Scripting, Cron & AWK', link: '/en/practicum/01-bash-scripting' },
      { text: 'Lab 2: Processes, fork/exec & Daemons', link: '/en/practicum/02-process-daemon' },
      { text: 'Lab 3: Signal Handling & Multithreading', link: '/en/practicum/03-signal-thread' },
      { text: 'Lab 4: IPC (Pipes, SHM, MsgQ)', link: '/en/practicum/04-ipc' },
      { text: 'Lab 5: FUSE & Minimal OS Boot', link: '/en/practicum/05-fuse-os' }
    ]
  },
  {
    text: 'Enrichment (Docker Track)',
    collapsed: false,
    items: [
      { text: 'Docker Basics & Containers', link: '/en/enrichment/docker-intro' },
      { text: 'Dockerfile, Compose & Data Mounts', link: '/en/enrichment/docker-lab' }
    ]
  },
  {
    text: 'References',
    items: [{ text: 'References & Further Reading', link: '/en/references' }]
  }
]
