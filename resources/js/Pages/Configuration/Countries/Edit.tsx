import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLayout } from '@/layouts/app-layout';
import type { Country } from '@/types';

export default function Edit({ country }: { country: Country }) {
    const { data, setData, put, processing, errors } = useForm({
        name: country.name,
        code: country.code,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('configuration.countries.update', country.id));
    };

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Edit country</h1>}>
            <Head title={`Edit ${country.name}`} />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="code">Code</Label>
                            <Input id="code" value={data.code} onChange={(e) => setData('code', e.target.value)} />
                            {errors.code && <p className="text-sm text-destructive">{errors.code}</p>}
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
