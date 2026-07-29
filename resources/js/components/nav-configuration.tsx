import { Link } from '@inertiajs/react';
import { ChevronRight, GlobeIcon, MapPinIcon, ReceiptIcon, SettingsIcon, ShieldIcon, UserCogIcon, UsersRoundIcon, WarehouseIcon } from 'lucide-react';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from '@/components/ui/sidebar';

const links = [
    { label: 'Countries', href: () => route('configuration.countries.index'), icon: GlobeIcon },
    { label: 'Warehouses', href: () => route('configuration.warehouses.index'), icon: WarehouseIcon },
    { label: 'Pudos', href: () => route('configuration.pudos.index'), icon: MapPinIcon },
    { label: 'Tariffs', href: () => route('configuration.tariffs.index'), icon: ReceiptIcon },
    { label: 'Customers', href: () => route('configuration.customers.index'), icon: UsersRoundIcon },
    { label: 'Staff', href: () => route('configuration.staff.index'), icon: UserCogIcon },
    { label: 'Roles', href: () => route('configuration.roles.index'), icon: ShieldIcon },
];

export function NavConfiguration() {
    return (
        <Collapsible>
            <SidebarMenuItem>
                <CollapsibleTrigger render={<SidebarMenuButton className="group" tooltip="Configuration" />}>
                    <SettingsIcon />
                    <span>Configuration</span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-panel-open:rotate-90" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub>
                        {links.map((link) => (
                            <SidebarMenuSubItem key={link.label}>
                                <SidebarMenuSubButton render={<Link href={link.href()} />}>
                                    <link.icon />
                                    <span>{link.label}</span>
                                </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                        ))}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    );
}
