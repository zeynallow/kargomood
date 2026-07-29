import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { PaginatedResponse, Pudo } from '@/types';

export default function Index({ pudos }: { pudos: PaginatedResponse<Pudo> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Pudos</h1>
                    <Button size="sm" render={<Link href={route('configuration.pudos.create')} />}>
                        <PlusIcon />
                        New pudo
                    </Button>
                </div>
            }
        >
            <Head title="Pudos" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Address</TableHead>
                                    <TableHead>Country</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pudos.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No pudos yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {pudos.data.map((pudo) => (
                                    <TableRow
                                        key={pudo.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.pudos.edit', pudo.id))}
                                    >
                                        <TableCell className="font-medium">{pudo.title}</TableCell>
                                        <TableCell>{pudo.address}</TableCell>
                                        <TableCell>{pudo.country?.name}</TableCell>
                                        <TableCell>{titleCase(pudo.type)}</TableCell>
                                        <TableCell>
                                            <Badge variant={pudo.is_active ? 'default' : 'outline'}>{pudo.is_active ? 'Active' : 'Inactive'}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.pudos.destroy', pudo.id)} label={pudo.title} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={pudos} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
