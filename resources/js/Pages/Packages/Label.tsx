import { Head } from '@inertiajs/react';
import JsBarcode from 'jsbarcode';
import { useEffect, useRef } from 'react';

import { titleCase } from '@/lib/format';
import type { Package } from '@/types';

export default function Label({ package: pkg }: { package: Package }) {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (svgRef.current) {
            JsBarcode(svgRef.current, pkg.tracking_number, {
                format: 'CODE128',
                displayValue: true,
                fontSize: 16,
                height: 60,
                margin: 8,
            });
        }
    }, [pkg.tracking_number]);

    useEffect(() => {
        const timeout = setTimeout(() => window.print(), 300);
        return () => clearTimeout(timeout);
    }, []);

    return (
        <>
            <Head title={`Label — ${pkg.tracking_number}`} />
            <div className="mx-auto flex max-w-sm flex-col gap-3 p-6 print:p-0">
                <h1 className="text-center text-lg font-bold">Kargomood</h1>
                <svg ref={svgRef} className="w-full" />
                <dl className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="text-right font-medium">{titleCase(pkg.type)}</dd>
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="text-right font-medium">{titleCase(pkg.delivery_type)}</dd>
                    <dt className="text-muted-foreground">Weight</dt>
                    <dd className="text-right font-medium">{pkg.weight ? `${pkg.weight} kg` : '—'}</dd>
                    <dt className="text-muted-foreground">Receiver</dt>
                    <dd className="text-right font-medium">{pkg.user?.name ?? '—'}</dd>
                    <dt className="text-muted-foreground">Route</dt>
                    <dd className="text-right font-medium">
                        {pkg.origin_warehouse?.name} → {pkg.destination_warehouse?.name}
                    </dd>
                </dl>
            </div>
        </>
    );
}
