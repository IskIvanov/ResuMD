import MDEditor from "@uiw/react-md-editor";
import { useState } from "react";
import { MD_COMMANDS } from "../types/markdown-commands.ts";

export const MarkdownEditor: React.FC<{ initialMarkdown?: string }> = ({
  initialMarkdown = "",
}) => {
  const [markdown, setMarkdown] = useState(initialMarkdown);
  return (
    <MDEditor
      value={markdown}
      onChange={setMarkdown}
      color="primary"
      fullscreen={false}
      height="100%"
      data-color-mode="light"
      commands={MD_COMMANDS}
    />
  );
};
