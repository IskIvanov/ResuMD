import { Sidebar, SidebarHeader } from "@resumd/ui/components/sidebar.tsx";
import type { ReactNode } from "react";

type AppSidebarProps = {
  title: string;
  children: ReactNode;
};

export const AppSidebar = ({
  title,
  children,
}: AppSidebarProps): React.JSX.Element => {
  return (
    <Sidebar side="left">
      <SidebarHeader>
        <div className="px-2 py-1 font-mono text-xl font-bold tracking-tight">
          {title}
        </div>
        {children}
      </SidebarHeader>
    </Sidebar>
  );
};
