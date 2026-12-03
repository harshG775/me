import { Link, Outlet, createFileRoute, redirect, useLocation, useNavigate } from "@tanstack/react-router";
import {
    BriefcaseIcon,
    ExternalLinkIcon,
    FileTextIcon,
    FolderIcon,
    LayoutDashboardIcon,
    LinkIcon,
    LogOutIcon,
    UserIcon,
    WrenchIcon,
} from "lucide-react";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "#/components/ui/sidebar";
import { Toaster } from "#/components/ui/sonner";
import { authClient } from "#/lib/auth/auth-client";
import { getSession } from "#/lib/auth/session.functions";

export const Route = createFileRoute("/admin/_authed")({
    beforeLoad: async () => {
        const session = await getSession();
        if (!session) throw redirect({ to: "/admin/login" });
        return { session };
    },
    head: () => ({ meta: [{ title: "Admin" }, { name: "robots", content: "noindex" }] }),
    component: AdminLayout,
});

const navItems = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboardIcon, exact: true },
    { to: "/admin/profile", label: "Profile", icon: UserIcon, exact: false },
    { to: "/admin/projects", label: "Projects", icon: FolderIcon, exact: false },
    { to: "/admin/experience", label: "Experience", icon: BriefcaseIcon, exact: false },
    { to: "/admin/skills", label: "Skills", icon: WrenchIcon, exact: false },
    { to: "/admin/resume", label: "Resume", icon: FileTextIcon, exact: false },
    { to: "/admin/links", label: "Links and navigation", icon: LinkIcon, exact: false },
] as const;

function AdminLayout() {
    const { session } = Route.useRouteContext();
    const { pathname } = useLocation();
    const navigate = useNavigate();

    async function signOut() {
        await authClient.signOut();
        await navigate({ to: "/admin/login" });
    }

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader>
                    <span className="px-2 py-1 text-base font-semibold">Admin</span>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {navItems.map((item) => (
                                    <SidebarMenuItem key={item.to}>
                                        <SidebarMenuButton
                                            isActive={item.exact ? pathname === item.to : pathname.startsWith(item.to)}
                                            render={<Link to={item.to} />}
                                        >
                                            <item.icon />
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter>
                    <p className="truncate px-2 text-xs text-muted-foreground">{session.user.email}</p>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton render={<a href="/" target="_blank" rel="noreferrer" />}>
                                <ExternalLinkIcon />
                                <span>View site</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton onClick={signOut}>
                                <LogOutIcon />
                                <span>Sign out</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                <header className="flex h-12 items-center gap-2 border-b px-4">
                    <SidebarTrigger />
                </header>
                <div className="p-6">
                    <Outlet />
                </div>
            </SidebarInset>
            <Toaster position="bottom-right" />
        </SidebarProvider>
    );
}
