import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { BackLink } from '@/components/back-link';
import { MobileActionBar } from '@/components/mobile-action-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { BagMileType, PackageType, Pudo, Warehouse } from '@/types';

const mileTypeLabels: Record<BagMileType, string> = {
    first_mile: 'First Mile',
    last_mile: 'Last Mile',
};

export default function BagCreate({ warehouse, types, pudos }: { warehouse: Warehouse; types: PackageType[]; pudos: Pudo[] }) {
    const availableMileTypes: BagMileType[] = [
        ...(warehouse.handles_first_mile ? (['first_mile'] as const) : []),
        ...(warehouse.handles_last_mile ? (['last_mile'] as const) : []),
    ];
    const mileTypeChoices = availableMileTypes.map((value) => ({ value, label: mileTypeLabels[value] }));

    const { data, setData, post, processing, errors } = useForm({
        warehouse_id: warehouse.id,
        mile_type: (availableMileTypes.length === 1 ? availableMileTypes[0] : '') as BagMileType | '',
        type: '' as PackageType | '',
        pudo_id: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('terminal.warehouse.bags.store'));
    };

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse.bags.index', { warehouse_id: warehouse.id })} />
                    <h1 className="text-lg font-semibold">New bag</h1>
                </>
            }
        >
            <Head title="New bag" />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label>Mile type</Label>
                            {mileTypeChoices.length > 1 ? (
                                <Select
                                    value={data.mile_type || null}
                                    onValueChange={(value) => setData('mile_type', (value as BagMileType) ?? '')}
                                    items={mileTypeChoices}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a mile type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mileTypeChoices.map((mileType) => (
                                            <SelectItem key={mileType.value} value={mileType.value}>
                                                {mileType.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <div>
                                    <Badge variant="secondary">{data.mile_type ? mileTypeLabels[data.mile_type] : 'None available'}</Badge>
                                </div>
                            )}
                            {errors.mile_type && <p className="text-sm text-destructive">{errors.mile_type}</p>}
                        </div>
                        {data.mile_type === 'first_mile' && (
                            <div className="flex flex-col gap-2">
                                <Label>Package type</Label>
                                <Select
                                    value={data.type || null}
                                    onValueChange={(value) => setData('type', (value as PackageType) ?? '')}
                                    items={types.map((type) => ({ value: type, label: titleCase(type) }))}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a package type" />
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
                        )}
                        {data.mile_type === 'last_mile' && (
                            <div className="flex flex-col gap-2">
                                <Label>Pudo</Label>
                                <Select
                                    value={data.pudo_id || null}
                                    onValueChange={(value) => setData('pudo_id', (value as string) ?? '')}
                                    items={pudos.map((pudo) => ({ value: String(pudo.id), label: pudo.title }))}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a pudo" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {pudos.map((pudo) => (
                                            <SelectItem key={pudo.id} value={String(pudo.id)}>
                                                {pudo.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.pudo_id && <p className="text-sm text-destructive">{errors.pudo_id}</p>}
                            </div>
                        )}
                        <MobileActionBar>
                            <Button type="submit" className="w-full" disabled={processing || !data.mile_type}>
                                Create &amp; enter bag
                            </Button>
                        </MobileActionBar>
                    </form>
                </CardContent>
            </Card>

            <div className="h-20 md:hidden" aria-hidden />
        </AppLayout>
    );
}
