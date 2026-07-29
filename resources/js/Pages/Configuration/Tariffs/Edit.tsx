import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { PackageDeliveryType, PackageType, Tariff, TariffCalculationType, Warehouse } from '@/types';

export default function Edit({
    tariff,
    warehouses,
    types,
    deliveryTypes,
    calculationTypes,
}: {
    tariff: Tariff;
    warehouses: Warehouse[];
    types: PackageType[];
    deliveryTypes: PackageDeliveryType[];
    calculationTypes: TariffCalculationType[];
}) {
    const { data, setData, put, processing, errors } = useForm({
        type: tariff.type,
        delivery_type: tariff.delivery_type,
        origin_warehouse_id: String(tariff.origin_warehouse_id),
        destination_warehouse_id: String(tariff.destination_warehouse_id),
        calculation_type: tariff.calculation_type,
        from_kg: tariff.from_kg,
        to_kg: tariff.to_kg,
        price: tariff.price,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('configuration.tariffs.update', tariff.id));
    };

    function toggleType(type: PackageType, checked: boolean) {
        setData('type', checked ? [...data.type, type] : data.type.filter((t) => t !== type));
    }

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Edit tariff</h1>}>
            <Head title="Edit tariff" />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label>Package types</Label>
                            <div className="flex flex-col gap-2">
                                {types.map((type) => (
                                    <label key={type} className="flex items-center gap-2 text-sm">
                                        <Checkbox checked={data.type.includes(type)} onCheckedChange={(checked) => toggleType(type, checked === true)} />
                                        {titleCase(type)}
                                    </label>
                                ))}
                            </div>
                            {errors.type && <p className="text-sm text-destructive">{errors.type}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Delivery type</Label>
                            <Select
                                value={data.delivery_type || null}
                                onValueChange={(value) => setData('delivery_type', (value as PackageDeliveryType) ?? '')}
                                items={deliveryTypes.map((type) => ({ value: type, label: titleCase(type) }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a delivery type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {deliveryTypes.map((type) => (
                                        <SelectItem key={type} value={type}>
                                            {titleCase(type)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.delivery_type && <p className="text-sm text-destructive">{errors.delivery_type}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Origin warehouse</Label>
                            <Select
                                value={data.origin_warehouse_id || null}
                                onValueChange={(value) => setData('origin_warehouse_id', (value as string) ?? '')}
                                items={warehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select an origin warehouse" />
                                </SelectTrigger>
                                <SelectContent>
                                    {warehouses.map((warehouse) => (
                                        <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                                            {warehouse.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.origin_warehouse_id && <p className="text-sm text-destructive">{errors.origin_warehouse_id}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Destination warehouse</Label>
                            <Select
                                value={data.destination_warehouse_id || null}
                                onValueChange={(value) => setData('destination_warehouse_id', (value as string) ?? '')}
                                items={warehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a destination warehouse" />
                                </SelectTrigger>
                                <SelectContent>
                                    {warehouses.map((warehouse) => (
                                        <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                                            {warehouse.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.destination_warehouse_id && <p className="text-sm text-destructive">{errors.destination_warehouse_id}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Calculation type</Label>
                            <Select
                                value={data.calculation_type || null}
                                onValueChange={(value) => setData('calculation_type', (value as TariffCalculationType) ?? '')}
                                items={calculationTypes.map((type) => ({ value: type, label: titleCase(type) }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a calculation type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {calculationTypes.map((type) => (
                                        <SelectItem key={type} value={type}>
                                            {titleCase(type)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.calculation_type && <p className="text-sm text-destructive">{errors.calculation_type}</p>}
                        </div>
                        <div className="flex gap-4">
                            <div className="flex flex-1 flex-col gap-2">
                                <Label htmlFor="from_kg">From (kg)</Label>
                                <Input
                                    id="from_kg"
                                    type="number"
                                    step="0.01"
                                    value={data.from_kg}
                                    onChange={(e) => setData('from_kg', e.target.value)}
                                />
                                {errors.from_kg && <p className="text-sm text-destructive">{errors.from_kg}</p>}
                            </div>
                            <div className="flex flex-1 flex-col gap-2">
                                <Label htmlFor="to_kg">To (kg)</Label>
                                <Input id="to_kg" type="number" step="0.01" value={data.to_kg} onChange={(e) => setData('to_kg', e.target.value)} />
                                {errors.to_kg && <p className="text-sm text-destructive">{errors.to_kg}</p>}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="price">Price</Label>
                            <Input id="price" type="number" step="0.01" value={data.price} onChange={(e) => setData('price', e.target.value)} />
                            {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
                        </div>
                        <Button type="submit" disabled={processing}>
                            Save
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
