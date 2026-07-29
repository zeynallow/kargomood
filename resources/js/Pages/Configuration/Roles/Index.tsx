import { Head, Link, router } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { DeleteButton } from '@/components/delete-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { PaginatedResponse, Role } from '@/types';

export default function Index({ roles }: { roles: PaginatedResponse<Role & { staff_count: number }> }) {
    return (
        <AppLayout
            header={
                <div className="flex flex-1 items-center justify-between">
                    <h1 className="text-lg font-semibold">Roles</h1>
                    <Button size="sm" render={<Link href={route('configuration.roles.create')} />}>
                        <PlusIcon />
                        New role
                    </Button>
                </div>
            }
        >
            <Head title="Roles" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead className="text-right">Staff</TableHead>
                                    <TableHead className="w-10" />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {roles.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                            No roles yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {roles.data.map((role) => (
                                    <TableRow
                                        key={role.id}
                                        className="cursor-pointer"
                                        onClick={() => router.visit(route('configuration.roles.edit', role.id))}
                                    >
                                        <TableCell className="font-medium">{role.name}</TableCell>
                                        <TableCell className="text-right">{role.staff_count}</TableCell>
                                        <TableCell>
                                            <DeleteButton href={route('configuration.roles.destroy', role.id)} label={role.name} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={roles} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
