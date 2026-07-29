import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { BackLink } from '@/components/back-link';
import { MobileActionBar } from '@/components/mobile-action-bar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { PackageType, Warehouse } from '@/types';

export default function Create({
    warehouseId,
    types,
    destinationWarehouses,
}: {
    warehouseId: number;
    types: PackageType[];
    destinationWarehouses: Warehouse[];
}) {
    const { data, setData, post, processing, errors } = useForm({
        warehouse_id: warehouseId,
        type: '' as PackageType | '',
        destination_warehouse_id: '',
        awb_number: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('terminal.shipments.store'));
    };

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.shipments.index', { warehouse_id: warehouseId })} />
                    <h1 className="text-lg font-semibold">New shipment</h1>
                </>
            }
        >
            <Head title="New shipment" />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label>Type</Label>
                            <Select
                                value={data.type || null}
                                onValueChange={(value) => setData('type', (value as PackageType) ?? '')}
                                items={types.map((type) => ({ value: type, label: titleCase(type) }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {types.map((type) => (
                                        <SelectItem key={type} value={type}>
                                            {titleCase(type)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.type && <p className="text-sm text-destructive">{errors.type}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Destination warehouse</Label>
                            <Select
                                value={data.destination_warehouse_id || null}
                                onValueChange={(value) => setData('destination_warehouse_id', (value as string) ?? '')}
                                items={destinationWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a destination warehouse" />
                                </SelectTrigger>
                                <SelectContent>
                                    {destinationWarehouses.map((warehouse) => (
                                        <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                                            {warehouse.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.destination_warehouse_id && (
                                <p className="text-sm text-destructive">{errors.destination_warehouse_id}</p>
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="awb_number">AWB number</Label>
                            <Input id="awb_number" value={data.awb_number} onChange={(e) => setData('awb_number', e.target.value)} />
                            {errors.awb_number && <p className="text-sm text-destructive">{errors.awb_number}</p>}
                        </div>
                        <MobileActionBar>
                            <Button type="submit" className="w-full" disabled={processing}>
                                Create &amp; enter shipment
                            </Button>
                        </MobileActionBar>
                    </form>
                </CardContent>
            </Card>

            <div className="h-20 md:hidden" aria-hidden />
        </AppLayout>
    );
}
