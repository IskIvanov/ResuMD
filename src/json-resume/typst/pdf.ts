/**
 * pdf.ts
 *
 * Renders a resume.json as a PDF with Typst, in the pro theme's print design
 * (pro.typ), without a browser. The template and its fonts are files next
 * to this module; the build copies them next to dist/cli.js, where the
 * bundle inlines this module.
 */

import { fileURLToPath } from "node:url";
import { NodeCompiler } from "@myriaddreamin/typst-ts-node-compiler";

/** The Typst template and its fonts, relative to this module (or to dist/cli.js). */
const TYPST_DIRECTORY = fileURLToPath(new URL("./", import.meta.url));
const FONTS_DIRECTORY = fileURLToPath(new URL("./fonts/", import.meta.url));
const PRO_TEMPLATE = fileURLToPath(new URL("./pro.typ", import.meta.url));

const RENDER_FAILED = "Typst couldn't render the CV";

/** What a Typst diagnostic says, as the compiler reports it. */
interface TypstDiagnostic {
  message: string;
}

const renderFailed = (diagnostics: TypstDiagnostic[]): string =>
  `${RENDER_FAILED}: ${diagnostics.map(({ message }) => message).join("; ")}`;

/**
 * Renders a resume.json as a PDF in the pro theme.
 *
 * @param jsonResume - The resume.json text.
 * @returns The PDF's bytes.
 * @throws If Typst can't compile the template with this resume.json.
 */
export function renderProPdf(jsonResume: string): Uint8Array {
  const compiler = NodeCompiler.create({
    workspace: TYPST_DIRECTORY,
    fontArgs: [{ fontPaths: [FONTS_DIRECTORY] }],
  });
  const compiled = compiler.compile({
    mainFilePath: PRO_TEMPLATE,
    inputs: { resume: jsonResume },
  });
  const error = compiled.takeError();
  if (error) {
    throw new Error(renderFailed(compiler.fetchDiagnostics(error)));
  }
  if (!compiled.result) throw new Error(renderFailed([]));
  return new Uint8Array(compiler.pdf(compiled.result));
}
