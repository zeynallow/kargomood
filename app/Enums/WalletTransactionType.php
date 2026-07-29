<?php

namespace App\Enums;

enum WalletTransactionType: string
{
    case Withdrawal = 'withdrawal';
    case Deposit = 'deposit';
}
