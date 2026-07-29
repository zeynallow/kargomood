import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLayout } from '@/layouts/app-layout';
import type { Pudo, Role, Staff, Warehouse } from '@/types';

export default function Edit({
    staffMember,
    roles,
    warehouses,
    pudos,
}: {
    staffMember: Staff;
    roles: Role[];
    warehouses: Warehouse[];
    pudos: Pudo[];
}) {
    const { data, setData, put, processing, errors } = useForm({
        name: staffMember.name,
        email: staffMember.email,
        password: '',
        roles: (staffMember.roles ?? []).map((role) => role.id) as number[],
        warehouses: (staffMember.warehouses ?? []).map((warehouse) => warehouse.id) as number[],
        pudos: (staffMember.pudos ?? []).map((pudo) => pudo.id) as number[],
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('configuration.staff.update', staffMember.id));
    };

    function toggleRole(roleId: number, checked: boolean) {
        setData('roles', checked ? [...data.roles, roleId] : data.roles.filter((id) => id !== roleId));
    }

    function toggleWarehouse(warehouseId: number, checked: boolean) {
        setData('warehouses', checked ? [...data.warehouses, warehouseId] : data.warehouses.filter((id) => id !== warehouseId));
    }

    function togglePudo(pudoId: number, checked: boolean) {
        setData('pudos', checked ? [...data.pudos, pudoId] : data.pudos.filter((id) => id !== pudoId));
    }

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Edit staff</h1>}>
            <Head title={`Edit ${staffMember.name}`} />

            <Card className="max-w-lg">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="password">New password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="Leave blank to keep current password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                            />
                            {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Roles</Label>
                            <div className="flex flex-col gap-2">
                                {roles.map((role) => (
                                    <label key={role.id} className="flex items-center gap-2 text-sm">
                                        <Checkbox
                                            checked={data.roles.includes(role.id)}
                                            onCheckedChange={(checked) => toggleRole(role.id, checked === true)}
                                        />
                                        {role.name}
                                    </label>
                                ))}
                                {roles.length === 0 && <p className="text-sm text-muted-foreground">No roles created yet.</p>}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Warehouses</Label>
                            <div className="flex flex-col gap-2">
                                {warehouses.map((warehouse) => (
                                    <label key={warehouse.id} className="flex items-center gap-2 text-sm">
                                        <Checkbox
                                            checked={data.warehouses.includes(warehouse.id)}
                                            onCheckedChange={(checked) => toggleWarehouse(warehouse.id, checked === true)}
                                        />
                                        {warehouse.name}
                                    </label>
                                ))}
                                {warehouses.length === 0 && <p className="text-sm text-muted-foreground">No warehouses created yet.</p>}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label>Pudos</Label>
                            <div className="flex flex-col gap-2">
                                {pudos.map((pudo) => (
                                    <label key={pudo.id} className="flex items-center gap-2 text-sm">
                                        <Checkbox
                                            checked={data.pudos.includes(pudo.id)}
                                            onCheckedChange={(checked) => togglePudo(pudo.id, checked === true)}
                                        />
                                        {pudo.title}
                                    </label>
                                ))}
                                {pudos.length === 0 && <p className="text-sm text-muted-foreground">No pudos created yet.</p>}
                            </div>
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
