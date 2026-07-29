import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { PaginatedResponse, Staff } from '@/types';

export default function Index({ staff }: { staff: PaginatedResponse<Staff> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Staff</h1>
                    <Button size="sm" render={<Link href={route('configuration.staff.create')} />}>
                        <PlusIcon />
                        New staff
                    </Button>
                </div>
            }
        >
            <Head title="Staff" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Roles</TableHead>
                                    <TableHead>Warehouses</TableHead>
                                    <TableHead>Pudos</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {staff.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No staff yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {staff.data.map((member) => (
                                    <TableRow
                                        key={member.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.staff.edit', member.id))}
                                    >
                                        <TableCell className="font-medium">{member.name}</TableCell>
                                        <TableCell>{member.email}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {member.roles?.map((role) => (
                                                    <Badge key={role.id} variant="secondary">
                                                        {role.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {member.warehouses?.map((warehouse) => (
                                                    <Badge key={warehouse.id} variant="secondary">
                                                        {warehouse.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {member.pudos?.map((pudo) => (
                                                    <Badge key={pudo.id} variant="secondary">
                                                        {pudo.title}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.staff.destroy', member.id)} label={member.name} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={staff} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
