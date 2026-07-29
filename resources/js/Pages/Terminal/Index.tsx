import { Head, router } from '@inertiajs/react';
import { MapPinIcon, WarehouseIcon } from 'lucide-react';
import type { ComponentType } from 'react';

import { Card } from '@/components/ui/card';
import { AppLayout } from '@/layouts/app-layout';

function TerminalOption({ label, icon: Icon, href }: { label: string; icon: ComponentType<{ className?: string }>; href: string }) {
    return (
        <Card
            className="flex cursor-pointer flex-col items-center justify-center gap-2 p-6 text-center transition-colors hover:bg-accent sm:gap-4 sm:p-16"
            onClick={() => router.visit(href)}
        >
            <Icon className="size-10 text-muted-foreground sm:size-16" />
            <span className="text-sm font-semibold sm:text-xl">{label}</span>
        </Card>
    );
}

export default function Index() {
    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Terminal</h1>}>
            <Head title="Terminal" />

            <div className="grid grid-cols-2 gap-3 sm:gap-6">
                <TerminalOption label="Warehouse" icon={WarehouseIcon} href={route('terminal.warehouse')} />
                <TerminalOption label="Pudo" icon={MapPinIcon} href={route('terminal.pudo')} />
            </div>
        </AppLayout>
    );
}
