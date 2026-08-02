import { Head, router } from '@inertiajs/react';
import { MapPinIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { BackLink } from '@/components/back-link';
import { PackageStatusBadge } from '@/components/package-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import type { Package, PackageStatus, Pudo, PudoHandoverResult } from '@/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value ?? '—'}</dd>
        </div>
    );
}

// A package can only be handed over once it is sitting on a shelf waiting for its owner.
const deliverableStatuses: PackageStatus[] = ['ready_for_pickup'];

export default function Handover({
    pudos,
    selectedPudoId,
    query,
    result,
}: {
    pudos: Pudo[];
    selectedPudoId: number | null;
    query: string;
    result: PudoHandoverResult | null;
}) {
    const [search, setSearch] = useState(query);

    function updateFilters(partial: { pudo_id?: number | string; q?: string }) {
        router.get(
            route('terminal.pudo.handover'),
            { pudo_id: selectedPudoId, q: query, ...partial },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (search !== query) {
                updateFilters({ q: search });
            }
        }, 300);

        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const selectedPudo = pudos.find((pudo) => pudo.id === selectedPudoId);

    function deliver(pkg: Package) {
        router.post(route('terminal.pudo.handover.deliver', pkg.id), {}, { preserveScroll: true });
    }

    function PackagesTable({ packages }: { packages: Package[] }) {
        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Tracking #</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Shelf</TableHead>
                        <TableHead className="w-10" />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {packages.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                                No packages at this pudo.
                            </TableCell>
                        </TableRow>
                    )}
                    {packages.map((pkg) => (
                        <TableRow key={pkg.id}>
                            <TableCell className="font-medium">{pkg.tracking_number}</TableCell>
                            <TableCell>
                                <PackageStatusBadge status={pkg.status} />
                            </TableCell>
                            <TableCell>
                                {pkg.origin_warehouse?.name} → {pkg.destination_warehouse?.name}
                            </TableCell>
                            <TableCell>{pkg.pudo_shelf}</TableCell>
                            <TableCell>
                                <Button size="sm" disabled={!deliverableStatuses.includes(pkg.status)} onClick={() => deliver(pkg)}>
                                    Deliver
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    }

    return (
        <AppLayout
            header={
                <>
                    <BackLink href={route('terminal.pudo')} />
                    <h1 className="text-lg font-semibold">Handover</h1>
                </>
            }
        >
            <Head title="Handover" />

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

            <Card>
                <CardContent className="flex flex-col gap-2">
                    <Label htmlFor="search">Search</Label>
                    <Input
                        id="search"
                        placeholder="Tracking #, ref #, PIN or code..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-72"
                        disabled={!selectedPudoId}
                    />
                </CardContent>
            </Card>

            {pudos.length === 0 && (
                <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">You have no assigned pudos.</CardContent>
                </Card>
            )}

            {result?.not_found && (
                <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">No results found.</CardContent>
                </Card>
            )}

            {result?.user && (
                <div className="grid gap-4 lg:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle>User</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-4">
                                <Field label="Name" value={result.user.name} />
                                <Field label="Email" value={result.user.email} />
                                <Field label="Phone" value={result.user.phone_number} />
                                <Field label="Code" value={result.user.code} />
                                <Field label="PIN" value={result.user.pin} />
                                <Field label="TIN" value={result.user.tin} />
                            </dl>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Packages</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <PackagesTable packages={result.packages ?? []} />
                        </CardContent>
                    </Card>
                </div>
            )}

            {!result?.user && result?.package && (
                <div className="grid gap-4 lg:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle>Receiver</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {result.package.receiver ? (
                                <dl className="grid gap-4">
                                    <Field label="Name" value={result.package.receiver.name} />
                                    <Field label="Address" value={result.package.receiver.address} />
                                    <Field label="Zip" value={result.package.receiver.zip} />
                                    <Field label="Phone" value={result.package.receiver.phone_number} />
                                    <Field label="Email" value={result.package.receiver.email} />
                                </dl>
                            ) : (
                                <p className="text-sm text-muted-foreground">No receiver information.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Package</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <PackagesTable packages={[result.package]} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </AppLayout>
    );
}
