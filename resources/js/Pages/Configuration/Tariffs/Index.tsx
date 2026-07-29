import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { PaginatedResponse, Tariff } from '@/types';

export default function Index({ tariffs }: { tariffs: PaginatedResponse<Tariff> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Tariffs</h1>
                    <Button size="sm" render={<Link href={route('configuration.tariffs.create')} />}>
                        <PlusIcon />
                        New tariff
                    </Button>
                </div>
            }
        >
            <Head title="Tariffs" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Types</TableHead>
                                    <TableHead>Delivery type</TableHead>
                                    <TableHead>Route</TableHead>
                                    <TableHead>Weight</TableHead>
                                    <TableHead>Calculation</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tariffs.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                            No tariffs yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {tariffs.data.map((tariff) => (
                                    <TableRow
                                        key={tariff.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.tariffs.edit', tariff.id))}
                                    >
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {tariff.type.map((type) => (
                                                    <Badge key={type} variant="secondary">
                                                        {titleCase(type)}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>{titleCase(tariff.delivery_type)}</TableCell>
                                        <TableCell>
                                            {tariff.origin_warehouse?.name} → {tariff.destination_warehouse?.name}
                                        </TableCell>
                                        <TableCell>
                                            {tariff.from_kg} – {tariff.to_kg} kg
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">{titleCase(tariff.calculation_type)}</Badge>
                                        </TableCell>
                                        <TableCell className="font-medium">{tariff.price}</TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.tariffs.destroy', tariff.id)} label={`tariff #${tariff.id}`} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={tariffs} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
