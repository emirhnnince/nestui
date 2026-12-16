/** Curated starter icon packs for 1-click .ZIP or TSX barrel download. */

export interface StarterPack {
  id: string;
  nameEn: string;
  nameTr: string;
  descEn: string;
  descTr: string;
  glyphIds: string[];
}

export const STARTER_PACKS: StarterPack[] = [
  {
    id: 'ai-agent-kit',
    nameEn: 'AI Agent Kit',
    nameTr: 'AI Ajan Paketi',
    descEn: 'Prompts, agents, vectors, tokens, and AI magic glyphs.',
    descTr: 'Prompt, ajan, vektör, token ve yapay zeka ikonları.',
    glyphIds: [
      'ai-spark',
      'ai-agent',
      'ai-prompt',
      'ai-pipeline',
      'ai-token',
      'ai-brain',
      'ai-wand',
      'ai-vector',
      'anim-typing',
      'emoji-ai-magic',
    ],
  },
  {
    id: 'saas-dashboard',
    nameEn: 'SaaS Dashboard Pack',
    nameTr: 'SaaS Panel Paketi',
    descEn: 'Auth, databases, metrics, themes, and status indicators.',
    descTr: 'Yetkilendirme, veritabanı, metrik, tema ve durum ikonları.',
    glyphIds: [
      'dev-layout',
      'dev-metrics',
      'status-live',
      'status-shield',
      'status-lock',
      'status-key',
      'status-db',
      'status-server',
      'ui-moon',
      'ui-sun',
      'ui-bell',
      'status-check',
    ],
  },
  {
    id: 'cli-git-pack',
    nameEn: 'CLI & Git Workflow',
    nameTr: 'CLI & Git Paketi',
    descEn: 'Terminal, commits, branches, PRs, and ship emojis.',
    descTr: 'Terminal, commit, branch, PR ve deploy emojileri.',
    glyphIds: [
      'terminal',
      'git-commit',
      'git-branch',
      'git-merge',
      'git-pr',
      'git-tag',
      'git-diff',
      'git-fork',
      'emoji-ship',
      'emoji-lgtm',
      'emoji-feat',
      'emoji-testpass',
    ],
  },
];
