import MDEditor, { type ICommand, commands } from "@uiw/react-md-editor";
import { useState } from "react";

const MD_COMMANDS: ICommand[] = [
  commands.heading1,
  commands.heading2,
  commands.heading3,
  commands.bold,
  commands.italic,
  commands.strikethrough,
];
export const MarkdownEditor: React.FC<{ initialMarkdown?: string }> = ({ initialMarkdown = "" }) => {
  // TODO: Replace with a button that inserts the example resume md and initialy the state is empty.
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
