// First-run content: the five folders Tabify ships with.
// Runs once per profile; never touches a profile that already has links.

import { storage } from '../storage.ts'

import type { LinkElem } from '../../types/shared.ts'
import type { Sync } from '../../types/sync.ts'

const GROUPS = ['جوجل', 'AI', 'سوشيال ميديا', 'الدراسة', 'الأدوات اليومية']

const CONTENT: Record<string, [string, string][]> = {
    'جوجل': [
        ['جوجل', 'https://www.google.com'],
        ['جيميل', 'https://mail.google.com'],
        ['درايف', 'https://drive.google.com'],
        ['ميت', 'https://meet.google.com'],
        ['الخرائط', 'https://maps.google.com'],
    ],
    'AI': [
        ['ChatGPT', 'https://chatgpt.com'],
        ['Claude', 'https://claude.ai'],
        ['Gemini', 'https://gemini.google.com'],
        ['Perplexity', 'https://www.perplexity.ai'],
        ['Copilot', 'https://copilot.microsoft.com'],
    ],
    'سوشيال ميديا': [
        ['فيسبوك', 'https://www.facebook.com'],
        ['انستجرام', 'https://www.instagram.com'],
        ['X', 'https://x.com'],
        ['تيك توك', 'https://www.tiktok.com'],
        ['واتساب', 'https://web.whatsapp.com'],
    ],
    'الدراسة': [
        ['ويكيبيديا', 'https://ar.wikipedia.org'],
        ['كورسيرا', 'https://www.coursera.org'],
        ['خان أكاديمي', 'https://ar.khanacademy.org'],
        ['ترجمة جوجل', 'https://translate.google.com'],
        ['جوجل سكولار', 'https://scholar.google.com'],
    ],
    'الأدوات اليومية': [
        ['التقويم', 'https://calendar.google.com'],
        ['كيب', 'https://keep.google.com'],
        ['نوشن', 'https://www.notion.so'],
        ['كانفا', 'https://www.canva.com'],
        ['سبوتيفاي', 'https://open.spotify.com'],
    ],
}

function hasLinks(sync: Sync): boolean {
    return Object.values(sync).some((value) => ((value as LinkElem)?._id ?? '').startsWith('links'))
}

export async function tabifySeed(sync: Sync): Promise<Sync | undefined> {
    if (hasLinks(sync)) {
        return
    }

    const next: Record<string, unknown> = { ...sync }
    let count = 0

    for (const group of GROUPS) {
        for (const [title, url] of CONTENT[group]) {
            const id = `links${Math.random().toString(36).slice(2, 8)}`
            next[id] = { _id: id, parent: group, order: count++, title, url, icon: { type: 'auto' } } satisfies LinkElem
        }
    }

    next.linkgroups = {
        on: true,
        selected: GROUPS[0],
        groups: GROUPS,
        pinned: [],
        synced: [],
    }

    await storage.sync.set(next)

    return next as unknown as Sync
}
