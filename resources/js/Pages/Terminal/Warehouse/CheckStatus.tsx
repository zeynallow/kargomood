import { Head, router } from '@inertiajs/react';
import type { FormEventHandler, ReactNode } from 'react';
import { useRef, useState } from 'react';

import { BackLink } from '@/components/back-link';
import { PackageStatusBadge } from '@/components/package-status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Package } from '@/types';

function Field({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-sm font-medium">{value ?? '—'}</p>
        </div>
    );
}

export default function CheckStatus({
    trackingNumber,
    package: pkg,
    searched,
}: {
    trackingNumber: string;
    package: Package | null;
    searched: boolean;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [value, setValue] = useState(trackingNumber);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        router.get(
            route('terminal.warehouse.check-status'),
            { tracking_number: value },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onSuccess: () => inputRef.current?.focus(),
            },
        );
    };

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse')} />
                    <h1 className="text-lg font-semibold">Check Status</h1>
                </>
            }
        >
            <Head title="Check Status" />

            <Card>
                <CardContent>
                    <form className="flex flex-col gap-2" onSubmit={submit}>
                        <Input
                            ref={inputRef}
                            autoFocus
                            placeholder="Scan or type a package tracking number, then press Enter..."
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                        />
                    </form>
                </CardContent>
            </Card>

            {searched && !pkg && (
                <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                        No package found with tracking number "{trackingNumber}".
                    </CardContent>
                </Card>
            )}

            {pkg && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap items-center gap-4">
                            <Field label="Tracking #" value={pkg.tracking_number} />
                            <Field label="Status" value={<PackageStatusBadge status={pkg.status} />} />
                            <Field label="Type" value={titleCase(pkg.type)} />
                            <Field label="Delivery type" value={titleCase(pkg.delivery_type)} />
                            <Field label="Origin warehouse" value={pkg.origin_warehouse?.name} />
                            <Field label="Destination warehouse" value={pkg.destination_warehouse?.name} />
                            <Field label="Pudo" value={pkg.pudo?.name} />
                            <Field label="Pudo shelf" value={pkg.pudo_shelf} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Status history</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Staff</TableHead>
                                        <TableHead>Warehouse</TableHead>
                                        <TableHead>Pudo</TableHead>
                                        <TableHead>Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(pkg.status_histories ?? []).length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                                                No status history.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {pkg.status_histories?.map((history) => (
                                        <TableRow key={history.id}>
                                            <TableCell>
                                                <PackageStatusBadge status={history.status} />
                                            </TableCell>
                                            <TableCell>{history.staff?.name}</TableCell>
                                            <TableCell>{history.warehouse?.name}</TableCell>
                                            <TableCell>{history.pudo?.name}</TableCell>
                                            <TableCell>{history.created_at}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </>
            )}
        </AppLayout>
    );
}
