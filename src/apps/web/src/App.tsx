import { AppSidebar } from "./components/app-sidebar.tsx";
import { Footer } from "./components/footer.tsx";
import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";
import { VersionControl } from "./components/VersionControl.tsx";
import { useEffect, useRef, useState } from "react";
import { fetchAPI, HttpMethod } from "./api/fetch-api.ts";
import { z } from "zod";
import { toast } from "@resumd/ui/components/toast.js";
import { describeCaught } from "@resumd/core/utils/error.js";

const APP_TITLE = "resumd";
const REPOSITORY_URL = "https://github.com/resumd/resumd";
const REPOSITORY_LINK_TEXT = "Copyright 2026 ResuMD";

const ValidationSchema = z.object({ isValid: z.boolean() });

export function App(): React.JSX.Element {
  const [markdown, setMarkdown] = useState<string>("");
  const lastCheckedMarkdown = useRef<string>(markdown);

  useEffect(() => {
    // Nothing has changed yet on the first render. Comparing the text, unlike
    // an "is first render" flag, also holds when StrictMode runs this twice.
    if (markdown === lastCheckedMarkdown.current) return;
    lastCheckedMarkdown.current = markdown;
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
        toast.add({
          title: "Validation Error",
          description: describeCaught(caught),
          type: "error",
          timeout: 5000,
          transitionStatus: "starting",
        });
      }
    };
    void validate();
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
