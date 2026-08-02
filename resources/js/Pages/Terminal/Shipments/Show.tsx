import { Head, router, useForm, usePage } from '@inertiajs/react';
import type { FormEventHandler } from 'react';
import { useRef } from 'react';

import { BackLink } from '@/components/back-link';
import { ShipmentStatusBadge } from '@/components/shipment-status-badge';
import { ShipmentStatusFlow } from '@/components/shipment-status-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import { shipmentStatusLabel } from '@/lib/statuses';
import type { BagMileType, Shipment, ShipmentStatus } from '@/types';

export default function Show({
    shipment,
    mile,
    nextStatuses,
    canAddBags,
}: {
    shipment: Shipment;
    mile: BagMileType;
    nextStatuses: ShipmentStatus[];
    canAddBags: boolean;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset } = useForm({ tracking_number: '' });
    // The status buttons post outside the bag form, so their error comes back on the page.
    const statusError = usePage().props.errors?.status;

    const bags = shipment.bags ?? [];
    const warehouseId = mile === 'first_mile' ? shipment.origin_warehouse_id : shipment.destination_warehouse_id;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('terminal.shipments.bags.store', shipment.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset('tracking_number');
                inputRef.current?.focus();
            },
        });
    };

    function updateStatus(status: ShipmentStatus) {
        router.patch(route('terminal.shipments.status.update', shipment.id), { status }, { preserveScroll: true });
    }

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.shipments.index', { warehouse_id: warehouseId })} />
                    <h1 className="text-lg font-semibold">{shipment.tracking_number}</h1>
                </>
            }
        >
            <Head title={shipment.tracking_number} />

            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground">Tracking #</p>
                        <p className="text-sm font-medium">{shipment.tracking_number}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Route</p>
                        <p className="text-sm font-medium">
                            {shipment.origin_warehouse?.name} → {shipment.destination_warehouse?.name}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Type</p>
                        <p className="text-sm font-medium">{titleCase(shipment.type)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">AWB #</p>
                        <p className="text-sm font-medium">{shipment.awb_number}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Status</p>
                        <ShipmentStatusBadge status={shipment.status} />
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Bags</p>
                        <p className="text-sm font-medium">{bags.length}</p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Status flow</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                    <ShipmentStatusFlow current={shipment.status} mile={mile} />

                    {statusError && <p className="text-sm text-destructive">{statusError}</p>}

                    {nextStatuses.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {nextStatuses.map((status) => (
                                <Button key={status} onClick={() => updateStatus(status)}>
                                    Move to {shipmentStatusLabel(status)}
                                </Button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            {mile === 'first_mile'
                                ? 'This shipment has left the origin warehouse — the destination warehouse takes it from here.'
                                : 'This shipment has reached the end of its flow.'}
                        </p>
                    )}
                </CardContent>
            </Card>

            {canAddBags && (
                <Card>
                    <CardContent>
                        <form className="flex flex-col gap-2" onSubmit={submit}>
                            <Input
                                ref={inputRef}
                                autoFocus
                                placeholder="Scan or type bag tracking number, then press Enter..."
                                value={data.tracking_number}
                                onChange={(e) => setData('tracking_number', e.target.value)}
                                disabled={processing}
                            />
                            {errors.tracking_number && <p className="text-sm text-destructive">{errors.tracking_number}</p>}
                        </form>
                    </CardContent>
                </Card>
            )}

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
                            {bags.length === 0 && (
                                <TableRow>
                                    <TableCell className="h-16 text-center text-muted-foreground">No bags scanned yet.</TableCell>
                                </TableRow>
                            )}
                            {bags.map((bag) => (
                                <TableRow key={bag.id}>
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
