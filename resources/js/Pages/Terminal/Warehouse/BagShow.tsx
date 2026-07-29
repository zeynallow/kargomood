import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';
import { useRef } from 'react';

import { BackLink } from '@/components/back-link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Bag } from '@/types';

export default function BagShow({ bag }: { bag: Bag }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset } = useForm({ tracking_number: '' });

    const packages = bag.packages ?? [];

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('terminal.warehouse.bags.packages.store', bag.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset('tracking_number');
                inputRef.current?.focus();
            },
        });
    };

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.warehouse.bags.index', { warehouse_id: bag.warehouse_id })} />
                    <h1 className="text-lg font-semibold">{bag.tracking_number}</h1>
                </>
            }
        >
            <Head title={bag.tracking_number} />

            <Card>
                <CardHeader>
                    <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground">Tracking #</p>
                        <p className="text-sm font-medium">{bag.tracking_number}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Warehouse</p>
                        <p className="text-sm font-medium">{bag.warehouse?.name}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Mile</p>
                        {bag.mile_type && <Badge variant="secondary">{titleCase(bag.mile_type)}</Badge>}
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">{bag.mile_type === 'first_mile' ? 'Package type' : 'Pudo'}</p>
                        <p className="text-sm font-medium">
                            {bag.mile_type === 'first_mile' ? (bag.type ? titleCase(bag.type) : '—') : (bag.pudo?.title ?? '—')}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">Packages</p>
                        <p className="text-sm font-medium">{packages.length}</p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <form className="flex flex-col gap-2" onSubmit={submit}>
                        <Input
                            ref={inputRef}
                            autoFocus
                            placeholder="Scan or type tracking number, then press Enter..."
                            value={data.tracking_number}
                            onChange={(e) => setData('tracking_number', e.target.value)}
                            disabled={processing}
                        />
                        {errors.tracking_number && <p className="text-sm text-destructive">{errors.tracking_number}</p>}
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Packages</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tracking #</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {packages.length === 0 && (
                                <TableRow>
                                    <TableCell className="h-16 text-center text-muted-foreground">No packages scanned yet.</TableCell>
                                </TableRow>
                            )}
                            {packages.map((pkg) => (
                                <TableRow key={pkg.id}>
                                    <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
