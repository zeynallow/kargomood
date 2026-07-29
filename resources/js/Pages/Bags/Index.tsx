import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { Bag, PageProps, PaginatedResponse, Staff } from '@/types';

interface Filters {
    warehouse_id?: string;
    staff_id?: string;
    search?: string;
}

export default function Index({
    bags,
    filters,
    staffOptions,
}: {
    bags: PaginatedResponse<Bag>;
    filters: Filters;
    staffOptions: Staff[];
}) {
    const { allWarehouses } = usePage<PageProps>().props;
    const [search, setSearch] = useState(filters.search ?? '');

    function updateFilters(partial: Partial<Filters>) {
        router.get(route('bags.index'), { ...filters, ...partial }, { preserveState: true, preserveScroll: true, replace: true });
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
        <AppLayout header={<h1 className="text-lg font-semibold">Bags{selectedWarehouse ? ` — ${selectedWarehouse.name}` : ''}</h1>}>
            <Head title="Bags" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            placeholder="Search tracking number..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full sm:w-56"
                        />

                        <Select
                            value={filters.warehouse_id ?? null}
                            onValueChange={(value) => updateFilters({ warehouse_id: (value as string) ?? undefined })}
                            items={allWarehouses.map((warehouse) => ({ value: String(warehouse.id), label: warehouse.name }))}
                        >
                            <SelectTrigger className="w-full sm:w-44">
                                <SelectValue placeholder="All warehouses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={null}>All warehouses</SelectItem>
                                {allWarehouses.map((warehouse) => (
                                    <SelectItem key={warehouse.id} value={String(warehouse.id)}>
                                        {warehouse.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.staff_id ?? null}
                            onValueChange={(value) => updateFilters({ staff_id: (value as string) ?? undefined })}
                            items={staffOptions.map((staff) => ({ value: String(staff.id), label: staff.name }))}
                        >
                            <SelectTrigger className="w-full sm:w-44">
                                <SelectValue placeholder="All staff" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={null}>All staff</SelectItem>
                                {staffOptions.map((staff) => (
                                    <SelectItem key={staff.id} value={String(staff.id)}>
                                        {staff.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tracking #</TableHead>
                                    <TableHead>Staff</TableHead>
                                    <TableHead>Warehouse</TableHead>
                                    <TableHead className="text-right">Packages</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {bags.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                            No bags found.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {bags.data.map((bag) => (
                                    <TableRow key={bag.id} className="cursor-pointer" onClick={() => router.visit(route('bags.show', bag.id))}>
                                        <TableCell className="font-medium">{bag.tracking_number}</TableCell>
                                        <TableCell>{bag.staff?.name}</TableCell>
                                        <TableCell>{bag.warehouse?.name ?? '—'}</TableCell>
                                        <TableCell className="text-right">{bag.packages_count ?? 0}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={bags} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
