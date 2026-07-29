import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { PackageType, PageProps, PaginatedResponse, Shipment, ShipmentStatus } from '@/types';

interface Filters {
    origin_warehouse_id?: string;
    destination_warehouse_id?: string;
    status?: string;
    type?: string;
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

function ShipmentStatusSelect({ shipment, statuses }: { shipment: Shipment; statuses: ShipmentStatus[] }) {
    function updateStatus(status: string) {
        router.patch(
            route('shipments.status.update', shipment.id),
            { status },
            { preserveScroll: true, preserveState: true },
        );
    }

    return (
        <Select
            value={shipment.status}
            onValueChange={(value) => updateStatus(value as string)}
            items={statuses.map((status) => ({ value: status, label: titleCase(status) }))}
        >
            <SelectTrigger className="w-36" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                        {titleCase(status)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export default function Index({
    shipments,
    filters,
    statuses,
    types,
}: {
    shipments: PaginatedResponse<Shipment>;
    filters: Filters;
    statuses: ShipmentStatus[];
    types: PackageType[];
}) {
    const { allWarehouses } = usePage<PageProps>().props;
    const [search, setSearch] = useState(filters.search ?? '');

    function updateFilters(partial: Partial<Filters>) {
        router.get(route('shipments.index'), { ...filters, ...partial }, { preserveState: true, preserveScroll: true, replace: true });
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

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Shipments</h1>}>
            <Head title="Shipments" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            placeholder="Search tracking # or AWB..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full sm:w-56"
                        />

                        <FilterSelect
                            value={filters.origin_warehouse_id ?? null}
                            placeholder="All origins"
                            options={allWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            onChange={(value) => updateFilters({ origin_warehouse_id: value ?? undefined })}
                            className="w-full sm:w-44"
                        />

                        <FilterSelect
                            value={filters.destination_warehouse_id ?? null}
                            placeholder="All destinations"
                            options={allWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                            onChange={(value) => updateFilters({ destination_warehouse_id: value ?? undefined })}
                            className="w-full sm:w-44"
                        />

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
                    </div>

                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tracking #</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Route</TableHead>
                                    <TableHead>AWB #</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Bags</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {shipments.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No shipments found.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {shipments.data.map((shipment) => (
                                    <TableRow
                                        key={shipment.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('shipments.show', shipment.id))}
                                    >
                                        <TableCell className="font-medium">{shipment.tracking_number}</TableCell>
                                        <TableCell>{titleCase(shipment.type)}</TableCell>
                                        <TableCell>
                                            {shipment.origin_warehouse?.name} → {shipment.destination_warehouse?.name}
                                        </TableCell>
                                        <TableCell>{shipment.awb_number}</TableCell>
                                        <TableCell>
                                            <ShipmentStatusSelect shipment={shipment} statuses={statuses} />
                                        </TableCell>
                                        <TableCell className="text-right">{shipment.bags_count ?? 0}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={shipments} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
