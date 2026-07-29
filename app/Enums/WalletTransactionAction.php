<?php

namespace App\Enums;

enum WalletTransactionAction: string
{
    case ShippingPayment = 'shipping_payment';
    case OrderPayment = 'order_payment';
    case Gift = 'gift';
    case Refund = 'refund';
    case Debt = 'debt';
}
