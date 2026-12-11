import { EXAMPLE_RESUME_MD } from "@resumd/core/resume-md/example.ts";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";

const REPOSITORY_URL = "https://github.com/IskIvanov/ResuMD";
const REPOSITORY_LINK_TEXT = "View on GitHub";
const SIDEBAR_PLACEHOLDER = "Skeleton for the sidebar content";

export function App(): React.JSX.Element {
  return (
    <main>
      <Layout sidebarContent={SIDEBAR_PLACEHOLDER}>
        <MarkdownEditor />
      </Layout>
      {/* <Footer href={REPOSITORY_URL} text={REPOSITORY_LINK_TEXT} /> */}
    </main>
  );
}
