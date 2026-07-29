import { Link, usePage } from '@inertiajs/react';
import { PackageCheckIcon, PackageIcon, ShipIcon, TruckIcon, UsersRoundIcon } from 'lucide-react';

import { NavConfiguration } from '@/components/nav-configuration';
import { NavUser } from '@/components/nav-user';
import { NavWarehouse } from '@/components/nav-warehouse';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { isActiveHref } from '@/lib/nav';
import type { PageProps } from '@/types';

export function AppSidebar() {
    const { props, url } = usePage<PageProps>();
    const { allWarehouses, auth, hasFirstMileWarehouse } = props;

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<Link href="/packages" />}>
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                <TruckIcon className="size-4" />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">Kargomood</span>
                                <span className="truncate text-xs text-muted-foreground">Admin panel</span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Warehouses</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {allWarehouses.map((warehouse) => (
                                <NavWarehouse key={warehouse.id} warehouse={warehouse} />
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Terminal</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    tooltip="Terminal"
                                    isActive={isActiveHref(url, route('terminal.index'))}
                                    render={<Link href={route('terminal.index')} />}
                                >
                                    <PackageCheckIcon />
                                    <span>Terminal</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            {hasFirstMileWarehouse && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton
                                        tooltip="Shipments"
                                        isActive={isActiveHref(url, route('shipments.index'))}
                                        render={<Link href={route('shipments.index')} />}
                                    >
                                        <ShipIcon />
                                        <span>Shipments</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton tooltip="Users" isActive={isActiveHref(url, '/users')} render={<Link href="/users" />}>
                                    <UsersRoundIcon />
                                    <span>Users</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    tooltip="Packages"
                                    isActive={isActiveHref(url, '/packages')}
                                    render={<Link href="/packages" />}
                                >
                                    <PackageIcon />
                                    <span>All packages</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <NavConfiguration />
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>{auth.staff && <NavUser staff={auth.staff} />}</SidebarFooter>
        </Sidebar>
    );
}
