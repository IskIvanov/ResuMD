import { MD_COMMANDS } from "@/types/markdown-commands";
import MDEditor from "@uiw/react-md-editor";

interface MarkdownEditorProps {
  markdown: string;
  setMarkdown: (markdown: string) => void;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  markdown,
  setMarkdown,
}) => {
  return (
    <MDEditor
      value={markdown}
      onChange={setMarkdown as (value: string | undefined) => void}
      color="primary"
      fullscreen={false}
      height="100%"
      data-color-mode="light"
      commands={MD_COMMANDS}
    />
  );
};
