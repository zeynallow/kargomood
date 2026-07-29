import { Head, router } from '@inertiajs/react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { PackageStatusBadge } from '@/components/package-status-badge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { WalletTransactionStatusBadge } from '@/components/wallet-transaction-status-badge';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Package, PaginatedResponse, User, UserWallet, UserWalletTransaction } from '@/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value ?? '—'}</dd>
        </div>
    );
}

export default function Show({
    user,
    packages,
    wallets,
    transactions,
}: {
    user: User;
    packages: PaginatedResponse<Package>;
    wallets: UserWallet[];
    transactions: UserWalletTransaction[];
}) {
    return (
        <AppLayout header={<h1 className="text-lg font-semibold">{user.name}</h1>}>
            <Head title={user.name} />

            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <Field label="Email" value={user.email} />
                        <Field label="Code" value={user.code} />
                        <Field label="Phone" value={user.phone_number} />
                        <Field label="PIN" value={user.pin} />
                        <Field label="TIN" value={user.tin} />
                        <Field label="Joined" value={user.created_at} />
                    </dl>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Wallets</CardTitle>
                </CardHeader>
                <CardContent>
                    {wallets.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No wallets yet.</p>
                    ) : (
                        <div className="flex flex-wrap gap-4">
                            {wallets.map((wallet) => (
                                <div key={wallet.id} className="rounded-lg border px-4 py-3">
                                    <p className="text-xs text-muted-foreground">{wallet.currency}</p>
                                    <p className="text-xl font-semibold">{wallet.balance}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Wallet Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ref #</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Source</TableHead>
                                <TableHead>Related</TableHead>
                                <TableHead>Paid at</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-16 text-center text-muted-foreground">
                                        No wallet transactions.
                                    </TableCell>
                                </TableRow>
                            )}
                            {transactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">{transaction.ref_number ?? '—'}</TableCell>
                                    <TableCell>
                                        <Badge variant={transaction.type === 'deposit' ? 'secondary' : 'outline'}>
                                            {titleCase(transaction.type)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{titleCase(transaction.action)}</TableCell>
                                    <TableCell className={transaction.type === 'deposit' ? 'text-emerald-600 dark:text-emerald-400' : ''}>
                                        {transaction.type === 'deposit' ? '+' : '-'}
                                        {transaction.amount} {transaction.currency}
                                    </TableCell>
                                    <TableCell>
                                        <WalletTransactionStatusBadge status={transaction.status} />
                                    </TableCell>
                                    <TableCell>{titleCase(transaction.source)}</TableCell>
                                    <TableCell>
                                        {transaction.payable_type?.endsWith('Package') && transaction.payable ? (
                                            <button
                                                type="button"
                                                className="font-medium text-primary hover:underline"
                                                onClick={() => router.visit(route('packages.show', transaction.payable_id!))}
                                            >
                                                {transaction.payable.tracking_number}
                                            </button>
                                        ) : (
                                            '—'
                                        )}
                                    </TableCell>
                                    <TableCell>{transaction.paid_at ?? '—'}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Packages</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tracking #</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Route</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {packages.data.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                                        No packages.
                                    </TableCell>
                                </TableRow>
                            )}
                            {packages.data.map((pkg) => (
                                <TableRow key={pkg.id} className="cursor-pointer" onClick={() => router.visit(route('packages.show', pkg.id))}>
                                    <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                                    <TableCell>{pkg.customer?.name}</TableCell>
                                    <TableCell>
                                        <PackageStatusBadge status={pkg.status} />
                                    </TableCell>
                                    <TableCell>
                                        {pkg.origin_warehouse?.name} → {pkg.destination_warehouse?.name}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <DataTablePagination meta={packages} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
