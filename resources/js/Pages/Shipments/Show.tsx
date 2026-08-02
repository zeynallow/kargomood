import { Head, router } from '@inertiajs/react';

import { ShipmentStatusBadge } from '@/components/shipment-status-badge';
import { ShipmentStatusFlow } from '@/components/shipment-status-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import { shipmentStatusLabel } from '@/lib/statuses';
import type { Shipment, ShipmentStatus } from '@/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value ?? '—'}</dd>
        </div>
    );
}

export default function Show({ shipment, nextStatuses }: { shipment: Shipment; nextStatuses: ShipmentStatus[] }) {
    function updateStatus(status: ShipmentStatus) {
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
                        <Field label="Status" value={<ShipmentStatusBadge status={shipment.status} />} />
                    </dl>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Status flow</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                    <ShipmentStatusFlow current={shipment.status} />

                    {nextStatuses.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {nextStatuses.map((status) => (
                                <Button key={status} size="sm" onClick={() => updateStatus(status)}>
                                    Move to {shipmentStatusLabel(status)}
                                </Button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">This shipment has reached the end of its flow.</p>
                    )}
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
                                <TableRow key={bag.id} className="cursor-pointer" onClick={() => router.visit(route('bags.show', bag.id))}>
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
