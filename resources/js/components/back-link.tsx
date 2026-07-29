import { Link } from '@inertiajs/react';
import { ArrowLeftIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function BackLink({ href }: { href: string }) {
    return (
        <Button variant="ghost" size="icon" className="-ml-1.5 shrink-0" render={<Link href={href} />}>
            <ArrowLeftIcon />
        </Button>
    );
}
