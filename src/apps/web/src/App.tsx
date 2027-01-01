import { AppSidebar } from "./components/app-sidebar.tsx";
import { Footer } from "./components/footer.tsx";
import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";
import { useEffect, useRef, useState } from "react";
import { validateResume } from "./api/validate-resume.ts";
import { toast } from "@resumd/ui/components/toast.js";
import { describeCaught } from "@resumd/core/utils/error.js";
import { Button } from "@resumd/ui/components/button.tsx";
import { SaveIcon } from "lucide-react";

const APP_TITLE = "resumd";
const REPOSITORY_URL = "https://github.com/IskIvanov/ResuMD";
const REPOSITORY_LINK_TEXT = "ResuMD";
const VALIDATION_DELAY_MILLISECONDS = 500;

// When a user sends an event
export function App(): React.JSX.Element {
  const [markdown, setMarkdown] = useState<string>("");
  const lastCheckedMarkdown = useRef<string>(markdown);

  // TODO: extract the validation to a hook.
  useEffect(() => {
    if (markdown === lastCheckedMarkdown.current) return;
    lastCheckedMarkdown.current = markdown;
    const abortController = new AbortController();
    // Handler that check that each edit on the resume is valid. if it is not throws an error
    const validate = async (): Promise<void> => {
      try {
        await validateResume(markdown, abortController.signal);
        toast.add({
          title: "Success",
          type: "success",
          timeout: 3000,
        });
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

    // debounce validation request during typing
    const validationTimer = setTimeout(validate, VALIDATION_DELAY_MILLISECONDS);
    return () => {
      clearTimeout(validationTimer);
      abortController.abort();
    };
  }, [markdown]);

  // save button will save your current changes and it will show the last saved event on a timeline, only is
  const onResumeSave = () => {
    // fetchAPI()
    console.log("Saving...");
  };

  return (
    <Layout
      title={APP_TITLE}
      sidebar={
        <AppSidebar title={APP_TITLE}>
          <div className="flex justify-center absolute bottom-0 left-0 right-0 p-4 w-full ">
            <Button className="w-full" onClick={onResumeSave}>
              <SaveIcon className="w-4 h-4" /> Save
            </Button>
          </div>
        </AppSidebar>
      }
      footer={<Footer href={REPOSITORY_URL} text={REPOSITORY_LINK_TEXT} />}
    >
      <MarkdownEditor markdown={markdown} setMarkdown={setMarkdown} />
    </Layout>
  );
}
