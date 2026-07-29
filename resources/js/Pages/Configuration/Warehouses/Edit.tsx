import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import type { Country, Warehouse } from '@/types';

export default function Edit({ warehouse, countries }: { warehouse: Warehouse; countries: Country[] }) {
    const { data, setData, put, processing, errors } = useForm({
        name: warehouse.name,
        country_id: String(warehouse.country_id),
        handles_first_mile: warehouse.handles_first_mile,
        handles_last_mile: warehouse.handles_last_mile,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('configuration.warehouses.update', warehouse.id));
    };

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Edit warehouse</h1>}>
            <Head title={`Edit ${warehouse.name}`} />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Country</Label>
                            <Select
                                value={data.country_id || null}
                                onValueChange={(value) => setData('country_id', (value as string) ?? '')}
                                items={countries.map((country) => ({ value: String(country.id), label: country.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a country" />
                                </SelectTrigger>
                                <SelectContent>
                                    {countries.map((country) => (
                                        <SelectItem key={country.id} value={String(country.id)}>
                                            {country.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.country_id && <p className="text-sm text-destructive">{errors.country_id}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Mile types handled</Label>
                            <label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={data.handles_first_mile}
                                    onCheckedChange={(checked) => setData('handles_first_mile', checked === true)}
                                />
                                First mile
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={data.handles_last_mile}
                                    onCheckedChange={(checked) => setData('handles_last_mile', checked === true)}
                                />
                                Last mile
                            </label>
                            {errors.handles_first_mile && <p className="text-sm text-destructive">{errors.handles_first_mile}</p>}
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
