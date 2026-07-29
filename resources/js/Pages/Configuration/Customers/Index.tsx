import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { Customer, PaginatedResponse } from '@/types';

export default function Index({ customers }: { customers: PaginatedResponse<Customer> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Customers</h1>
                    <Button size="sm" render={<Link href={route('configuration.customers.create')} />}>
                        <PlusIcon />
                        New customer
                    </Button>
                </div>
            }
        >
            <Head title="Customers" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={2} className="h-24 text-center text-muted-foreground">
                                            No customers yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {customers.data.map((customer) => (
                                    <TableRow
                                        key={customer.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.customers.edit', customer.id))}
                                    >
                                        <TableCell className="font-medium">{customer.name}</TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.customers.destroy', customer.id)} label={customer.name} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={customers} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
