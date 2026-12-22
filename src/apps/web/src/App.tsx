import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";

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
