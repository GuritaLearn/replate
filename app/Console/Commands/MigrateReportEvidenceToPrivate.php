<?php

namespace App\Console\Commands;

use App\Models\Report;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class MigrateReportEvidenceToPrivate extends Command
{
    protected $signature = 'reports:migrate-evidence-to-private {--dry-run}';

    protected $description = 'Pindahkan bukti laporan dari penyimpanan publik ke privat';

    public function handle(): int
    {
        $public = Storage::disk('public');
        $private = Storage::disk('private');
        $dryRun = (bool) $this->option('dry-run');
        $migrated = 0;
        $failed = 0;

        Report::query()
            ->select(['id', 'evidence_photo', 'appeal_photo'])
            ->chunkById(100, function ($reports) use ($public, $private, $dryRun, &$migrated, &$failed) {
                foreach ($reports as $report) {
                    foreach ([
                        'reports' => $report->evidence_media_list,
                        'appeals' => $report->appeal_media_list,
                    ] as $folder => $paths) {
                        foreach ($paths as $path) {
                            if (!$this->migratePath($path, $folder, $public, $private, $dryRun)) {
                                $failed++;
                            } elseif (!$dryRun) {
                                $migrated++;
                            }
                        }
                    }
                }
            });

        $this->info(($dryRun ? 'Dry run' : 'Selesai') . ": {$migrated} berkas dipindahkan/diperiksa.");

        if ($failed > 0) {
            $this->error("{$failed} berkas gagal diproses. Periksa pesan di atas, lalu jalankan ulang setelah diperbaiki.");

            return self::FAILURE;
        }

        return self::SUCCESS;
    }

    private function migratePath(mixed $path, string $folder, $public, $private, bool $dryRun): bool
    {
        $prefix = "{$folder}/";
        $filename = is_string($path) ? substr($path, strlen($prefix)) : '';

        if (
            !is_string($path)
            || !str_starts_with($path, $prefix)
            || $filename === ''
            || in_array($filename, ['.', '..'], true)
            || preg_match('/\A[a-zA-Z0-9._-]+\z/', $filename) !== 1
        ) {
            $this->error("Path bukti tidak valid: " . (is_string($path) ? $path : '[non-string]'));

            return false;
        }

        $privateExists = $private->exists($path);
        $publicExists = $public->exists($path);

        if (!$publicExists && $privateExists) {
            return true;
        }

        if (!$publicExists) {
            $this->error("Berkas tidak ditemukan di disk publik maupun privat: {$path}");

            return false;
        }

        if ($dryRun) {
            $this->line("Akan memindahkan: {$path}");

            return true;
        }

        if (!$privateExists) {
            $stream = $public->readStream($path);

            if (!is_resource($stream)) {
                $this->error("Gagal membaca berkas: {$path}");

                return false;
            }

            try {
                $written = $private->writeStream($path, $stream);
            } finally {
                fclose($stream);
            }

            if (!$written || !$private->exists($path)) {
                $this->error("Gagal menyalin berkas ke disk privat: {$path}");

                return false;
            }
        }

        if (!$public->delete($path)) {
            $this->error("Berkas privat tersimpan, tetapi salinan publik gagal dihapus: {$path}");

            return false;
        }

        $this->line("Dipindahkan: {$path}");

        return true;
    }
}
