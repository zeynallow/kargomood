import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { titleCase } from '@/lib/format';
import type { WalletTransactionStatus } from '@/types';

const statusStyles: Record<WalletTransactionStatus, string> = {
    pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    done: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    failed: 'bg-destructive/10 text-destructive',
};

export function WalletTransactionStatusBadge({ status }: { status: WalletTransactionStatus }) {
    return <Badge className={cn('border-transparent', statusStyles[status])}>{titleCase(status)}</Badge>;
}
