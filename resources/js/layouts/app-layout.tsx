import type { PropsWithChildren, ReactNode } from 'react';

import { AppSidebar } from '@/components/app-sidebar';
import { Toaster } from '@/components/ui/sonner';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';

export function AppLayout({ children, header }: PropsWithChildren<{ header?: ReactNode }>) {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <header className="sticky top-0 z-10 flex min-h-14 flex-wrap items-center gap-x-2 gap-y-3 border-b bg-background/95 px-4 py-2.5 backdrop-blur supports-backdrop-filter:bg-background/80">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="h-4" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{header}</div>
                </header>
                <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 sm:p-6">{children}</div>
            </SidebarInset>
            <Toaster />
        </SidebarProvider>
    );
}
