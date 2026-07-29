import { Head, router, useForm } from '@inertiajs/react';
import { WarehouseIcon } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useRef } from 'react';

import { BackLink } from '@/components/back-link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Package, Warehouse } from '@/types';

export default function Sorting({
    warehouses,
    selectedWarehouseId,
    packages,
}: {
    warehouses: Warehouse[];
    selectedWarehouseId: number | null;
    packages: Package[];
}) {
    const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);
    const inputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset, transform } = useForm({ tracking_number: '' });

    function selectWarehouse(warehouseId: string) {
        router.get(
            route('terminal.warehouse.sorting'),
            { warehouse_id: warehouseId },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        transform((data) => ({ ...data, warehouse_id: selectedWarehouseId }));
        post(route('terminal.warehouse.sorting.packages.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset('tracking_number');
                inputRef.current?.focus();
            },
        });
    };

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse', { warehouse_id: selectedWarehouseId })} />
                    <h1 className="text-lg font-semibold">Sorting</h1>
                </>
            }
        >
            <Head title="Sorting" />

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
                    <CardContent className="py-8 text-center text-muted-foreground">You have no assigned last-mile warehouses.</CardContent>
                </Card>
            ) : (
                <>
                    <Card>
                        <CardContent>
                            <form className="flex flex-col gap-2" onSubmit={submit}>
                                <Input
                                    ref={inputRef}
                                    autoFocus
                                    placeholder="Scan or type tracking number, then press Enter..."
                                    value={data.tracking_number}
                                    onChange={(e) => setData('tracking_number', e.target.value)}
                                    disabled={processing}
                                />
                                {errors.tracking_number && <p className="text-sm text-destructive">{errors.tracking_number}</p>}
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Packages in sorting</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tracking #</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Delivery type</TableHead>
                                        <TableHead>Pudo shelf</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {packages.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                                                No packages in sorting yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {packages.map((pkg) => (
                                        <TableRow key={pkg.id}>
                                            <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                                            <TableCell>{titleCase(pkg.type)}</TableCell>
                                            <TableCell>{titleCase(pkg.delivery_type)}</TableCell>
                                            <TableCell>{pkg.pudo_shelf ?? '—'}</TableCell>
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
