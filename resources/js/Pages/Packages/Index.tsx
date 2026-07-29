import { Head, Link, router, usePage } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { PackageStatusBadge } from '@/components/package-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Package, PackageDeliveryType, PackageStatus, PackageType, PageProps, PaginatedResponse } from '@/types';

interface Filters {
    warehouse_id?: string;
    scope?: 'origin' | 'destination' | 'both';
    status?: string;
    type?: string;
    delivery_type?: string;
    search?: string;
}

function FilterSelect({
    value,
    placeholder,
    options,
    onChange,
    className,
}: {
    value: string | null;
    placeholder: string;
    options: { value: string; label: string }[];
    onChange: (value: string | null) => void;
    className?: string;
}) {
    return (
        <Select value={value} onValueChange={(next) => onChange(next as string | null)} items={options}>
            <SelectTrigger className={className}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={null}>{placeholder}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export default function Index({
    packages,
    filters,
    statuses,
    types,
    deliveryTypes,
}: {
    packages: PaginatedResponse<Package>;
    filters: Filters;
    statuses: PackageStatus[];
    types: PackageType[];
    deliveryTypes: PackageDeliveryType[];
}) {
    const { allWarehouses } = usePage<PageProps>().props;
    const [search, setSearch] = useState(filters.search ?? '');

    function updateFilters(partial: Partial<Filters>) {
        router.get(
            route('packages.index'),
            { ...filters, ...partial },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (search !== (filters.search ?? '')) {
                updateFilters({ search: search || undefined });
            }
        }, 300);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const selectedWarehouse = allWarehouses.find((warehouse) => String(warehouse.id) === filters.warehouse_id);

    return (
        <AppLayout
            header={
                <>
                    <h1 className="min-w-0 flex-1 text-lg font-semibold">
                        Packages{selectedWarehouse ? ` — ${selectedWarehouse.name}` : ''}
                    </h1>
                    <Button size="sm" render={<Link href={route('packages.create')} />}>
                        <PlusIcon />
                        New package
                    </Button>
                </>
            }
        >
            <Head title="Packages" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            placeholder="Search tracking number..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full sm:w-56"
                        />

                        <FilterSelect
                            value={filters.warehouse_id ?? null}
                            placeholder="All warehouses"
                            options={allWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            onChange={(value) =>
                                updateFilters({
                                    warehouse_id: value ?? undefined,
                                    scope: value ? (filters.scope ?? 'both') : undefined,
                                })
                            }
                            className="w-full sm:w-44"
                        />

                        {filters.warehouse_id && (
                            <Select
                                value={filters.scope ?? 'both'}
                                onValueChange={(value) => updateFilters({ scope: value as Filters['scope'] })}
                                items={[
                                    { value: 'both', label: 'Origin or destination' },
                                    { value: 'origin', label: 'Origin only' },
                                    { value: 'destination', label: 'Destination only' },
                                ]}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="both">Origin or destination</SelectItem>
                                    <SelectItem value="origin">Origin only</SelectItem>
                                    <SelectItem value="destination">Destination only</SelectItem>
                                </SelectContent>
                            </Select>
                        )}

                        <FilterSelect
                            value={filters.status ?? null}
                            placeholder="All statuses"
                            options={statuses.map((status) => ({ value: status, label: titleCase(status) }))}
                            onChange={(value) => updateFilters({ status: value ?? undefined })}
                            className="w-full sm:w-40"
                        />

                        <FilterSelect
                            value={filters.type ?? null}
                            placeholder="All types"
                            options={types.map((type) => ({ value: type, label: titleCase(type) }))}
                            onChange={(value) => updateFilters({ type: value ?? undefined })}
                            className="w-full sm:w-40"
                        />

                        <FilterSelect
                            value={filters.delivery_type ?? null}
                            placeholder="All delivery types"
                            options={deliveryTypes.map((deliveryType) => ({ value: deliveryType, label: titleCase(deliveryType) }))}
                            onChange={(value) => updateFilters({ delivery_type: value ?? undefined })}
                            className="w-full sm:w-44"
                        />
                    </div>

                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tracking #</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Route</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Delivery</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {packages.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                            No packages found.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {packages.data.map((pkg) => (
                                    <TableRow
                                        key={pkg.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('packages.show', pkg.id))}
                                    >
                                        <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                                        <TableCell>{pkg.customer?.name}</TableCell>
                                        <TableCell>
                                            {pkg.origin_warehouse?.name} → {pkg.destination_warehouse?.name}
                                        </TableCell>
                                        <TableCell>
                                            <PackageStatusBadge status={pkg.status} />
                                        </TableCell>
                                        <TableCell>{titleCase(pkg.type)}</TableCell>
                                        <TableCell>{titleCase(pkg.delivery_type)}</TableCell>
                                        <TableCell className="text-right">
                                            {pkg.price} {pkg.currency}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={packages} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
