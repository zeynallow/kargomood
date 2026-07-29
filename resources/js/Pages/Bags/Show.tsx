import { Head, Link, router } from '@inertiajs/react';

import { PackageStatusBadge } from '@/components/package-status-badge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Bag, Package } from '@/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value ?? '—'}</dd>
        </div>
    );
}

function PackagesTable({ packages, emptyLabel }: { packages: Package[]; emptyLabel: string }) {
    return (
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
                {packages.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                            {emptyLabel}
                        </TableCell>
                    </TableRow>
                )}
                {packages.map((pkg) => (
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
    );
}

export default function Show({ bag }: { bag: Bag }) {
    return (
        <AppLayout header={<h1 className="text-lg font-semibold">{bag.tracking_number}</h1>}>
            <Head title={bag.tracking_number} />

            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <Field label="Staff" value={bag.staff?.name} />
                        <Field label="Warehouse" value={bag.warehouse?.name} />
                        <Field label="Mile" value={bag.mile_type && <Badge variant="secondary">{titleCase(bag.mile_type)}</Badge>} />
                        <Field
                            label={bag.mile_type === 'first_mile' ? 'Package type' : 'Pudo'}
                            value={bag.mile_type === 'first_mile' ? (bag.type ? titleCase(bag.type) : null) : bag.pudo?.title}
                        />
                        <Field label="Total packages" value={bag.packages_count ?? bag.packages?.length ?? 0} />
                        <Field label="Shipment" value={bag.shipment?.tracking_number} />
                    </dl>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Packages</CardTitle>
                </CardHeader>
                <CardContent>
                    <PackagesTable packages={bag.packages ?? []} emptyLabel="No packages scanned yet." />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
