import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon, WarehouseIcon } from 'lucide-react';

import { BackLink } from '@/components/back-link';
import { MobileActionBar } from '@/components/mobile-action-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Shipment, Warehouse } from '@/types';

export default function Index({
    warehouses,
    selectedWarehouseId,
    shipments,
}: {
    warehouses: Warehouse[];
    selectedWarehouseId: number | null;
    shipments: Shipment[];
}) {
    const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);

    function selectWarehouse(warehouseId: string) {
        router.get(route('terminal.shipments.index'), { warehouse_id: warehouseId }, { preserveState: true, preserveScroll: true, replace: true });
    }

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse', { warehouse_id: selectedWarehouseId })} />
                    <h1 className="text-lg font-semibold">Shipments</h1>
                </>
            }
        >
            <Head title="Shipments" />

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/40 px-6 py-4">
                <div className="flex items-center gap-3">
                    <WarehouseIcon className="size-8 text-muted-foreground" />
                    <div>
                        <p className="text-xs text-muted-foreground">Currently operating at</p>
                        <p className="text-xl font-semibold">{selectedWarehouse?.name ?? 'No warehouse selected'}</p>
                    </div>
                </div>
                <Select
                    value={selectedWarehouseId ? String(selectedWarehouseId) : null}
                    onValueChange={(value) => selectWarehouse(value as string)}
                    items={warehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                >
                    <SelectTrigger className="w-64">
                        <SelectValue placeholder="Select a warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                        {warehouses.map((warehouse) => (
                            <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                                {warehouse.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {warehouses.length === 0 ? (
                <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                        You have no assigned first-mile warehouses.
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="flex flex-col gap-4">
                        <MobileActionBar>
                            <div className="flex justify-center md:justify-end">
                                <Button
                                    size="sm"
                                    className="w-full md:w-auto"
                                    render={<Link href={route('terminal.shipments.create', { warehouse_id: selectedWarehouseId })} />}
                                >
                                    <PlusIcon />
                                    New shipment
                                </Button>
                            </div>
                        </MobileActionBar>

                        <div className="overflow-hidden rounded-lg border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tracking #</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Destination</TableHead>
                                        <TableHead>AWB #</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Bags</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {shipments.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                                No shipments from this warehouse yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {shipments.map((shipment) => (
                                        <TableRow
                                            key={shipment.id}
                                            className="cursor-pointer"
                                            onClick={() => router.visit(route('terminal.shipments.show', shipment.id))}
                                        >
                                            <TableCell className="font-medium">{shipment.tracking_number}</TableCell>
                                            <TableCell>{titleCase(shipment.type)}</TableCell>
                                            <TableCell>{shipment.destination_warehouse?.name}</TableCell>
                                            <TableCell>{shipment.awb_number}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">{titleCase(shipment.status)}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">{shipment.bags_count ?? 0}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="h-20 md:hidden" aria-hidden />
        </AppLayout>
    );
}
