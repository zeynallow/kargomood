<?php

namespace App\Enums;

enum WalletTransactionSource: string
{
    case KapitalBank = 'kapital_bank';
    case Paytr = 'paytr';
    case Cash = 'cash';
    case Pos = 'pos';
}
