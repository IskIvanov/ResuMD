import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@resumd/ui/components/sidebar.tsx";
import type { ReactNode } from "react";
import { Toaster } from "@resumd/ui/components/toast.tsx";

type LayoutProps = {
  title: string;
  sidebar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

export const Layout = ({
  title,
  sidebar,
  footer,
  children,
}: LayoutProps): React.JSX.Element => {
  return (
    <div>
      <title>{title}</title>
      <SidebarProvider className="h-svh">
        {sidebar}
        <SidebarInset>
          <SidebarTrigger />
          <div className="min-h-0 h-full flex-1">{children}</div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster />
      {footer}
    </div>
  );
};
