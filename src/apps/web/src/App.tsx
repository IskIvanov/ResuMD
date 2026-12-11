import { EXAMPLE_RESUME_MD } from "@resumd/core/resume-md/example.ts";
import { parseResumeMd } from "@resumd/core/resume-md/parser.ts";
import { MarkdownEditor } from "./components/markdown-editor";

const REPOSITORY_URL = "https://github.com/IskIvanov/ResuMD";
const REPOSITORY_LINK_TEXT = "View on GitHub";

const resumeMd = parseResumeMd(EXAMPLE_RESUME_MD);

const Layout = () => {
  return (
    <div className="flex flex-col h-screen">
      <div>
        <Sidebar />
      </div>
      <div className="flex-1">
        <MarkdownEditor />
      </div>
    </div>
  );
};
export function App(): React.JSX.Element {
  return (
    <main>
      {/* md editor that takes the left side of the screen */}
      <Layout />
      <MarkdownEditor />
      {/* Layout */}

      {/* Layout component that splits the screen in two parts collapsible sidebar and editor */}
      {/* <Footer href={REPOSITORY_URL} text={REPOSITORY_LINK_TEXT} /> */}
    </main>
  );
}
