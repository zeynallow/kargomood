import { Head, useForm, usePage } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Currency, Customer, PackageDeliveryType, PackageType, PageProps, Pudo, Store } from '@/types';

interface UserSummary {
    id: number;
    name: string;
    email: string;
    code: string | null;
    phone_number: string | null;
    pin: string | null;
}

function UserPicker({ selected, onSelect }: { selected: UserSummary | null; onSelect: (user: UserSummary | null) => void }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<UserSummary[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (query.trim() === '') {
            setResults([]);
            return;
        }

        setLoading(true);
        const timeout = setTimeout(() => {
            fetch(route('users.search', { q: query }))
                .then((response) => response.json())
                .then((users: UserSummary[]) => setResults(users))
                .finally(() => setLoading(false));
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    if (selected) {
        return (
            <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <div>
                    <p className="text-sm font-medium">{selected.name}</p>
                    <p className="text-xs text-muted-foreground">
                        {[selected.code, selected.pin, selected.phone_number].filter(Boolean).join(' · ') || '—'}
                    </p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => onSelect(null)}>
                    Change
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <Input placeholder="Search by name, PIN, code or phone..." value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
            {loading && <p className="text-xs text-muted-foreground">Searching...</p>}
            {!loading && results.length > 0 && (
                <div className="flex flex-col gap-1 rounded-lg border p-1">
                    {results.map((user) => (
                        <button
                            type="button"
                            key={user.id}
                            className="flex flex-col items-start rounded-md px-2 py-1.5 text-left hover:bg-accent"
                            onClick={() => onSelect(user)}
                        >
                            <span className="text-sm font-medium">{user.name}</span>
                            <span className="text-xs text-muted-foreground">
                                {[user.code, user.pin, user.phone_number].filter(Boolean).join(' · ') || user.email}
                            </span>
                        </button>
                    ))}
                </div>
            )}
            {!loading && query.trim() !== '' && results.length === 0 && (
                <p className="text-xs text-muted-foreground">No matching users.</p>
            )}
        </div>
    );
}

export default function Create({
    customers,
    stores,
    pudos,
    types,
    deliveryTypes,
    currencies,
}: {
    customers: Customer[];
    stores: Store[];
    pudos: Pudo[];
    types: PackageType[];
    deliveryTypes: PackageDeliveryType[];
    currencies: Currency[];
}) {
    const { allWarehouses } = usePage<PageProps>().props;

    const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);
    const [storeDialogOpen, setStoreDialogOpen] = useState(false);
    const [availableStores, setAvailableStores] = useState(stores);

    const { data, setData, post, processing, errors } = useForm({
        user_id: '' as number | '',
        customer_id: '',
        delivery_type: '' as PackageDeliveryType | '',
        pudo_id: '',
        origin_warehouse_id: '',
        destination_warehouse_id: '',
        type: '' as PackageType | '',
        price: '',
        currency: '' as Currency | '',
        weight: '',
        width: '',
        height: '',
        length: '',
        store_id: '',
        ref_tracking_number_1: '',
    });

    function selectUser(user: UserSummary | null) {
        setSelectedUser(user);
        setData('user_id', user?.id ?? '');
    }

    const storeForm = useForm({ name: '' });

    const submitNewStore: FormEventHandler = (e) => {
        e.preventDefault();
        storeForm.post(route('stores.store'), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const refreshed = (page.props.stores as Store[] | undefined) ?? [];
                setAvailableStores(refreshed);
                const created = refreshed.find((store) => store.name === storeForm.data.name);
                if (created) {
                    setData('store_id', String(created.id));
                }
                storeForm.reset();
                setStoreDialogOpen(false);
            },
        });
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('packages.store'));
    };

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">New package</h1>}>
            <Head title="New package" />

            <Card className="max-w-2xl">
                <CardContent>
                    <form className="flex flex-col gap-4" onSubmit={submit}>
                        <div className="flex flex-col gap-2">
                            <Label>Customer</Label>
                            <UserPicker selected={selectedUser} onSelect={selectUser} />
                            {errors.user_id && <p className="text-sm text-destructive">{errors.user_id}</p>}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label>Customer account</Label>
                            <Select
                                value={data.customer_id || null}
                                onValueChange={(value) => setData('customer_id', (value as string) ?? '')}
                                items={customers.map((customer) => ({ value: String(customer.id), label: customer.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a customer account" />
                                </SelectTrigger>
                                <SelectContent>
                                    {customers.map((customer) => (
                                        <SelectItem key={customer.id} value={String(customer.id)}>
                                            {customer.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.customer_id && <p className="text-sm text-destructive">{errors.customer_id}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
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
                        </div>

                        {data.delivery_type === 'pudo_delivery' && (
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

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label>Origin warehouse</Label>
                                <Select
                                    value={data.origin_warehouse_id || null}
                                    onValueChange={(value) => setData('origin_warehouse_id', (value as string) ?? '')}
                                    items={allWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select origin" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {allWarehouses.map((warehouse) => (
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
                                    items={allWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select destination" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {allWarehouses.map((warehouse) => (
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
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="price">Declared value</Label>
                                <Input
                                    id="price"
                                    type="number"
                                    step="0.01"
                                    value={data.price}
                                    onChange={(e) => setData('price', e.target.value)}
                                />
                                {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label>Currency</Label>
                                <Select
                                    value={data.currency || null}
                                    onValueChange={(value) => setData('currency', (value as Currency) ?? '')}
                                    items={currencies.map((currency) => ({ value: currency, label: currency }))}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a currency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {currencies.map((currency) => (
                                            <SelectItem key={currency} value={currency}>
                                                {currency}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.currency && <p className="text-sm text-destructive">{errors.currency}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-4 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="weight">Weight (kg)</Label>
                                <Input
                                    id="weight"
                                    type="number"
                                    step="0.01"
                                    value={data.weight}
                                    onChange={(e) => setData('weight', e.target.value)}
                                />
                                {errors.weight && <p className="text-sm text-destructive">{errors.weight}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="width">Width</Label>
                                <Input
                                    id="width"
                                    type="number"
                                    step="0.01"
                                    value={data.width}
                                    onChange={(e) => setData('width', e.target.value)}
                                />
                                {errors.width && <p className="text-sm text-destructive">{errors.width}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="height">Height</Label>
                                <Input
                                    id="height"
                                    type="number"
                                    step="0.01"
                                    value={data.height}
                                    onChange={(e) => setData('height', e.target.value)}
                                />
                                {errors.height && <p className="text-sm text-destructive">{errors.height}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="length">Length</Label>
                                <Input
                                    id="length"
                                    type="number"
                                    step="0.01"
                                    value={data.length}
                                    onChange={(e) => setData('length', e.target.value)}
                                />
                                {errors.length && <p className="text-sm text-destructive">{errors.length}</p>}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <Label>Store</Label>
                                <Dialog open={storeDialogOpen} onOpenChange={setStoreDialogOpen}>
                                    <DialogTrigger render={<Button type="button" variant="ghost" size="sm" />}>
                                        <PlusIcon />
                                        New store
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>New store</DialogTitle>
                                        </DialogHeader>
                                        <form className="flex flex-col gap-4" onSubmit={submitNewStore}>
                                            <div className="flex flex-col gap-2">
                                                <Label htmlFor="store_name">Name</Label>
                                                <Input
                                                    id="store_name"
                                                    autoFocus
                                                    value={storeForm.data.name}
                                                    onChange={(e) => storeForm.setData('name', e.target.value)}
                                                />
                                                {storeForm.errors.name && <p className="text-sm text-destructive">{storeForm.errors.name}</p>}
                                            </div>
                                            <DialogFooter>
                                                <Button type="submit" disabled={storeForm.processing}>
                                                    Create
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </div>
                            <Select
                                value={data.store_id || null}
                                onValueChange={(value) => setData('store_id', (value as string) ?? '')}
                                items={availableStores.map((store) => ({ value: String(store.id), label: store.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a store (optional)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableStores.map((store) => (
                                        <SelectItem key={store.id} value={String(store.id)}>
                                            {store.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.store_id && <p className="text-sm text-destructive">{errors.store_id}</p>}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="ref_tracking_number_1">Cargo tracking number</Label>
                            <Input
                                id="ref_tracking_number_1"
                                value={data.ref_tracking_number_1}
                                onChange={(e) => setData('ref_tracking_number_1', e.target.value)}
                            />
                            {errors.ref_tracking_number_1 && <p className="text-sm text-destructive">{errors.ref_tracking_number_1}</p>}
                        </div>

                        <Button type="submit" disabled={processing || !data.user_id}>
                            Create package
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
