import { AppSidebar } from "./components/app-sidebar.tsx";
import { Footer } from "./components/footer.tsx";
import { Layout } from "./components/layout.tsx";
import { MarkdownEditor } from "./components/markdown-editor";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { toast } from "@resumd/ui/components/toast.js";
import { describeCaught } from "@resumd/core/utils/error.js";
import { Button } from "@resumd/ui/components/button.tsx";
import { SaveIcon } from "lucide-react";
import { fetchAPI, HttpMethod } from "./api/fetch-api.ts";
import { fetchTimeline, type ResumeVersion } from "./api/timeline.ts";
import { VersionTimeline } from "./components/version-timeline.tsx";

const APP_TITLE = "resumd";
const REPOSITORY_URL = "https://github.com/IskIvanov/ResuMD";
const REPOSITORY_LINK_TEXT = "ResuMD";
const VALIDATION_DELAY_MILLISECONDS = 500;
const VALIDATE_ENDPOINT = "/validate";
const ValidationSchema = z.object({ isValid: z.boolean() });
const SAVE_ENDPOINT = "/save";
const SAVED_TITLE = "Saved";
const SAVE_ERROR_TITLE = "Save Error";
const SAVE_FAILED = "The resume was not saved. Try again.";
const TIMELINE_ERROR_TITLE = "Timeline Error";
// `saved` names what the server stored, when it says.
const SaveSchema = z.object({
  success: z.boolean(),
  saved: z.string().optional(),
});

// When a user sends an event
export function App(): React.JSX.Element {
  const [markdown, setMarkdown] = useState<string>("");
  const lastCheckedMarkdown = useRef<string>(markdown);
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<number>();

  const refreshTimeline = useCallback(async (): Promise<void> => {
    try {
      setVersions(await fetchTimeline());
    } catch (caught) {
      toast.add({
        title: TIMELINE_ERROR_TITLE,
        description: describeCaught(caught),
        type: "error",
        timeout: 5000,
      });
    }
  }, []);

  useEffect(() => {
    refreshTimeline();
  }, [refreshTimeline]);

  useEffect(() => {
    if (markdown === lastCheckedMarkdown.current) return;
    lastCheckedMarkdown.current = markdown;
    // Handler that check that each edit on the resume is valid. if it is not throws an error
    const validate = async (): Promise<void> => {
      try {
        await fetchAPI(VALIDATE_ENDPOINT, {
          method: HttpMethod.POST,
          body: { markdown },
          responseSchema: ValidationSchema,
        });
        toast.add({
          title: "Success",
          type: "success",
          timeout: 3000,
        });
      } catch (caught) {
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
    return () => clearTimeout(validationTimer);
  }, [markdown]);

  // save button will save your current changes and it will show the last saved event on a timeline, only is
  const onResumeSave = async (): Promise<void> => {
    try {
      const { success, saved } = await fetchAPI(SAVE_ENDPOINT, {
        method: HttpMethod.POST,
        body: { markdown },
        responseSchema: SaveSchema,
      });
      if (!success) throw new Error(SAVE_FAILED);
      toast.add({
        title: SAVED_TITLE,
        description: saved,
        type: "success",
        timeout: 3000,
      });
      // Reports its own failure: the save has already succeeded.
      await refreshTimeline();
    } catch (caught) {
      toast.add({
        title: SAVE_ERROR_TITLE,
        description: describeCaught(caught),
        type: "error",
        timeout: 5000,
      });
    }
  };

  return (
    <Layout
      title={APP_TITLE}
      sidebar={
        <AppSidebar
          title={APP_TITLE}
          footer={
            <Button className="w-full" onClick={onResumeSave}>
              <SaveIcon className="w-4 h-4" /> Save
            </Button>
          }
        >
          {/* Only marks the Version for now: opening it needs its own query. */}
          <VersionTimeline
            versions={versions}
            selectedVersionId={selectedVersionId}
            onSelect={setSelectedVersionId}
          />
        </AppSidebar>
      }
      footer={<Footer href={REPOSITORY_URL} text={REPOSITORY_LINK_TEXT} />}
    >
      <MarkdownEditor markdown={markdown} setMarkdown={setMarkdown} />
    </Layout>
  );
}
