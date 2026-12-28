import {
  Sidebar,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@resumd/ui/components/sidebar.tsx";
import type { ReactNode } from "react";

const APP_TITLE = "resumd";

type LayoutProps = {
  /** The tools the sidebar shows under the app title. */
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
          <div className="px-2 py-1 font-mono text-xl font-bold tracking-tight">
            {APP_TITLE}
          </div>
          {sidebarContent}
        </SidebarHeader>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <div className="min-h-0 h-full flex-1">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};
