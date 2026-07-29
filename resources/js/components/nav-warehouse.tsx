import { Link } from '@inertiajs/react';
import { ChevronRight, PackageIcon, PackageSearchIcon, WarehouseIcon } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from '@/components/ui/sidebar';
import type { Warehouse } from '@/types';

export function NavWarehouse({ warehouse }: { warehouse: Warehouse }) {
    return (
        <Collapsible>
            <SidebarMenuItem>
                <CollapsibleTrigger render={<SidebarMenuButton className="group" tooltip={warehouse.name} />}>
                    <WarehouseIcon />
                    <span>{warehouse.name}</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-panel-open:rotate-90" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton render={<Link href={`/packages?warehouse_id=${warehouse.id}`} />}>
                                <PackageIcon />
                                <span>Packages</span>
                            </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                            <SidebarMenuSubButton render={<Link href={`/bags?warehouse_id=${warehouse.id}`} />}>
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
