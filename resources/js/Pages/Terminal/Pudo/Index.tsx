import { Head, router } from '@inertiajs/react';
import { Layers3Icon, PackageCheckIcon, PackagePlusIcon, PackageSearchIcon } from 'lucide-react';
import type { ComponentType } from 'react';

import { BackLink } from '@/components/back-link';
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
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.index')} />
                    <h1 className="text-lg font-semibold">Pudo Terminal</h1>
                </>
            }
        >
            <Head title="Pudo Terminal" />

            <div className="grid grid-cols-2 gap-3 sm:gap-6">
                <TerminalOption label="Handover" icon={PackageCheckIcon} href={route('terminal.pudo.handover')} />
                <TerminalOption label="Accept Bag" icon={PackageSearchIcon} href={route('terminal.pudo.bags.accept')} />
                <TerminalOption label="Accept Package" icon={PackagePlusIcon} href={route('terminal.pudo.packages.accept')} />
                <TerminalOption label="Add to Shelf" icon={Layers3Icon} href={route('terminal.pudo.shelf')} />
            </div>
        </AppLayout>
    );
}
