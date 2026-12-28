import { Footer } from "./components/footer.tsx";
import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";
import { VersionControl } from "./components/VersionControl.tsx";
import { useEffect,
useState } from 'react';

const SIDEBAR_PLACEHOLDER = "Skeleton for the sidebar content";
const REPOSITORY_URL = "https://github.com/resumd/resumd";
const REPOSITORY_LINK_TEXT = "Copyright 2026 ResuMD";

export function App(): React.JSX.Element {
    const [markdown, setMarkdown] = useState<string>("");

    useEffect(() => {
        // calls /resume endpoint that will store the resume changes in a db table
        // validation for the markdown, it needs 
        if (validatedMarkdown) {
            console.log(validatedMarkdown);
        }
        // endpoint will validate using the zod schema if the changes does not break the schema and show a toast if it breaks.
        console.log(markdown);
    }, [markdown]);
        // creating a debounce event while typing

  return (
    <main>
      <Layout sidebarContent={<VersionControl/>}>
        <MarkdownEditor markdown={markdown} setMarkdown={setMarkdown} />
      </Layout>
      <Footer href={REPOSITORY_URL} text={REPOSITORY_LINK_TEXT} />
    </main>
  );
}
