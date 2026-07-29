import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { Country, PaginatedResponse } from '@/types';

export default function Index({ countries }: { countries: PaginatedResponse<Country & { warehouses_count: number }> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Countries</h1>
                    <Button size="sm" render={<Link href={route('configuration.countries.create')} />}>
                        <PlusIcon />
                        New country
                    </Button>
                </div>
            }
        >
            <Head title="Countries" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Code</TableHead>
                                    <TableHead className="text-right">Warehouses</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {countries.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                            No countries yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {countries.data.map((country) => (
                                    <TableRow
                                        key={country.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.countries.edit', country.id))}
                                    >
                                        <TableCell className="font-medium">{country.name}</TableCell>
                                        <TableCell>{country.code}</TableCell>
                                        <TableCell className="text-right">{country.warehouses_count}</TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.countries.destroy', country.id)} label={country.name} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={countries} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
