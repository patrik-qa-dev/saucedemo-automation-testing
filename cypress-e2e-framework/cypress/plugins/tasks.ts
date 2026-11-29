import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readPdfLines } from './pdf-reader';

const IMAGE_DIFF_DIR = 'cypress-image-diff-screenshots';
const REPORT_IMAGES_DIR = join('cypress', 'reports', 'html', 'visual');

export interface PdfReceipt {
  fileName: string;
  lines: string[];
}

/** Node side tasks, called from the tests with cy.task('<name>', args). */
export function registerTasks(on: Cypress.PluginEvents, config: Cypress.PluginConfigOptions): void {
  on('task', {
    /** Deletes everything from the downloads folder (before a PDF test). */
    clearDownloads(): null {
      rmSync(config.downloadsFolder, { recursive: true, force: true });
      mkdirSync(config.downloadsFolder, { recursive: true });
      return null;
    },

    /** The newest .pdf in the downloads folder and its text lines, or null if there is none yet. */
    readLatestPdf(): PdfReceipt | null {
      if (!existsSync(config.downloadsFolder)) return null;
      const pdfs = readdirSync(config.downloadsFolder)
        .filter((file) => file.endsWith('.pdf'))
        .map((file) => ({ file, time: statSync(join(config.downloadsFolder, file)).mtimeMs }))
        .sort((a, b) => b.time - a.time);
      const latest = pdfs[0];
      if (!latest) return null;
      return { fileName: latest.file, lines: readPdfLines(join(config.downloadsFolder, latest.file)) };
    },

    /** Deletes a baseline image, so the next compareSnapshot writes a new one. */
    deleteBaseline(name: string): null {
      rmSync(join(IMAGE_DIFF_DIR, 'baseline', `${name}.png`), { force: true });
      return null;
    },

    /**
     * After a failed comparison: copies baseline / comparison / diff of a snapshot next to the
     * Mochawesome report and returns their paths relative to the report (or [] if there is no diff).
     */
    collectVisualDiff(name: string): { title: string; value: string }[] {
      const diff = join(IMAGE_DIFF_DIR, 'diff', `${name}.png`);
      if (!existsSync(diff)) return [];
      mkdirSync(REPORT_IMAGES_DIR, { recursive: true });
      const images = [
        { title: 'Expected (baseline)', folder: 'baseline' },
        { title: 'Actual (this run)', folder: 'comparison' },
        { title: 'Diff (differences in red)', folder: 'diff' },
      ];
      return images
        .filter((image) => existsSync(join(IMAGE_DIFF_DIR, image.folder, `${name}.png`)))
        .map((image) => {
          const target = `${name}-${image.folder}.png`;
          copyFileSync(join(IMAGE_DIFF_DIR, image.folder, `${name}.png`), join(REPORT_IMAGES_DIR, target));
          return { title: image.title, value: `visual/${target}` };
        });
    },
  });
}
