<?php

namespace App\Enums;

enum WalletTransactionStatus: string
{
    case Pending = 'pending';
    case Failed = 'failed';
    case Done = 'done';
}
