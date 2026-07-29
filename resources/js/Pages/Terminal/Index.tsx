import { Head, router, usePage } from '@inertiajs/react';
import { MapPinIcon, PackageSearchIcon, WarehouseIcon } from 'lucide-react';
import type { ComponentType } from 'react';

import { Card } from '@/components/ui/card';
import { AppLayout } from '@/layouts/app-layout';
import type { PageProps } from '@/types';

function TerminalOption({ label, icon: Icon, href }: { label: string; icon: ComponentType<{ className?: string }>; href: string }) {
    return (
        <Card
            className="flex cursor-pointer flex-col items-center justify-center gap-4 p-16 text-center transition-colors hover:bg-accent"
            onClick={() => router.visit(href)}
        >
            <Icon className="size-16 text-muted-foreground" />
            <span className="text-xl font-semibold">{label}</span>
        </Card>
    );
}

export default function Index() {
    const { hasFirstMileWarehouse } = usePage<PageProps>().props;

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Terminal</h1>}>
            <Head title="Terminal" />

            <div className="grid gap-6 sm:grid-cols-2">
                <TerminalOption label="Warehouse" icon={WarehouseIcon} href={route('terminal.warehouse')} />
                <TerminalOption label="Pudo" icon={MapPinIcon} href={route('terminal.pudo')} />
                {hasFirstMileWarehouse && (
                    <TerminalOption label="Shipments" icon={PackageSearchIcon} href={route('terminal.shipments.index')} />
                )}
            </div>
        </AppLayout>
    );
}
