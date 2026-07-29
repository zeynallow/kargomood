import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { DataTablePagination } from '@/components/data-table-pagination';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { PaginatedResponse, User } from '@/types';

interface Filters {
    search?: string;
}

export default function Index({ users, filters }: { users: PaginatedResponse<User>; filters: Filters }) {
    const [search, setSearch] = useState(filters.search ?? '');

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (search !== (filters.search ?? '')) {
                router.get(
                    route('users.index'),
                    { ...filters, search: search || undefined },
                    { preserveState: true, preserveScroll: true, replace: true },
                );
            }
        }, 300);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <AppLayout header={<h1 className="text-lg font-semibold">Users</h1>}>
            <Head title="Users" />

            <Card>
                <CardContent className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            placeholder="Search name, email, code, phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full sm:w-72"
                        />
                    </div>

                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead className="text-right">Packages</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                            No users found.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {users.data.map((user) => (
                                    <TableRow key={user.id} className="cursor-pointer" onClick={() => router.visit(route('users.show', user.id))}>
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>{user.code}</TableCell>
                                        <TableCell>{user.phone_number}</TableCell>
                                        <TableCell className="text-right">{user.packages_count ?? 0}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <DataTablePagination meta={users} />
                </CardContent>
            </Card>
        </AppLayout>
    );
}
