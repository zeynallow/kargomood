import type { PropsWithChildren } from 'react';

export function MobileActionBar({ children }: PropsWithChildren) {
    return (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-4 backdrop-blur supports-backdrop-filter:bg-background/80 md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            {children}
        </div>
    );
}
