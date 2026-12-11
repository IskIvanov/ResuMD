import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@resumd/ui/components/sidebar.tsx";
import type { ReactNode } from "react";

const APP_TITLE = "ResuMD";

type LayoutProps = {
  /** What the collapsible sidebar shows under the app title. */
  sidebarContent: ReactNode;
  /** The main area beside the sidebar, such as the Markdown editor. */
  children: ReactNode;
};

export const Layout = ({
  sidebarContent,
  children,
}: LayoutProps): React.JSX.Element => {
  return (
    <SidebarProvider className="h-svh">
      <Sidebar side="left">
        <SidebarHeader>
          <div className="text-xl font-bold">{APP_TITLE}</div>
        </SidebarHeader>
        <SidebarContent>{sidebarContent}</SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <div className="min-h-0 h-full flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};
