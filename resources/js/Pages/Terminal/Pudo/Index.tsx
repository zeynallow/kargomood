import { Head, router } from '@inertiajs/react';
import { Layers3Icon, PackageCheckIcon, PackagePlusIcon, PackageSearchIcon } from 'lucide-react';
import type { ComponentType } from 'react';

import { Card } from '@/components/ui/card';
import { AppLayout } from '@/layouts/app-layout';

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
    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Pudo Terminal</h1>}>
            <Head title="Pudo Terminal" />

            <div className="grid gap-6 sm:grid-cols-2">
                <TerminalOption label="Handover" icon={PackageCheckIcon} href={route('terminal.pudo.handover')} />
                <TerminalOption label="Accept Bag" icon={PackageSearchIcon} href={route('terminal.pudo.bags.accept')} />
                <TerminalOption label="Accept Package" icon={PackagePlusIcon} href={route('terminal.pudo.packages.accept')} />
                <TerminalOption label="Add to Shelf" icon={Layers3Icon} href={route('terminal.pudo.shelf')} />
            </div>
        </AppLayout>
    );
}
