export interface Country {
    id: number;
    name: string;
    code: string;
}

export interface Warehouse {
    id: number;
    country_id: number;
    name: string;
    handles_first_mile: boolean;
    handles_last_mile: boolean;
    country?: Country;
}

export type PudoType = 'branch' | 'esnaf';

export interface Pudo {
    id: number;
    country_id: number;
    name: string;
    title: string;
    address: string;
    phone_number: string | null;
    type: PudoType;
    is_active: boolean;
    lat: string | null;
    lng: string | null;
    country?: Country;
}

export interface Customer {
    id: number;
    name: string;
}

export interface Store {
    id: number;
    name: string;
}

export interface Role {
    id: number;
    name: string;
}

export interface Staff {
    id: number;
    name: string;
    email: string;
    roles?: Role[];
    warehouses?: Warehouse[];
    pudos?: Pudo[];
}

export type BagMileType = 'first_mile' | 'last_mile';

export interface Bag {
    id: number;
    tracking_number: string;
    staff_id: number;
    warehouse_id: number | null;
    mile_type: BagMileType | null;
    type: PackageType | null;
    pudo_id: number | null;
    shipment_id: number | null;
    staff?: Staff;
    warehouse?: Warehouse | null;
    pudo?: Pudo | null;
    shipment?: Shipment | null;
    packages_count?: number;
    packages?: Package[];
}

export type ShipmentStatus =
    | 'awaiting_shipment'
    | 'on_fly'
    | 'import_customs_clearance'
    | 'import_customs_released'
    | 'accepted_at_central_warehouse';

export interface Shipment {
    id: number;
    tracking_number: string;
    type: PackageType;
    origin_warehouse_id: number;
    destination_warehouse_id: number;
    awb_number: string;
    status: ShipmentStatus;
    staff_id: number;
    created_at: string;
    origin_warehouse?: Warehouse;
    destination_warehouse?: Warehouse;
    staff?: Staff;
    bags?: Bag[];
    bags_count?: number;
}

export interface Category {
    id: number;
    name: string;
    hs_code: string | null;
    sc_goods_id: number | null;
    parent_id: number | null;
}

export interface User {
    id: number;
    name: string;
    email: string;
    code: string | null;
    phone_number: string | null;
    pin: string | null;
    tin: string | null;
    created_at: string;
    packages_count?: number;
}

export type PackageDeliveryType = 'pudo_delivery' | 'home_delivery';

export type PackageStatus =
    | 'created'
    | 'accepted'
    | 'in_bag'
    | 'in_shipment'
    | 'on_fly'
    | 'import_customs_clearance'
    | 'import_customs_released'
    | 'accepted_at_central_warehouse'
    | 'sorting'
    | 'in_transit'
    | 'received_at_pudo'
    | 'ready_for_pickup'
    | 'delivered'
    | 'returned'
    | 'cancelled';

export type PackageType = 'general_goods' | 'liquid' | 'fragile' | 'battery' | 'dangerous_goods' | 'documents';

export type Currency = 'USD' | 'EUR' | 'AZN' | 'TRY' | 'GBP' | 'CNY';

export interface PackageProduct {
    id: number;
    package_id: number;
    name: string;
    category_id: number;
    hs_code: string | null;
    quantity: number;
    price: string;
    currency: Currency;
    category?: Category;
}

export interface PackageReceiver {
    id: number;
    package_id: number;
    name: string;
    address: string;
    zip: string | null;
    phone_number: string;
    email: string | null;
    pin: string | null;
}

export interface PackageStatusHistory {
    id: number;
    package_id: number;
    status: PackageStatus;
    staff_id: number | null;
    warehouse_id: number | null;
    pudo_id: number | null;
    created_at: string;
    staff?: Staff | null;
    warehouse?: Warehouse | null;
    pudo?: Pudo | null;
}

export interface PackageCustoms {
    id: number;
    package_id: number;
    tracking_number: string | null;
    reg_number: string | null;
    awb_number: string | null;
    goods: string | null;
    carrier_declared_at: string | null;
    user_declared_at: string | null;
    boxed_at: string | null;
    depeshed_at: string | null;
    user_deleted_at: string | null;
}

export interface Package {
    id: number;
    tracking_number: string;
    ref_tracking_number_1: string | null;
    ref_tracking_number_2: string | null;
    customer_id: number;
    user_id: number;
    delivery_type: PackageDeliveryType;
    pudo_id: number | null;
    pudo_shelf: string | null;
    status: PackageStatus;
    origin_warehouse_id: number;
    destination_warehouse_id: number;
    quantity: number;
    type: PackageType;
    price: string;
    currency: Currency;
    shipping_price: string | null;
    shipping_currency: Currency | null;
    is_paid: boolean;
    weight: string | null;
    height: string | null;
    width: string | null;
    length: string | null;
    store_id: number | null;
    invoice_number: string | null;
    invoice_date: string | null;
    status_updated_at: string | null;
    fm_bag_id: number | null;
    lm_bag_id: number | null;
    created_at: string;
    customer?: Customer;
    user?: User;
    pudo?: Pudo | null;
    origin_warehouse?: Warehouse;
    destination_warehouse?: Warehouse;
    store?: Store | null;
    first_mile_bag?: Bag | null;
    last_mile_bag?: Bag | null;
    products?: PackageProduct[];
    receiver?: PackageReceiver | null;
    status_histories?: PackageStatusHistory[];
    customs?: PackageCustoms | null;
}

export interface PudoHandoverResult {
    not_found?: boolean;
    user?: User | null;
    packages?: Package[];
    package?: Package;
}

export type WalletTransactionType = 'withdrawal' | 'deposit';

export type WalletTransactionStatus = 'pending' | 'failed' | 'done';

export type WalletTransactionAction = 'shipping_payment' | 'order_payment' | 'gift' | 'refund' | 'debt';

export type WalletTransactionSource = 'kapital_bank' | 'paytr' | 'cash' | 'pos';

export interface UserWallet {
    id: number;
    user_id: number;
    currency: Currency;
    balance: string;
}

export interface UserWalletTransaction {
    id: number;
    user_wallet_id: number;
    amount: string;
    currency: Currency;
    balance: string;
    ref_number: string | null;
    type: WalletTransactionType;
    status: WalletTransactionStatus;
    action: WalletTransactionAction;
    source: WalletTransactionSource;
    paid_at: string | null;
    payable_type: string | null;
    payable_id: number | null;
    staff_id: number | null;
    is_refunded: boolean;
    ref_id: number | null;
    created_at: string;
    wallet?: UserWallet;
    staff?: Staff | null;
    payable?: Package | null;
}

export type TariffCalculationType = 'fixed' | 'range';

export interface Tariff {
    id: number;
    type: PackageType[];
    delivery_type: PackageDeliveryType;
    origin_warehouse_id: number;
    destination_warehouse_id: number;
    calculation_type: TariffCalculationType;
    from_kg: string;
    to_kg: string;
    price: string;
    origin_warehouse?: Warehouse;
    destination_warehouse?: Warehouse;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface PageProps {
    [key: string]: unknown;
    auth: {
        staff: Pick<Staff, 'id' | 'name' | 'email'> | null;
    };
    allWarehouses: Warehouse[];
}
