import { Link, usePage } from '@inertiajs/react';
import { ChevronRight, PackageIcon, PackageSearchIcon, WarehouseIcon } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from '@/components/ui/sidebar';
import { isActiveHref } from '@/lib/nav';
import type { Warehouse } from '@/types';

export function NavWarehouse({ warehouse }: { warehouse: Warehouse }) {
    const { url } = usePage();
    const packagesHref = `/packages?warehouse_id=${warehouse.id}`;
    const bagsHref = `/bags?warehouse_id=${warehouse.id}`;
    const packagesActive = isActiveHref(url, packagesHref);
    const bagsActive = isActiveHref(url, bagsHref);
    const hasActiveChild = packagesActive || bagsActive;

    return (
        <Collapsible defaultOpen={hasActiveChild}>
            <SidebarMenuItem>
                <CollapsibleTrigger render={<SidebarMenuButton className="group" tooltip={warehouse.name} isActive={hasActiveChild} />}>
                    <WarehouseIcon />
                    <span>{warehouse.name}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-panel-open:rotate-90" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton isActive={packagesActive} render={<Link href={packagesHref} />}>
                                <PackageIcon />
                                <span>Packages</span>
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton isActive={bagsActive} render={<Link href={bagsHref} />}>
                                <PackageSearchIcon />
                                <span>Bag</span>
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                    </SidebarMenuSub>
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    );
}
