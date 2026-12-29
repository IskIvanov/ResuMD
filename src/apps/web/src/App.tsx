import { AppSidebar } from "./components/app-sidebar.tsx";
import { Footer } from "./components/footer.tsx";
import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";
import { VersionControl } from "./components/VersionControl.tsx";
import { useEffect,
useState } from 'react';
import { fetchAPI, HttpMethod } from "./api/fetch-api.ts";
import { z } from "zod";

const APP_TITLE = "resumd";
const REPOSITORY_URL = "https://github.com/resumd/resumd";
const REPOSITORY_LINK_TEXT = "Copyright 2026 ResuMD";

const ValidationSchema = z.object({ isValid: z.boolean() });

export function App(): React.JSX.Element {
    const [markdown, setMarkdown] = useState<string>("");

    useEffect(() => {
        // calls /resume endpoint that will store the resume changes in a db table
        // validation for the markdown, it needs 
        const abortController = new AbortController();

        const validate = async (): Promise<void> => {
            try {
                const validation = await fetchAPI("/validate", {
                    method: HttpMethod.POST,
                    body: { markdown },
                    responseSchema: ValidationSchema,
                    signal: abortController.signal,
                });
                console.log(validation);
            } catch (caught) {
                if (abortController.signal.aborted) return;
                console.error(caught);
            }
        };
        void validate();

        // endpoint will validate using the zod schema if the changes does not break the schema and show a toast if it breaks.
        // console.log(markdown);
        return () => abortController.abort();
    }, [markdown]);
        // creating a debounce event while typing

  return (
    <Layout
      title={APP_TITLE}
      sidebar={
        <AppSidebar title={APP_TITLE}>
          <VersionControl />
        </AppSidebar>
      }
      footer={<Footer href={REPOSITORY_URL} text={REPOSITORY_LINK_TEXT} />}
    >
      <MarkdownEditor markdown={markdown} setMarkdown={setMarkdown} />
    </Layout>
  );
}
