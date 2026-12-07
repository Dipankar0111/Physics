import JSZip from 'jszip';
import type { LectureChapter, LectureTopic, SimulationType } from '../types';
import { extractTextFromPdfBuffer } from './pdfParser';

function inferSimulationType(title: string, content: string): SimulationType {
  const haystack = `${title} ${content}`.toLowerCase();
  if (haystack.includes('projectile') || haystack.includes('trajectory')) return 'projectile';
  if (haystack.includes('pendulum')) return 'pendulum';
  if (haystack.includes('wave') || haystack.includes('interference') || haystack.includes('superposition'))
    return 'wave';
  if (haystack.includes('harmonic') || haystack.includes('oscillat') || haystack.includes('spring') || haystack.includes('damped'))
    return 'shm';
  if (haystack.includes('electric') || haystack.includes('coulomb') || haystack.includes('gauss') || haystack.includes('charge'))
    return 'electric-field';
  return 'none';
}

function cleanName(raw: string): string {
  return raw
    .replace(/\.[^/.]+$/, '')
    .replace(/^\d+[-_.\s]*/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

export async function parseLectureZip(file: File): Promise<LectureChapter[]> {
  if (!file.name.toLowerCase().endsWith('.zip')) {
    throw new Error('Please upload a valid .zip archive.');
  }

  const zip = await JSZip.loadAsync(file);
  const chapterMap = new Map<string, LectureTopic[]>();

  const entries = Object.values(zip.files).filter(
    (entry) =>
      !entry.dir &&
      !entry.name.startsWith('__MACOSX') &&
      !entry.name.split('/').pop()?.startsWith('.')
  );

  if (entries.length === 0) {
    throw new Error('The uploaded ZIP archive is empty.');
  }

  for (const entry of entries) {
    const ext = entry.name.split('.').pop()?.toLowerCase() || '';
    if (!['md', 'txt', 'json', 'pdf'].includes(ext)) continue;

    const parts = entry.name.split('/').filter(Boolean);
    const chapterName = parts.length >= 2 ? cleanName(parts[parts.length - 2]) : 'Imported Lectures';
    const rawFileName = parts[parts.length - 1] || 'Untitled Topic';
    const topicTitle = cleanName(rawFileName) || 'Untitled Topic';
    const chapterId = `zip-ch-${chapterName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    let textContent = '';
    try {
      if (ext === 'pdf') {
        const buf = await entry.async('arraybuffer');
        textContent = await extractTextFromPdfBuffer(buf);
      } else {
        textContent = await entry.async('string');
      }
    } catch {
      continue;
    }

    let topic: LectureTopic;
    if (ext === 'json') {
      try {
        const parsed = JSON.parse(textContent);
        topic = {
          id: `zip-topic-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          chapterId,
          title: parsed.title || topicTitle,
          summary: parsed.summary || 'Imported lecture module.',
          readTimeMinutes: Number(parsed.readTimeMinutes) || 8,
          simulation: parsed.simulation || inferSimulationType(topicTitle, textContent),
          keyEquations: Array.isArray(parsed.keyEquations) ? parsed.keyEquations : [],
          contentMarkdown: parsed.contentMarkdown || parsed.content || textContent,
          workedExamples: Array.isArray(parsed.workedExamples) ? parsed.workedExamples : [],
          source: 'zip',
        };
      } catch {
        topic = {
          id: `zip-topic-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          chapterId,
          title: topicTitle,
          summary: 'Imported JSON lecture notes.',
          readTimeMinutes: Math.max(4, Math.ceil(textContent.split(/\s+/).length / 180)),
          simulation: inferSimulationType(topicTitle, textContent),
          keyEquations: [],
          contentMarkdown: textContent,
          workedExamples: [],
          source: 'zip',
        };
      }
    } else {
      const firstLine = textContent
        .split('\n')
        .map((l) => l.replace(/^#+\s*/, '').trim())
        .find(Boolean);

      topic = {
        id: `zip-topic-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        chapterId,
        title: topicTitle,
        summary: firstLine ? firstLine.slice(0, 140) : 'Imported lecture notes.',
        readTimeMinutes: Math.max(3, Math.ceil(textContent.split(/\s+/).length / 180)),
        simulation: inferSimulationType(topicTitle, textContent),
        keyEquations: [],
        contentMarkdown: textContent,
        workedExamples: [],
        source: 'zip',
      };
    }

    const list = chapterMap.get(chapterName) || [];
    list.push(topic);
    chapterMap.set(chapterName, list);
  }

  if (chapterMap.size === 0) {
    throw new Error('No supported lecture files (.md, .txt, .pdf, .json) were found in the ZIP.');
  }

  const chapters: LectureChapter[] = [];
  for (const [title, topics] of chapterMap.entries()) {
    const id = topics[0]?.chapterId || `zip-ch-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    chapters.push({
      id,
      title,
      description: `${topics.length} imported topic${topics.length > 1 ? 's' : ''} from ZIP`,
      topics,
    });
  }

  return chapters;
}
