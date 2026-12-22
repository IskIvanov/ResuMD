/**
 * platform.ts
 *
 * The JSON Resume platform's label. Tool files import it from here, never
 * from `index.ts`, which imports them: the cycle would read it before it
 * is set.
 */

export const PLATFORM = "JSON Resume";
