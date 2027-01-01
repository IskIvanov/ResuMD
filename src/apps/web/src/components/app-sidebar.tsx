import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@resumd/ui/components/sidebar.tsx";
import type { ReactNode } from "react";

type AppSidebarProps = {
  title: string;
  children: ReactNode;
  footer: ReactNode;
};

export const AppSidebar = ({
  title,
  children,
  footer,
}: AppSidebarProps): React.JSX.Element => {
  return (
    <Sidebar side="left">
      <SidebarHeader>
        <div className="px-2 py-1 font-mono text-xl font-bold tracking-tight">
          {title}
        </div>
      </SidebarHeader>
      <SidebarContent>{children}</SidebarContent>
      <SidebarFooter className="p-4">{footer}</SidebarFooter>
    </Sidebar>
  );
};
