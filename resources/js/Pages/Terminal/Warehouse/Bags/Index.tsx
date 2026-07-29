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
import type { Bag, Warehouse } from '@/types';

export default function Index({
    warehouses,
    selectedWarehouseId,
    bags,
}: {
    warehouses: Warehouse[];
    selectedWarehouseId: number | null;
    bags: Bag[];
}) {
    const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);

    function selectWarehouse(warehouseId: string) {
        router.get(route('terminal.warehouse.bags.index'), { warehouse_id: warehouseId }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse', { warehouse_id: selectedWarehouseId })} />
                    <h1 className="text-lg font-semibold">Bags</h1>
                </>
            }
        >
            <Head title="Bags" />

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
                    <CardContent className="py-8 text-center text-muted-foreground">You have no assigned warehouses.</CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="flex flex-col gap-4">
                        <MobileActionBar>
                            <div className="flex justify-center md:justify-end">
                                <Button
                                    size="sm"
                                    className="w-full md:w-auto"
                                    render={<Link href={route('terminal.warehouse.bags.create', { warehouse_id: selectedWarehouseId })} />}
                                >
                                    <PlusIcon />
                                    New bag
                                </Button>
                            </div>
                        </MobileActionBar>

                        <div className="overflow-hidden rounded-lg border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tracking #</TableHead>
                                        <TableHead>Mile</TableHead>
                                        <TableHead>Type / Pudo</TableHead>
                                        <TableHead className="text-right">Packages</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {bags.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                No bags at this warehouse yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {bags.map((bag) => (
                                        <TableRow
                                            key={bag.id}
                                            className="cursor-pointer"
                                            onClick={() => router.visit(route('terminal.warehouse.bags.show', bag.id))}
                                        >
                                            <TableCell className="font-medium">{bag.tracking_number}</TableCell>
                                            <TableCell>
                                                {bag.mile_type && <Badge variant="secondary">{titleCase(bag.mile_type)}</Badge>}
                                            </TableCell>
                                            <TableCell>
                                                {bag.mile_type === 'first_mile' ? (bag.type ? titleCase(bag.type) : '—') : (bag.pudo?.title ?? '—')}
                                            </TableCell>
                                            <TableCell className="text-right">{bag.packages_count ?? 0}</TableCell>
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
