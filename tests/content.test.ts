import { describe, expect, test } from 'bun:test';
import { profile } from '@/data/profile';
import { selectedWork } from '@/data/selected-work';
import { earlierWork } from '@/data/projects/earlier-work';
import { tools } from '@/data/tools';
import { pastVersions } from '@/data/past-versions';
import { resume } from '@/data/resume';
import type { SiteLink } from '@/lib/types';

const homeContent = { profile, selectedWork, earlierWork, tools, pastVersions };

function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

const allLinks: SiteLink[] = [
  ...profile.contacts,
  ...selectedWork.flatMap((project) => project.links),
  ...earlierWork,
  ...tools,
  ...pastVersions,
  ...resume.links,
];

describe('home content', () => {
  test('lists the seven selected projects in order', () => {
    expect(selectedWork.map((project) => project.id)).toEqual([
      'settrium',
      'blocnet',
      'digit-tally',
      'food-junkee',
      '67-humanitarian-foundation',
      'vom-church',
      'asiko-foods',
    ]);
  });

  test('project ids are unique', () => {
    const ids = selectedWork.map((project) => project.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every link is https, mailto or an internal path', () => {
    for (const link of allLinks) {
      expect(link.href).toMatch(/^(https:\/\/|mailto:|\/)/);
    }
  });

  test('every selected project explains how it is built', () => {
    for (const project of selectedWork) {
      expect({
        id: project.id,
        highlights: project.highlights.length > 0,
      }).toEqual({ id: project.id, highlights: true });
    }
  });

  test('every selected project has at least one tag', () => {
    for (const project of selectedWork) {
      expect({ id: project.id, tags: project.tags.length > 0 }).toEqual({
        id: project.id,
        tags: true,
      });
    }
  });

  test('copy avoids em dashes and stock phrases', () => {
    const banned = [
      /—/,
      /passionate/i,
      /crafting/i,
      /seamless/i,
      /robust/i,
      /leverage/i,
      /↗|→/,
    ];
    for (const text of collectStrings(homeContent)) {
      for (const pattern of banned) {
        expect({ text, match: pattern.test(text) }).toEqual({
          text,
          match: false,
        });
      }
    }
  });
});

// Names that must stay out of public copy live in a git-ignored file, one per line,
// so the guard itself does not publish them. The test is a no-op where the file is absent.
const privateTermsFile = Bun.file(
  new URL('../.private-terms', import.meta.url),
);
const privateTerms = (await privateTermsFile.exists())
  ? (await privateTermsFile.text())
      .split('\n')
      .map((term) => term.trim().toLowerCase())
      .filter(Boolean)
  : [];

describe('private terms', () => {
  test('none of the private terms appear in public copy', () => {
    for (const text of collectStrings({ homeContent, resume })) {
      const found = privateTerms.filter((term) =>
        text.toLowerCase().includes(term),
      );
      expect({ text, found }).toEqual({ text, found: [] });
    }
  });
});

describe('resume content', () => {
  test('uses the plain headline and portfolio link', () => {
    expect(resume.headline).toBe('Software Engineer');
    expect(resume.links.map((link) => link.href)).toContain(
      'https://jazzdev.xyz',
    );
  });

  test('has no emojis and no "lunch" typo', () => {
    const text = collectStrings(resume).join(' ');
    expect(/\p{Extended_Pictographic}/u.test(text)).toBe(false);
    expect(text).not.toContain('lunch');
  });

  test('lists every role, newest first', () => {
    expect(resume.experience.map((job) => job.company)).toEqual([
      'Settrium',
      'Candour IT Services',
      'Blocnet',
      'Asiko Foods',
      'Food Junkee',
      '67 Humanitarian Foundation',
      'VastFluid Finance',
      'DEFT Trader',
      'StableDoc',
    ]);
  });

  test('resume copy avoids stock phrases', () => {
    const banned = [
      /—/,
      /passionate/i,
      /crafting/i,
      /seamless/i,
      /robust/i,
      /leverage/i,
      /results-driven/i,
      /pixel-perfect/i,
      /successfully/i,
      /comprehensive/i,
    ];
    for (const text of collectStrings(resume)) {
      for (const pattern of banned) {
        expect({ text, match: pattern.test(text) }).toEqual({
          text,
          match: false,
        });
      }
    }
  });
});
