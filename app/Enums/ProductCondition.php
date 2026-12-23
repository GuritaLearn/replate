<?php

namespace App\Enums;

enum ProductCondition: string
{
    case LAYAK_KONSUMSI = 'layak_konsumsi';
    case LAYAK_OLAH = 'layak_olah';
    case LAYAK_PAKAN_KOMPOS = 'layak_pakan_kompos';

    public function label(): string
    {
        return match ($this) {
            self::LAYAK_KONSUMSI => 'Layak Konsumsi Langsung',
            self::LAYAK_OLAH => 'Layak Konsumsi, Perlu Dimasak / Diolah',
            self::LAYAK_PAKAN_KOMPOS => 'Pakan Hewan atau Kompos — Tidak untuk Manusia',
        };
    }

    public function shortLabel(): string
    {
        return match ($this) {
            self::LAYAK_KONSUMSI => 'Siap Konsumsi',
            self::LAYAK_OLAH => 'Perlu Dimasak',
            self::LAYAK_PAKAN_KOMPOS => 'Pakan Hewan / Kompos',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::LAYAK_KONSUMSI => 'Masih aman dan siap dimakan atau diminum tanpa dimasak ulang.',
            self::LAYAK_OLAH => 'Aman untuk manusia jika dimasak atau diolah hingga matang sebelum dikonsumsi.',
            self::LAYAK_PAKAN_KOMPOS => 'Tidak untuk konsumsi manusia. Gunakan khusus sebagai pakan hewan atau bahan kompos.',
        };
    }

    public static function options(): array
    {
        return array_map(static fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
            'short_label' => $case->shortLabel(),
            'description' => $case->description(),
        ], self::cases());
    }
}
