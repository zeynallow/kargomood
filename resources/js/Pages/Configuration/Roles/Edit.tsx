import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLayout } from '@/layouts/app-layout';
import type { Role } from '@/types';

export default function Edit({ role }: { role: Role }) {
    const { data, setData, put, processing, errors } = useForm({
        name: role.name,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('configuration.roles.update', role.id));
    };

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Edit role</h1>}>
            <Head title={`Edit ${role.name}`} />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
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
