import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { PaginatedResponse, Warehouse } from '@/types';

export default function Index({ warehouses }: { warehouses: PaginatedResponse<Warehouse> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Warehouses</h1>
                    <Button size="sm" render={<Link href={route('configuration.warehouses.create')} />}>
                        <PlusIcon />
                        New warehouse
                    </Button>
                </div>
            }
        >
            <Head title="Warehouses" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Country</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {warehouses.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                            No warehouses yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {warehouses.data.map((warehouse) => (
                                    <TableRow
                                        key={warehouse.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.warehouses.edit', warehouse.id))}
                                    >
                                        <TableCell className="font-medium">{warehouse.name}</TableCell>
                                        <TableCell>{warehouse.country?.name}</TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.warehouses.destroy', warehouse.id)} label={warehouse.name} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={warehouses} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
