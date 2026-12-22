import { commands, type ICommand } from "@uiw/react-md-editor";

// `ctrlcmd` is the editor's name for Cmd on macOS and Ctrl elsewhere.
enum Shortcut {
  BOLD = "ctrlcmd+b",
  ITALIC = "ctrlcmd+i",
  STRIKETHROUGH = "ctrlcmd+shift+x",
  CODE = "ctrlcmd+e",
  LINK = "ctrlcmd+k",
}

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
];
