import { Head, router, useForm, usePage } from '@inertiajs/react';
import { WarehouseIcon, XIcon } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useRef, useState } from 'react';

import { BackLink } from '@/components/back-link';
import { PackageStatusBadge } from '@/components/package-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type UserSummary, UserPicker } from '@/components/user-picker';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Currency, Customer, Package, PackageDeliveryType, PackageType, PageProps, Pudo, Store, Warehouse } from '@/types';

interface LookupPackage {
    id: number;
    tracking_number: string;
    type: PackageType;
    delivery_type: PackageDeliveryType;
}

type LookupState =
    | { phase: 'idle' }
    | { phase: 'loading' }
    | { phase: 'found'; package: LookupPackage }
    | { phase: 'error'; message: string };

export default function Unload({
    warehouses,
    selectedWarehouseId,
    packages,
    customers,
    stores,
    pudos,
    types,
    deliveryTypes,
    currencies,
}: {
    warehouses: Warehouse[];
    selectedWarehouseId: number | null;
    packages: Package[];
    customers: Customer[];
    stores: Store[];
    pudos: Pudo[];
    types: PackageType[];
    deliveryTypes: PackageDeliveryType[];
    currencies: Currency[];
}) {
    const { allWarehouses } = usePage<PageProps>().props;
    const selectedWarehouse = warehouses.find((warehouse) => warehouse.id === selectedWarehouseId);
    const destinationWarehouses = allWarehouses.filter((warehouse) => warehouse.id !== selectedWarehouseId);

    const [trackingNumber, setTrackingNumber] = useState('');
    const [lookup, setLookup] = useState<LookupState>({ phase: 'idle' });
    const [createOpen, setCreateOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);
    const [availableStores, setAvailableStores] = useState(stores);
    const [storeDialogOpen, setStoreDialogOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    function selectWarehouse(warehouseId: string) {
        router.get(
            route('terminal.warehouse.unload'),
            { warehouse_id: warehouseId },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    const acceptForm = useForm({
        package_id: '' as number | '',
        warehouse_id: selectedWarehouseId,
        weight: '',
        width: '',
        height: '',
        length: '',
    });

    const createForm = useForm({
        warehouse_id: selectedWarehouseId,
        user_id: '' as number | '',
        customer_id: '',
        delivery_type: '' as PackageDeliveryType | '',
        pudo_id: '',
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

    const storeForm = useForm({ name: '' });

    function resetScan() {
        setTrackingNumber('');
        setLookup({ phase: 'idle' });
        acceptForm.reset();
        inputRef.current?.focus();
    }

    function openLabelFromLatest(page: { props: Record<string, unknown> }) {
        const latest = (page.props.packages as Package[] | undefined)?.[0];
        if (latest) {
            window.open(route('packages.label', latest.id), '_blank');
        }
    }

    const submitLookup: FormEventHandler = (e) => {
        e.preventDefault();
        const value = trackingNumber.trim();
        if (value === '' || !selectedWarehouseId) {
            return;
        }

        setLookup({ phase: 'loading' });
        fetch(route('terminal.warehouse.unload.lookup', { tracking_number: value, warehouse_id: selectedWarehouseId }))
            .then((response) => response.json())
            .then((data: { status: string; package?: LookupPackage; message?: string }) => {
                if (data.status === 'found' && data.package) {
                    setLookup({ phase: 'found', package: data.package });
                    acceptForm.setData('package_id', data.package.id);
                } else if (data.status === 'not_found') {
                    setLookup({ phase: 'idle' });
                    setSelectedUser(null);
                    createForm.setData('ref_tracking_number_1', value);
                    setCreateOpen(true);
                } else {
                    setLookup({ phase: 'error', message: data.message ?? 'Something went wrong.' });
                }
            });
    };

    const submitAccept: FormEventHandler = (e) => {
        e.preventDefault();
        acceptForm.post(route('terminal.warehouse.unload.accept'), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                openLabelFromLatest(page);
                resetScan();
            },
        });
    };

    function closeCreateDialog(open: boolean) {
        setCreateOpen(open);
        if (!open) {
            createForm.reset();
            setSelectedUser(null);
            resetScan();
        }
    }

    const submitCreate: FormEventHandler = (e) => {
        e.preventDefault();
        createForm.post(route('terminal.warehouse.unload.packages.store'), {
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                openLabelFromLatest(page);
                setCreateOpen(false);
                createForm.reset();
                setSelectedUser(null);
                resetScan();
            },
        });
    };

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
                    createForm.setData('store_id', String(created.id));
                }
                storeForm.reset();
                setStoreDialogOpen(false);
            },
        });
    };

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse', { warehouse_id: selectedWarehouseId })} />
                    <h1 className="text-lg font-semibold">Unload</h1>
                </>
            }
        >
            <Head title="Unload" />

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
                    <CardContent className="py-8 text-center text-muted-foreground">You have no assigned first-mile warehouses.</CardContent>
                </Card>
            ) : (
                <>
                    <Card>
                        <CardContent className="flex flex-col gap-4">
                            <form className="flex flex-col gap-2" onSubmit={submitLookup}>
                                <Input
                                    ref={inputRef}
                                    autoFocus
                                    placeholder="Scan or type tracking number, then press Enter..."
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                    disabled={lookup.phase === 'loading' || lookup.phase === 'found'}
                                />
                            </form>

                            {lookup.phase === 'error' && <p className="text-sm text-destructive">{lookup.message}</p>}

                            {lookup.phase === 'found' && (
                                <form className="flex flex-col gap-4 rounded-lg border p-4" onSubmit={submitAccept}>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">{lookup.package.tracking_number}</span>
                                            <Badge variant="secondary">{titleCase(lookup.package.type)}</Badge>
                                            <Badge variant="secondary">{titleCase(lookup.package.delivery_type)}</Badge>
                                        </div>
                                        <Button type="button" variant="ghost" size="sm" onClick={resetScan}>
                                            <XIcon />
                                            Cancel
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="accept_weight">Weight (kg)</Label>
                                            <Input
                                                id="accept_weight"
                                                type="number"
                                                step="0.01"
                                                autoFocus
                                                value={acceptForm.data.weight}
                                                onChange={(e) => acceptForm.setData('weight', e.target.value)}
                                            />
                                            {acceptForm.errors.weight && (
                                                <p className="text-sm text-destructive">{acceptForm.errors.weight}</p>
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="accept_width">Width</Label>
                                            <Input
                                                id="accept_width"
                                                type="number"
                                                step="0.01"
                                                value={acceptForm.data.width}
                                                onChange={(e) => acceptForm.setData('width', e.target.value)}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="accept_height">Height</Label>
                                            <Input
                                                id="accept_height"
                                                type="number"
                                                step="0.01"
                                                value={acceptForm.data.height}
                                                onChange={(e) => acceptForm.setData('height', e.target.value)}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Label htmlFor="accept_length">Length</Label>
                                            <Input
                                                id="accept_length"
                                                type="number"
                                                step="0.01"
                                                value={acceptForm.data.length}
                                                onChange={(e) => acceptForm.setData('length', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {acceptForm.errors.package_id && (
                                        <p className="text-sm text-destructive">{acceptForm.errors.package_id}</p>
                                    )}

                                    <Button type="submit" disabled={acceptForm.processing || !acceptForm.data.weight}>
                                        Accept &amp; print label
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Recently accepted</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tracking #</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Delivery type</TableHead>
                                        <TableHead className="text-right">Weight</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {packages.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                                                No packages accepted yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {packages.map((pkg) => (
                                        <TableRow key={pkg.id}>
                                            <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                                            <TableCell>{titleCase(pkg.type)}</TableCell>
                                            <TableCell>{titleCase(pkg.delivery_type)}</TableCell>
                                            <TableCell className="text-right">{pkg.weight ? `${pkg.weight} kg` : '—'}</TableCell>
                                            <TableCell>
                                                <PackageStatusBadge status={pkg.status} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </>
            )}

            <Dialog open={createOpen} onOpenChange={closeCreateDialog}>
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Package not found — create it</DialogTitle>
                    </DialogHeader>
                    <form className="flex flex-col gap-4" onSubmit={submitCreate}>
                        <div className="flex flex-col gap-2">
                            <Label>Customer</Label>
                            <UserPicker
                                selected={selectedUser}
                                onSelect={(user) => {
                                    setSelectedUser(user);
                                    createForm.setData('user_id', user?.id ?? '');
                                }}
                            />
                            {createForm.errors.user_id && <p className="text-sm text-destructive">{createForm.errors.user_id}</p>}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label>Customer account</Label>
                            <Select
                                value={createForm.data.customer_id || null}
                                onValueChange={(value) => createForm.setData('customer_id', (value as string) ?? '')}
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
                            {createForm.errors.customer_id && (
                                <p className="text-sm text-destructive">{createForm.errors.customer_id}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label>Delivery type</Label>
                                <Select
                                    value={createForm.data.delivery_type || null}
                                    onValueChange={(value) => createForm.setData('delivery_type', (value as PackageDeliveryType) ?? '')}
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
                                {createForm.errors.delivery_type && (
                                    <p className="text-sm text-destructive">{createForm.errors.delivery_type}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label>Type</Label>
                                <Select
                                    value={createForm.data.type || null}
                                    onValueChange={(value) => createForm.setData('type', (value as PackageType) ?? '')}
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
                                {createForm.errors.type && <p className="text-sm text-destructive">{createForm.errors.type}</p>}
                            </div>
                        </div>

                        {createForm.data.delivery_type === 'pudo_delivery' && (
                            <div className="flex flex-col gap-2">
                                <Label>Pudo</Label>
                                <Select
                                    value={createForm.data.pudo_id || null}
                                    onValueChange={(value) => createForm.setData('pudo_id', (value as string) ?? '')}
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
                                {createForm.errors.pudo_id && <p className="text-sm text-destructive">{createForm.errors.pudo_id}</p>}
                            </div>
                        )}

                        <div className="flex flex-col gap-2">
                            <Label>Destination warehouse</Label>
                            <Select
                                value={createForm.data.destination_warehouse_id || null}
                                onValueChange={(value) => createForm.setData('destination_warehouse_id', (value as string) ?? '')}
                                items={destinationWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select destination" />
                                </SelectTrigger>
                                <SelectContent>
                                    {destinationWarehouses.map((warehouse) => (
                                        <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                                            {warehouse.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {createForm.errors.destination_warehouse_id && (
                                <p className="text-sm text-destructive">{createForm.errors.destination_warehouse_id}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="unload_price">Declared value</Label>
                                <Input
                                    id="unload_price"
                                    type="number"
                                    step="0.01"
                                    value={createForm.data.price}
                                    onChange={(e) => createForm.setData('price', e.target.value)}
                                />
                                {createForm.errors.price && <p className="text-sm text-destructive">{createForm.errors.price}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label>Currency</Label>
                                <Select
                                    value={createForm.data.currency || null}
                                    onValueChange={(value) => createForm.setData('currency', (value as Currency) ?? '')}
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
                                {createForm.errors.currency && <p className="text-sm text-destructive">{createForm.errors.currency}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-4 gap-4">
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="unload_weight">Weight (kg)</Label>
                                <Input
                                    id="unload_weight"
                                    type="number"
                                    step="0.01"
                                    value={createForm.data.weight}
                                    onChange={(e) => createForm.setData('weight', e.target.value)}
                                />
                                {createForm.errors.weight && <p className="text-sm text-destructive">{createForm.errors.weight}</p>}
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="unload_width">Width</Label>
                                <Input
                                    id="unload_width"
                                    type="number"
                                    step="0.01"
                                    value={createForm.data.width}
                                    onChange={(e) => createForm.setData('width', e.target.value)}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="unload_height">Height</Label>
                                <Input
                                    id="unload_height"
                                    type="number"
                                    step="0.01"
                                    value={createForm.data.height}
                                    onChange={(e) => createForm.setData('height', e.target.value)}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="unload_length">Length</Label>
                                <Input
                                    id="unload_length"
                                    type="number"
                                    step="0.01"
                                    value={createForm.data.length}
                                    onChange={(e) => createForm.setData('length', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <Label>Store</Label>
                                <Button type="button" variant="ghost" size="sm" onClick={() => setStoreDialogOpen(true)}>
                                    New store
                                </Button>
                                <Dialog open={storeDialogOpen} onOpenChange={setStoreDialogOpen}>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>New store</DialogTitle>
                                        </DialogHeader>
                                        <form className="flex flex-col gap-4" onSubmit={submitNewStore}>
                                            <div className="flex flex-col gap-2">
                                                <Label htmlFor="unload_store_name">Name</Label>
                                                <Input
                                                    id="unload_store_name"
                                                    autoFocus
                                                    value={storeForm.data.name}
                                                    onChange={(e) => storeForm.setData('name', e.target.value)}
                                                />
                                                {storeForm.errors.name && (
                                                    <p className="text-sm text-destructive">{storeForm.errors.name}</p>
                                                )}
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
                                value={createForm.data.store_id || null}
                                onValueChange={(value) => createForm.setData('store_id', (value as string) ?? '')}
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
                            {createForm.errors.store_id && <p className="text-sm text-destructive">{createForm.errors.store_id}</p>}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="unload_ref_tracking_number_1">Cargo tracking number</Label>
                            <Input
                                id="unload_ref_tracking_number_1"
                                value={createForm.data.ref_tracking_number_1}
                                onChange={(e) => createForm.setData('ref_tracking_number_1', e.target.value)}
                            />
                            {createForm.errors.ref_tracking_number_1 && (
                                <p className="text-sm text-destructive">{createForm.errors.ref_tracking_number_1}</p>
                            )}
                        </div>

                        <DialogFooter>
                            <Button type="submit" disabled={createForm.processing || !createForm.data.user_id}>
                                Create, accept &amp; print label
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
