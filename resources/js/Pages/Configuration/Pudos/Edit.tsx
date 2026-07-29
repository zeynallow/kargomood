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
import type { Country, Pudo, PudoType } from '@/types';

export default function Edit({ pudo, countries, types }: { pudo: Pudo; countries: Country[]; types: PudoType[] }) {
    const { data, setData, put, processing, errors } = useForm({
        name: pudo.name,
        title: pudo.title,
        address: pudo.address,
        phone_number: pudo.phone_number ?? '',
        type: pudo.type,
        is_active: pudo.is_active,
        lat: pudo.lat ?? '',
        lng: pudo.lng ?? '',
        country_id: String(pudo.country_id),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('configuration.pudos.update', pudo.id));
    };

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Edit pudo</h1>}>
            <Head title={`Edit ${pudo.title}`} />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} />
                            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="address">Address</Label>
                            <Input id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                            {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="phone_number">Phone number</Label>
                            <Input id="phone_number" value={data.phone_number} onChange={(e) => setData('phone_number', e.target.value)} />
                            {errors.phone_number && <p className="text-sm text-destructive">{errors.phone_number}</p>}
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
                            <Label>Type</Label>
                            <Select
                                value={data.type || null}
                                onValueChange={(value) => setData('type', (value as PudoType) ?? '')}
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
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="lat">Latitude</Label>
                                <Input id="lat" value={data.lat} onChange={(e) => setData('lat', e.target.value)} />
                                {errors.lat && <p className="text-sm text-destructive">{errors.lat}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="lng">Longitude</Label>
                                <Input id="lng" value={data.lng} onChange={(e) => setData('lng', e.target.value)} />
                                {errors.lng && <p className="text-sm text-destructive">{errors.lng}</p>}
                            </div>
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <Checkbox checked={data.is_active} onCheckedChange={(checked) => setData('is_active', checked === true)} />
                            Active
                        </label>
                        <Button type="submit" disabled={processing}>
                            Save
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
