<?php

namespace Database\Seeders;

use App\Enums\BagMileType;
use App\Enums\Currency;
use App\Enums\DeliveryType;
use App\Enums\PackageStatus;
use App\Enums\PackageType;
use App\Enums\PudoType;
use App\Enums\WalletTransactionAction;
use App\Enums\WalletTransactionSource;
use App\Enums\WalletTransactionStatus;
use App\Enums\WalletTransactionType;
use App\Models\Bag;
use App\Models\Category;
use App\Models\Country;
use App\Models\Customer;
use App\Models\Package;
use App\Models\PackageCustoms;
use App\Models\PackageProduct;
use App\Models\PackageReceiver;
use App\Models\PackageStatusHistory;
use App\Models\Pudo;
use App\Models\Role;
use App\Models\Staff;
use App\Models\Store;
use App\Models\User;
use App\Models\UserWallet;
use App\Models\UserWalletTransaction;
use App\Models\Warehouse;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    /**
     * Seed demo data for local development / manual testing.
     */
    public function run(): void
    {
        $azerbaijan = Country::firstOrCreate(['code' => 'AZ'], ['name' => 'Azerbaijan']);
        $turkiye = Country::firstOrCreate(['code' => 'TR'], ['name' => 'Turkiye']);

        $bakuWarehouse = Warehouse::firstOrCreate(['name' => 'Baku Warehouse', 'country_id' => $azerbaijan->id]);
        $istanbulWarehouse = Warehouse::firstOrCreate(['name' => 'Istanbul Warehouse', 'country_id' => $turkiye->id]);

        $pudo28May = Pudo::firstOrCreate(
            ['title' => '28 May Pudo', 'country_id' => $azerbaijan->id],
            [
                'name' => '28-may',
                'address' => '28 May küç. 10, Baku',
                'phone_number' => '0501112233',
                'type' => PudoType::Branch,
                'is_active' => true,
                'lat' => 40.3777,
                'lng' => 49.8460,
            ]
        );

        $pudoNizami = Pudo::firstOrCreate(
            ['title' => 'Nizami Pudo', 'country_id' => $azerbaijan->id],
            [
                'name' => 'nizami',
                'address' => 'Nizami küç. 55, Baku',
                'phone_number' => '0502223344',
                'type' => PudoType::Esnaf,
                'is_active' => true,
                'lat' => 40.3721,
                'lng' => 49.8530,
            ]
        );

        $pudoKadikoy = Pudo::firstOrCreate(
            ['title' => 'Kadikoy Pudo', 'country_id' => $turkiye->id],
            [
                'name' => 'kadikoy',
                'address' => 'Kadıköy Cd. 3, Istanbul',
                'phone_number' => '05337654321',
                'type' => PudoType::Branch,
                'is_active' => true,
                'lat' => 40.9906,
                'lng' => 29.0274,
            ]
        );

        $warehouseRole = Role::firstOrCreate(['name' => 'Warehouse Staff']);
        $pudoRole = Role::firstOrCreate(['name' => 'Pudo Staff']);

        $warehouseStaff = Staff::firstOrCreate(
            ['email' => 'baku.warehouse@kargomood.com'],
            ['name' => 'Baku Warehouse Staff', 'password' => Hash::make('password')]
        );
        $warehouseStaff->roles()->syncWithoutDetaching([$warehouseRole->id]);
        $warehouseStaff->warehouses()->syncWithoutDetaching([$bakuWarehouse->id, $istanbulWarehouse->id]);

        $pudoStaff = Staff::firstOrCreate(
            ['email' => 'pudo.operator@kargomood.com'],
            ['name' => 'Pudo Operator', 'password' => Hash::make('password')]
        );
        $pudoStaff->roles()->syncWithoutDetaching([$pudoRole->id]);
        $pudoStaff->pudos()->syncWithoutDetaching([$pudo28May->id, $pudoNizami->id, $pudoKadikoy->id]);

        $admin = Staff::where('email', 'admin@kargomood.com')->first();
        $admin?->warehouses()->syncWithoutDetaching([$bakuWarehouse->id, $istanbulWarehouse->id]);
        $admin?->pudos()->syncWithoutDetaching([$pudo28May->id, $pudoNizami->id, $pudoKadikoy->id]);

        $customerTrendyol = Customer::firstOrCreate(['name' => 'Trendyol AZ']);
        $customerAbcTrading = Customer::firstOrCreate(['name' => 'ABC Trading']);

        $storeAmazon = Store::firstOrCreate(['name' => 'Amazon']);
        $storeAliExpress = Store::firstOrCreate(['name' => 'AliExpress']);

        $electronics = Category::firstOrCreate(['name' => 'Electronics']);
        $phones = Category::firstOrCreate(['name' => 'Phones'], ['parent_id' => $electronics->id]);
        $clothing = Category::firstOrCreate(['name' => 'Clothing']);
        $cosmetics = Category::firstOrCreate(['name' => 'Cosmetics']);

        $users = [
            'aysel@example.com' => User::firstOrCreate(
                ['email' => 'aysel@example.com'],
                ['name' => 'Aysel Aliyeva', 'password' => Hash::make('password'), 'code' => 'AYS001', 'phone_number' => '0501112233', 'pin' => '1112223', 'tin' => '1234567890']
            ),
            'elvin@example.com' => User::firstOrCreate(
                ['email' => 'elvin@example.com'],
                ['name' => 'Elvin Mammadov', 'password' => Hash::make('password'), 'code' => 'ELV002', 'phone_number' => '0502223344', 'pin' => '2223334', 'tin' => null]
            ),
            'nigar@example.com' => User::firstOrCreate(
                ['email' => 'nigar@example.com'],
                ['name' => 'Nigar Huseynova', 'password' => Hash::make('password'), 'code' => 'NIG003', 'phone_number' => '0503334455', 'pin' => '3334445', 'tin' => null]
            ),
            'tural@example.com' => User::firstOrCreate(
                ['email' => 'tural@example.com'],
                ['name' => 'Tural Rzayev', 'password' => Hash::make('password'), 'code' => 'TUR004', 'phone_number' => '0504445566', 'pin' => '4445556', 'tin' => null]
            ),
            'leyla@example.com' => User::firstOrCreate(
                ['email' => 'leyla@example.com'],
                ['name' => 'Leyla Qasimova', 'password' => Hash::make('password'), 'code' => 'LEY005', 'phone_number' => '0505556677', 'pin' => '5556667', 'tin' => null]
            ),
        ];

        $fmBag = Bag::updateOrCreate(
            ['tracking_number' => 'BAGDEMO001'],
            [
                'staff_id' => $warehouseStaff->id,
                'warehouse_id' => $istanbulWarehouse->id,
                'mile_type' => BagMileType::FirstMile,
                'type' => PackageType::Fragile,
            ]
        );
        $lmBag = Bag::updateOrCreate(
            ['tracking_number' => 'BAGDEMO002'],
            [
                'staff_id' => $warehouseStaff->id,
                'warehouse_id' => $bakuWarehouse->id,
                'mile_type' => BagMileType::LastMile,
            ]
        );

        $packages = [
            [
                'tracking_number' => 'TRACKDEMO001',
                'customer_id' => $customerTrendyol->id,
                'user_id' => $users['aysel@example.com']->id,
                'delivery_type' => DeliveryType::HomeDelivery,
                'status' => PackageStatus::Created,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::GeneralGoods,
                'price' => 45.00,
                'currency' => Currency::USD,
                'shipping_price' => 5.00,
                'shipping_currency' => Currency::USD,
                'store_id' => $storeAmazon->id,
                'products' => [['name' => 'Bluetooth Headphones', 'category_id' => $electronics->id, 'quantity' => 1, 'price' => 45.00, 'currency' => Currency::USD]],
                'receiver' => ['name' => 'Aysel Aliyeva', 'address' => '28 May küç. 12, Baku', 'phone_number' => '0501112233', 'email' => 'aysel@example.com'],
            ],
            [
                'tracking_number' => 'TRACKDEMO002',
                'customer_id' => $customerAbcTrading->id,
                'user_id' => $users['elvin@example.com']->id,
                'delivery_type' => DeliveryType::HomeDelivery,
                'status' => PackageStatus::Accepted,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::Documents,
                'price' => 15.00,
                'currency' => Currency::TRY,
                'shipping_price' => 3.00,
                'shipping_currency' => Currency::TRY,
                'products' => [['name' => 'Contract Papers', 'category_id' => $electronics->id, 'quantity' => 1, 'price' => 15.00, 'currency' => Currency::TRY]],
                'receiver' => ['name' => 'Elvin Mammadov', 'address' => 'Nizami küç. 20, Baku', 'phone_number' => '0502223344', 'email' => 'elvin@example.com'],
            ],
            [
                'tracking_number' => 'TRACKDEMO003',
                'customer_id' => $customerTrendyol->id,
                'user_id' => $users['nigar@example.com']->id,
                'delivery_type' => DeliveryType::PudoDelivery,
                'pudo_id' => $pudo28May->id,
                'status' => PackageStatus::InTransit,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::Fragile,
                'price' => 89.90,
                'currency' => Currency::EUR,
                'fm_bag_id' => $fmBag->id,
                'products' => [['name' => 'Ceramic Vase', 'category_id' => $electronics->id, 'quantity' => 1, 'price' => 89.90, 'currency' => Currency::EUR]],
                'receiver' => ['name' => 'Nigar Huseynova', 'address' => '28 May Pudo pickup', 'phone_number' => '0503334455'],
                'customs' => ['tracking_number' => 'CUSTOMS-003', 'reg_number' => 'REG-003', 'awb_number' => 'AWB-003', 'goods' => 'Ceramic Vase x1', 'carrier_declared_at' => now()->subDays(2)],
            ],
            [
                'tracking_number' => 'TRACKDEMO004',
                'customer_id' => $customerAbcTrading->id,
                'user_id' => $users['tural@example.com']->id,
                'delivery_type' => DeliveryType::PudoDelivery,
                'pudo_id' => $pudoNizami->id,
                'status' => PackageStatus::ArrivedAtDestination,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::GeneralGoods,
                'price' => 32.50,
                'currency' => Currency::USD,
                'store_id' => $storeAliExpress->id,
                'products' => [['name' => 'Phone Case', 'category_id' => $phones->id, 'quantity' => 2, 'price' => 16.25, 'currency' => Currency::USD]],
                'receiver' => ['name' => 'Tural Rzayev', 'address' => 'Nizami Pudo pickup', 'phone_number' => '0504445566'],
            ],
            [
                'tracking_number' => 'TRACKDEMO005',
                'customer_id' => $customerTrendyol->id,
                'user_id' => $users['leyla@example.com']->id,
                'delivery_type' => DeliveryType::PudoDelivery,
                'pudo_id' => $pudo28May->id,
                'pudo_shelf' => 'A3',
                'status' => PackageStatus::ReadyForPickup,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::GeneralGoods,
                'price' => 58.00,
                'currency' => Currency::AZN,
                'store_id' => $storeAmazon->id,
                'products' => [['name' => 'Summer Dress', 'category_id' => $clothing->id, 'quantity' => 1, 'price' => 58.00, 'currency' => Currency::AZN]],
                'receiver' => ['name' => 'Leyla Qasimova', 'address' => '28 May Pudo pickup', 'phone_number' => '0505556677'],
            ],
            [
                'tracking_number' => 'TRACKDEMO006',
                'customer_id' => $customerAbcTrading->id,
                'user_id' => $users['aysel@example.com']->id,
                'delivery_type' => DeliveryType::HomeDelivery,
                'status' => PackageStatus::OutForDelivery,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::Liquid,
                'price' => 22.00,
                'currency' => Currency::AZN,
                'lm_bag_id' => $lmBag->id,
                'products' => [['name' => 'Perfume 100ml', 'category_id' => $cosmetics->id, 'quantity' => 1, 'price' => 22.00, 'currency' => Currency::AZN]],
                'receiver' => ['name' => 'Aysel Aliyeva', 'address' => '28 May küç. 12, Baku', 'phone_number' => '0501112233'],
            ],
            [
                'tracking_number' => 'TRACKDEMO007',
                'customer_id' => $customerTrendyol->id,
                'user_id' => $users['nigar@example.com']->id,
                'delivery_type' => DeliveryType::PudoDelivery,
                'pudo_id' => $pudoKadikoy->id,
                'status' => PackageStatus::Delivered,
                'status_updated_at' => now()->subDay(),
                'origin_warehouse_id' => $bakuWarehouse->id,
                'destination_warehouse_id' => $istanbulWarehouse->id,
                'type' => PackageType::GeneralGoods,
                'price' => 40.00,
                'currency' => Currency::TRY,
                'products' => [['name' => 'Notebook', 'category_id' => $electronics->id, 'quantity' => 3, 'price' => 13.33, 'currency' => Currency::TRY]],
                'receiver' => ['name' => 'Nigar Huseynova', 'address' => 'Kadikoy Pudo pickup', 'phone_number' => '0503334455'],
                'delivered' => true,
            ],
            [
                'tracking_number' => 'TRACKDEMO008',
                'customer_id' => $customerAbcTrading->id,
                'user_id' => $users['tural@example.com']->id,
                'delivery_type' => DeliveryType::HomeDelivery,
                'status' => PackageStatus::Cancelled,
                'origin_warehouse_id' => $istanbulWarehouse->id,
                'destination_warehouse_id' => $bakuWarehouse->id,
                'type' => PackageType::DangerousGoods,
                'price' => 60.00,
                'currency' => Currency::USD,
                'is_paid' => false,
                'products' => [['name' => 'Lithium Battery Pack', 'category_id' => $electronics->id, 'quantity' => 1, 'price' => 60.00, 'currency' => Currency::USD]],
                'receiver' => ['name' => 'Tural Rzayev', 'address' => 'Nizami küç. 20, Baku', 'phone_number' => '0504445566'],
            ],
        ];

        foreach ($packages as $definition) {
            $products = $definition['products'];
            $receiver = $definition['receiver'];
            $customs = $definition['customs'] ?? null;
            $delivered = $definition['delivered'] ?? false;
            unset($definition['products'], $definition['receiver'], $definition['customs'], $definition['delivered']);

            $package = Package::firstOrCreate(
                ['tracking_number' => $definition['tracking_number']],
                [
                    'quantity' => array_sum(array_column($products, 'quantity')),
                    'is_paid' => true,
                    ...$definition,
                ]
            );

            if (! $package->wasRecentlyCreated) {
                continue;
            }

            foreach ($products as $product) {
                PackageProduct::create(['package_id' => $package->id, ...$product]);
            }

            PackageReceiver::create(['package_id' => $package->id, ...$receiver]);

            if ($customs) {
                PackageCustoms::create(['package_id' => $package->id, ...$customs]);
            }

            PackageStatusHistory::create([
                'package_id' => $package->id,
                'status' => PackageStatus::Created,
                'staff_id' => $warehouseStaff->id,
                'warehouse_id' => $package->origin_warehouse_id,
            ]);

            if ($package->status !== PackageStatus::Created) {
                PackageStatusHistory::create([
                    'package_id' => $package->id,
                    'status' => $package->status,
                    'staff_id' => $delivered ? $pudoStaff->id : $warehouseStaff->id,
                    'warehouse_id' => $package->pudo_id ? null : $package->destination_warehouse_id,
                    'pudo_id' => $package->pudo_id,
                ]);
            }
        }

        $this->seedWallets($users, $warehouseStaff);
    }

    /**
     * Seed a TRY + USD wallet per demo user, with top-up deposits and a shipping-payment
     * withdrawal example tied to a package's shipping_price (TRACKDEMO001 and TRACKDEMO002).
     *
     * @param  array<string, User>  $users
     */
    private function seedWallets(array $users, Staff $warehouseStaff): void
    {
        $wallets = [];

        foreach ($users as $email => $user) {
            $wallets[$email][Currency::TRY->value] = UserWallet::firstOrCreate(
                ['user_id' => $user->id, 'currency' => Currency::TRY],
                ['balance' => 0]
            );
            $wallets[$email][Currency::USD->value] = UserWallet::firstOrCreate(
                ['user_id' => $user->id, 'currency' => Currency::USD],
                ['balance' => 0]
            );
        }

        $applyTransaction = function (UserWallet $wallet, WalletTransactionType $type, float $amount, array $attributes): void {
            $balance = round((float) $wallet->balance + ($type === WalletTransactionType::Deposit ? $amount : -$amount), 2);

            UserWalletTransaction::create([
                'user_wallet_id' => $wallet->id,
                'amount' => $amount,
                'currency' => $wallet->currency,
                'balance' => $balance,
                'type' => $type,
                ...$attributes,
            ]);

            $wallet->update(['balance' => $balance]);
        };

        $aysel = $wallets['aysel@example.com'];
        if ($aysel[Currency::USD->value]->wasRecentlyCreated) {
            $applyTransaction($aysel[Currency::USD->value], WalletTransactionType::Deposit, 100.00, [
                'ref_number' => 'WTX-DEMO-001',
                'status' => WalletTransactionStatus::Done,
                'action' => WalletTransactionAction::Gift,
                'source' => WalletTransactionSource::KapitalBank,
                'paid_at' => now()->subDays(5),
            ]);

            $package = Package::where('tracking_number', 'TRACKDEMO001')->first();
            $applyTransaction($aysel[Currency::USD->value], WalletTransactionType::Withdrawal, (float) $package->shipping_price, [
                'ref_number' => 'WTX-DEMO-002',
                'status' => WalletTransactionStatus::Done,
                'action' => WalletTransactionAction::ShippingPayment,
                'source' => WalletTransactionSource::Cash,
                'paid_at' => now()->subDays(4),
                'payable_type' => Package::class,
                'payable_id' => $package->id,
                'staff_id' => $warehouseStaff->id,
            ]);
        }
        if ($aysel[Currency::TRY->value]->wasRecentlyCreated) {
            $applyTransaction($aysel[Currency::TRY->value], WalletTransactionType::Deposit, 50.00, [
                'ref_number' => 'WTX-DEMO-003',
                'status' => WalletTransactionStatus::Done,
                'action' => WalletTransactionAction::Gift,
                'source' => WalletTransactionSource::Paytr,
                'paid_at' => now()->subDays(5),
            ]);
        }

        $elvin = $wallets['elvin@example.com'];
        if ($elvin[Currency::TRY->value]->wasRecentlyCreated) {
            $applyTransaction($elvin[Currency::TRY->value], WalletTransactionType::Deposit, 80.00, [
                'ref_number' => 'WTX-DEMO-004',
                'status' => WalletTransactionStatus::Done,
                'action' => WalletTransactionAction::Gift,
                'source' => WalletTransactionSource::Cash,
                'paid_at' => now()->subDays(3),
            ]);

            $package = Package::where('tracking_number', 'TRACKDEMO002')->first();
            $applyTransaction($elvin[Currency::TRY->value], WalletTransactionType::Withdrawal, (float) $package->shipping_price, [
                'ref_number' => 'WTX-DEMO-005',
                'status' => WalletTransactionStatus::Done,
                'action' => WalletTransactionAction::ShippingPayment,
                'source' => WalletTransactionSource::Pos,
                'paid_at' => now()->subDays(2),
                'payable_type' => Package::class,
                'payable_id' => $package->id,
                'staff_id' => $warehouseStaff->id,
            ]);
        }
        if ($elvin[Currency::USD->value]->wasRecentlyCreated) {
            $applyTransaction($elvin[Currency::USD->value], WalletTransactionType::Deposit, 20.00, [
                'ref_number' => 'WTX-DEMO-006',
                'status' => WalletTransactionStatus::Done,
                'action' => WalletTransactionAction::Gift,
                'source' => WalletTransactionSource::Paytr,
                'paid_at' => now()->subDays(3),
            ]);
        }

        $refNumber = 7;

        foreach (['nigar@example.com', 'tural@example.com', 'leyla@example.com'] as $email) {
            $wallet = $wallets[$email];

            if ($wallet[Currency::TRY->value]->wasRecentlyCreated) {
                $applyTransaction($wallet[Currency::TRY->value], WalletTransactionType::Deposit, 30.00, [
                    'ref_number' => 'WTX-DEMO-'.str_pad((string) $refNumber++, 3, '0', STR_PAD_LEFT),
                    'status' => WalletTransactionStatus::Done,
                    'action' => WalletTransactionAction::Gift,
                    'source' => WalletTransactionSource::Cash,
                    'paid_at' => now()->subDays(2),
                ]);
            }

            if ($wallet[Currency::USD->value]->wasRecentlyCreated) {
                $applyTransaction($wallet[Currency::USD->value], WalletTransactionType::Deposit, 10.00, [
                    'ref_number' => 'WTX-DEMO-'.str_pad((string) $refNumber++, 3, '0', STR_PAD_LEFT),
                    'status' => WalletTransactionStatus::Done,
                    'action' => WalletTransactionAction::Gift,
                    'source' => WalletTransactionSource::Paytr,
                    'paid_at' => now()->subDays(2),
                ]);
            }
        }
    }
}
