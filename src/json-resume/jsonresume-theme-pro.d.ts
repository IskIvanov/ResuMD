/**
 * jsonresume-theme-pro.d.ts
 *
 * Types for jsonresume-theme-pro, which ships plain JavaScript.
 */

declare module "jsonresume-theme-pro" {
  /**
   * Renders a JSON Resume as one self-contained HTML document.
   *
   * @param resume - A resume.json, parsed.
   * @returns The HTML document.
   */
  export function render(resume: unknown): string;
}
