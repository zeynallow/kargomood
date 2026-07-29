import { Head, router } from '@inertiajs/react';
import { Layers3Icon, PackageIcon, PackageSearchIcon, SearchCheckIcon, TruckIcon, WarehouseIcon } from 'lucide-react';
import type { ComponentType } from 'react';

import { BackLink } from '@/components/back-link';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import type { Warehouse } from '@/types';

function WarehouseOption({ label, icon: Icon, href }: { label: string; icon: ComponentType<{ className?: string }>; href: string }) {
    return (
        <Card
            className="flex cursor-pointer flex-col items-center justify-center gap-2 p-6 text-center transition-colors hover:bg-accent sm:gap-4 sm:p-16"
            onClick={() => router.visit(href)}
        >
            <Icon className="size-10 text-muted-foreground sm:size-16" />
            <span className="text-sm font-semibold sm:text-xl">{label}</span>
        </Card>
    );
}

export default function Index({ warehouses, selectedWarehouseId }: { warehouses: Warehouse[]; selectedWarehouseId: number | null }) {
    const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);

    function selectWarehouse(warehouseId: string) {
        router.get(route('terminal.warehouse'), { warehouse_id: warehouseId }, { preserveState: true, preserveScroll: true, replace: true });
    }

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.index')} />
                    <h1 className="text-lg font-semibold">Warehouse Terminal</h1>
                </>
            }
        >
            <Head title="Warehouse Terminal" />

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
                <div className="grid grid-cols-2 gap-3 sm:gap-6">
                    <WarehouseOption
                        label="Bag"
                        icon={PackageIcon}
                        href={route('terminal.warehouse.bags.index', { warehouse_id: selectedWarehouseId })}
                    />
                    {selectedWarehouse?.handles_first_mile && (
                        <WarehouseOption
                            label="Unload"
                            icon={TruckIcon}
                            href={route('terminal.warehouse.unload', { warehouse_id: selectedWarehouseId })}
                        />
                    )}
                    {selectedWarehouse?.handles_first_mile && (
                        <WarehouseOption
                            label="Shipment"
                            icon={PackageSearchIcon}
                            href={route('terminal.shipments.index', { warehouse_id: selectedWarehouseId })}
                        />
                    )}
                    {selectedWarehouse?.handles_last_mile && (
                        <WarehouseOption
                            label="Sorting"
                            icon={Layers3Icon}
                            href={route('terminal.warehouse.sorting', { warehouse_id: selectedWarehouseId })}
                        />
                    )}
                    <WarehouseOption label="Check Status" icon={SearchCheckIcon} href={route('terminal.warehouse.check-status')} />
                </div>
            )}
        </AppLayout>
    );
}
