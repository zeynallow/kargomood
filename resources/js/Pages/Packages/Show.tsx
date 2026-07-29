import { Head, Link } from '@inertiajs/react';
import { PrinterIcon } from 'lucide-react';
import { useEffect } from 'react';

import { PackageStatusBadge } from '@/components/package-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AppLayout } from '@/layouts/app-layout';
import { titleCase } from '@/lib/format';
import type { Package } from '@/types';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value ?? '—'}</dd>
        </div>
    );
}

export default function Show({ package: pkg }: { package: Package }) {
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('print') === '1') {
            window.open(route('packages.label', pkg.id), '_blank');
            window.history.replaceState({}, '', route('packages.show', pkg.id));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AppLayout
            header={
                <>
                    <h1 className="min-w-0 flex-1 text-lg font-semibold">{pkg.tracking_number}</h1>
                    <Button
                        variant="outline"
                        size="sm"
                        render={<a href={route('packages.label', pkg.id)} target="_blank" rel="noopener noreferrer" />}
                    >
                        <PrinterIcon />
                        Print label
                    </Button>
                </>
            }
        >
            <Head title={pkg.tracking_number} />

            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                            <Field label="Status" value={<PackageStatusBadge status={pkg.status} />} />
                            <Field label="Type" value={titleCase(pkg.type)} />
                            <Field label="Delivery type" value={titleCase(pkg.delivery_type)} />
                            <Field label="Customer" value={pkg.customer?.name} />
                            <Field label="Store" value={pkg.store?.name} />
                            <Field label="Origin warehouse" value={pkg.origin_warehouse?.name} />
                            <Field label="Destination warehouse" value={pkg.destination_warehouse?.name} />
                            <Field label="Pudo" value={pkg.pudo?.name} />
                            <Field label="Pudo shelf" value={pkg.pudo_shelf} />
                            <Field label="Quantity" value={pkg.quantity} />
                            <Field label="Price" value={`${pkg.price} ${pkg.currency}`} />
                            <Field
                                label="Shipping price"
                                value={pkg.shipping_price ? `${pkg.shipping_price} ${pkg.shipping_currency}` : null}
                            />
                            <Field label="Paid" value={<Badge variant={pkg.is_paid ? 'default' : 'outline'}>{pkg.is_paid ? 'Paid' : 'Unpaid'}</Badge>} />
                            <Field
                                label="Dimensions (W×H×L)"
                                value={pkg.width && pkg.height && pkg.length ? `${pkg.width}×${pkg.height}×${pkg.length}` : null}
                            />
                            <Field label="Weight" value={pkg.weight} />
                            <Field label="Ref #1" value={pkg.ref_tracking_number_1} />
                            <Field label="Ref #2" value={pkg.ref_tracking_number_2} />
                            <Field label="Invoice number" value={pkg.invoice_number} />
                            <Field label="Invoice date" value={pkg.invoice_date} />
                            <Field
                                label="First-mile bag"
                                value={
                                    pkg.first_mile_bag ? (
                                        <Link href={route('bags.show', pkg.first_mile_bag.id)} className="underline">
                                            {pkg.first_mile_bag.tracking_number}
                                        </Link>
                                    ) : null
                                }
                            />
                            <Field
                                label="Last-mile bag"
                                value={
                                    pkg.last_mile_bag ? (
                                        <Link href={route('bags.show', pkg.last_mile_bag.id)} className="underline">
                                            {pkg.last_mile_bag.tracking_number}
                                        </Link>
                                    ) : null
                                }
                            />
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>User</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {pkg.user ? (
                            <dl className="grid gap-4">
                                <Field
                                    label="Name"
                                    value={
                                        <Link href={route('users.show', pkg.user.id)} className="underline">
                                            {pkg.user.name}
                                        </Link>
                                    }
                                />
                                <Field label="Email" value={pkg.user.email} />
                                <Field label="Phone" value={pkg.user.phone_number} />
                                <Field label="Code" value={pkg.user.code} />
                                <Field label="PIN" value={pkg.user.pin} />
                                <Field label="TIN" value={pkg.user.tin} />
                            </dl>
                        ) : (
                            <p className="text-sm text-muted-foreground">No user information.</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Receiver</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {pkg.receiver ? (
                            <dl className="grid gap-4">
                                <Field label="Name" value={pkg.receiver.name} />
                                <Field label="Address" value={pkg.receiver.address} />
                                <Field label="Zip" value={pkg.receiver.zip} />
                                <Field label="Phone" value={pkg.receiver.phone_number} />
                                <Field label="Email" value={pkg.receiver.email} />
                            </dl>
                        ) : (
                            <p className="text-sm text-muted-foreground">No receiver information.</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Products</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>HS code</TableHead>
                                <TableHead>Quantity</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(pkg.products ?? []).length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                                        No products.
                                    </TableCell>
                                </TableRow>
                            )}
                            {pkg.products?.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>{product.name}</TableCell>
                                    <TableCell>{product.category?.name}</TableCell>
                                    <TableCell>{product.hs_code}</TableCell>
                                    <TableCell>{product.quantity}</TableCell>
                                    <TableCell className="text-right">
                                        {product.price} {product.currency}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Status history</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Status</TableHead>
                                <TableHead>Staff</TableHead>
                                <TableHead>Warehouse</TableHead>
                                <TableHead>Pudo</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(pkg.status_histories ?? []).length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-16 text-center text-muted-foreground">
                                        No status history.
                                    </TableCell>
                                </TableRow>
                            )}
                            {pkg.status_histories?.map((history) => (
                                <TableRow key={history.id}>
                                    <TableCell>
                                        <PackageStatusBadge status={history.status} />
                                    </TableCell>
                                    <TableCell>{history.staff?.name}</TableCell>
                                    <TableCell>{history.warehouse?.name}</TableCell>
                                    <TableCell>{history.pudo?.name}</TableCell>
                                    <TableCell>{history.created_at}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {pkg.customs && (
                <Card>
                    <CardHeader>
                        <CardTitle>Customs</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <Field label="Tracking number" value={pkg.customs.tracking_number} />
                            <Field label="Reg number" value={pkg.customs.reg_number} />
                            <Field label="AWB number" value={pkg.customs.awb_number} />
                            <Field label="Goods" value={pkg.customs.goods} />
                            <Field label="Carrier declared at" value={pkg.customs.carrier_declared_at} />
                            <Field label="User declared at" value={pkg.customs.user_declared_at} />
                            <Field label="Boxed at" value={pkg.customs.boxed_at} />
                            <Field label="Depeshed at" value={pkg.customs.depeshed_at} />
                        </dl>
                    </CardContent>
                </Card>
            )}
        </AppLayout>
    );
}
