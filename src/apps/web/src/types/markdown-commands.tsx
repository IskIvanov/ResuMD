import { EXAMPLE_RESUME_MD } from "@resumd/core/resume-md/example.ts";
import { FileUser } from "lucide-react";
import { commands, type ICommand } from "@uiw/react-md-editor";

// `ctrlcmd` is the editor's name for Cmd on macOS and Ctrl elsewhere.
enum Shortcut {
  BOLD = "ctrlcmd+b",
  ITALIC = "ctrlcmd+i",
  STRIKETHROUGH = "ctrlcmd+shift+x",
  CODE = "ctrlcmd+e",
  LINK = "ctrlcmd+k",
}

const EXAMPLE_LABEL = "Replace everything with the example CV";

export const MD_COMMANDS: ICommand[] = [
  {
    ...commands.bold,
    shortcuts: Shortcut.BOLD,
    buttonProps: {
      "aria-label": "Bold (Cmd/Ctrl + B)",
      title: "Bold (Cmd/Ctrl + B)",
    },
  },
  {
    ...commands.italic,
    shortcuts: Shortcut.ITALIC,
    buttonProps: {
      "aria-label": "Italic (Cmd/Ctrl + I)",
      title: "Italic (Cmd/Ctrl + I)",
    },
  },
  {
    ...commands.strikethrough,
    shortcuts: Shortcut.STRIKETHROUGH,
    buttonProps: {
      "aria-label": "Strikethrough (Cmd/Ctrl + Shift + X)",
      title: "Strikethrough (Cmd/Ctrl + Shift + X)",
    },
  },
  {
    ...commands.code,
    shortcuts: Shortcut.CODE,
    buttonProps: {
      "aria-label": "Inline code (Cmd/Ctrl + E)",
      title: "Inline code (Cmd/Ctrl + E)",
    },
  },
  {
    ...commands.link,
    shortcuts: Shortcut.LINK,
    buttonProps: {
      "aria-label": "Link (Cmd/Ctrl + K)",
      title: "Link (Cmd/Ctrl + K)",
    },
  },
  commands.divider,
  {
    name: "example-cv",
    keyCommand: "example-cv",
    icon: (
      <div className="flex items-center gap-2">
        <FileUser size={16} />
        <i>Example CV</i>
      </div>
    ),
    buttonProps: { "aria-label": EXAMPLE_LABEL, title: EXAMPLE_LABEL },
    // Edits the textarea rather than the state, so Cmd/Ctrl + Z can undo it.
    execute: ({ text }, textApi) => {
      textApi.setSelectionRange({ start: 0, end: text.length });
      textApi.replaceSelection(EXAMPLE_RESUME_MD);
    },
  },
];
