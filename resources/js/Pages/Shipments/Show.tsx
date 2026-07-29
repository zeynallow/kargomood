import { Head, router } from '@inertiajs/react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Shipment, ShipmentStatus } from '@/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value ?? '—'}</dd>
        </div>
    );
}

export default function Show({ shipment, statuses }: { shipment: Shipment; statuses: ShipmentStatus[] }) {
    function updateStatus(status: string) {
        router.patch(route('shipments.status.update', shipment.id), { status }, { preserveScroll: true });
    }

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">{shipment.tracking_number}</h1>}>
            <Head title={shipment.tracking_number} />

            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <Field label="Type" value={titleCase(shipment.type)} />
                        <Field
                            label="Route"
                            value={`${shipment.origin_warehouse?.name ?? '—'} → ${shipment.destination_warehouse?.name ?? '—'}`}
                        />
                        <Field label="AWB #" value={shipment.awb_number} />
                        <Field label="Staff" value={shipment.staff?.name} />
                        <Field label="Bags" value={shipment.bags?.length ?? 0} />
                        <div>
                            <dt className="text-xs text-muted-foreground">Status</dt>
                            <dd>
                                <Select
                                    value={shipment.status}
                                    onValueChange={(value) => updateStatus(value as string)}
                                    items={statuses.map((status) => ({ value: status, label: titleCase(status) }))}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statuses.map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {titleCase(status)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </dd>
                        </div>
                    </dl>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Bags</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tracking #</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(shipment.bags ?? []).length === 0 && (
                                <TableRow>
                                    <TableCell className="h-16 text-center text-muted-foreground">No bags in this shipment.</TableCell>
                                </TableRow>
                            )}
                            {shipment.bags?.map((bag) => (
                                <TableRow
                                    key={bag.id}
                                    className="cursor-pointer"
                                    onClick={() => router.visit(route('bags.show', bag.id))}
                                >
                                    <TableCell className="font-medium">{bag.tracking_number}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
