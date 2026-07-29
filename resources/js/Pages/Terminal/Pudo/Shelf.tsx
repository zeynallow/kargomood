import { Head, router, useForm } from '@inertiajs/react';
import { MapPinIcon } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useRef, useState } from 'react';

import { BackLink } from '@/components/back-link';
import { PackageStatusBadge } from '@/components/package-status-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { Package, Pudo } from '@/types';

export default function Shelf({
    pudos,
    selectedPudoId,
    shelf,
    packages,
}: {
    pudos: Pudo[];
    selectedPudoId: number | null;
    shelf: string;
    packages: Package[];
}) {
    const [shelfInput, setShelfInput] = useState(shelf);
    const inputRef = useRef<HTMLInputElement>(null);
    const { data, setData, post, processing, errors, reset, transform } = useForm({ tracking_number: '' });

    function updateFilters(partial: { pudo_id?: number | string; shelf?: string }) {
        router.get(
            route('terminal.pudo.shelf'),
            { pudo_id: selectedPudoId, shelf, ...partial },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    const selectedPudo = pudos.find((pudo) => pudo.id === selectedPudoId);

    const submitShelf: FormEventHandler = (e) => {
        e.preventDefault();
        updateFilters({ shelf: shelfInput });
    };

    const submitScan: FormEventHandler = (e) => {
        e.preventDefault();
        transform((current) => ({ ...current, pudo_id: selectedPudoId, shelf }));
        post(route('terminal.pudo.shelf.packages.store'), {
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
                    <BackLink href={route('terminal.pudo')} />
                    <h1 className="text-lg font-semibold">Add to Shelf</h1>
                </>
            }
        >
            <Head title="Add to Shelf" />

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/40 px-6 py-4">
                <div className="flex items-center gap-3">
                    <MapPinIcon className="size-8 text-muted-foreground" />
                    <div>
                        <p className="text-xs text-muted-foreground">Currently operating at</p>
                        <p className="text-xl font-semibold">{selectedPudo?.title ?? 'No pudo selected'}</p>
                    </div>
                </div>
                <Select
                    value={selectedPudoId ? String(selectedPudoId) : null}
                    onValueChange={(value) => updateFilters({ pudo_id: (value as string) ?? '' })}
                    items={pudos.map((pudo) => ({ value: String(pudo.id), label: pudo.title }))}
                >
                    <SelectTrigger className="w-64">
                        <SelectValue placeholder="Select a pudo" />
                    </SelectTrigger>
                    <SelectContent>
                        {pudos.map((pudo) => (
                            <SelectItem key={pudo.id} value={String(pudo.id)}>
                                {pudo.title}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {pudos.length === 0 && (
                <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">You have no assigned pudos.</CardContent>
                </Card>
            )}

            <Card>
                <CardContent>
                    <form className="flex items-end gap-2" onSubmit={submitShelf}>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="shelf">Shelf</Label>
                            <Input
                                id="shelf"
                                placeholder="Scan or type shelf code..."
                                value={shelfInput}
                                onChange={(e) => setShelfInput(e.target.value)}
                                disabled={!selectedPudoId}
                                autoFocus
                            />
                        </div>
                    </form>
                </CardContent>
            </Card>

            {shelf !== '' && (
                <>
                    <Card>
                        <CardContent>
                            <form className="flex flex-col gap-2" onSubmit={submitScan}>
                                <Label htmlFor="tracking_number">Package</Label>
                                <Input
                                    id="tracking_number"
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
                            <CardTitle>Shelf {shelf}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tracking #</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {packages.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={2} className="h-16 text-center text-muted-foreground">
                                                No packages on this shelf yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {packages.map((pkg) => (
                                        <TableRow key={pkg.id}>
                                            <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                                            <TableCell>
                                                <PackageStatusBadge status={pkg.status} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </>
            )}
        </AppLayout>
    );
}
