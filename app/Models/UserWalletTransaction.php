<?php

namespace App\Models;

use App\Enums\Currency;
use App\Enums\WalletTransactionAction;
use App\Enums\WalletTransactionSource;
use App\Enums\WalletTransactionStatus;
use App\Enums\WalletTransactionType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

#[Fillable([
    'user_wallet_id',
    'amount',
    'currency',
    'balance',
    'ref_number',
    'type',
    'status',
    'action',
    'source',
    'paid_at',
    'payable_type',
    'payable_id',
    'staff_id',
    'is_refunded',
    'ref_id',
])]
class UserWalletTransaction extends Model
{
    protected function casts(): array
    {
        return [
            'currency' => Currency::class,
            'type' => WalletTransactionType::class,
            'status' => WalletTransactionStatus::class,
            'action' => WalletTransactionAction::class,
            'source' => WalletTransactionSource::class,
            'amount' => 'decimal:2',
            'balance' => 'decimal:2',
            'paid_at' => 'datetime',
            'is_refunded' => 'boolean',
        ];
    }

    public function wallet(): BelongsTo
    {
        return $this->belongsTo(UserWallet::class, 'user_wallet_id');
    }

    public function payable(): MorphTo
    {
        return $this->morphTo();
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function refundOf(): BelongsTo
    {
        return $this->belongsTo(self::class, 'ref_id');
    }
}
