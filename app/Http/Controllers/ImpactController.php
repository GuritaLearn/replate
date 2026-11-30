<?php

namespace App\Http\Controllers;

use App\Services\ImpactAnalyticsService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ImpactController extends Controller
{
    public function __construct(
        protected ImpactAnalyticsService $impactService
    ) {}

    /**
     * Halaman Publik Portal Dampak Desa & Transparansi Lingkungan
     */
    public function index(): Response
    {
        $impactData = $this->impactService->getGlobalImpact();
        $topContributors = $this->impactService->getLeaderboard(5);

        return Inertia::render('Impact/Index', [
            'impact' => $impactData,
            'topContributors' => $topContributors,
        ]);
    }

    /**
     * Halaman Laporan ESG (Environmental, Social, Governance) & CSR Resmi
     */
    public function report(Request $request): Response
    {
        $period = $request->get('period', 'all');
        $esgData = $this->impactService->getEsgReport($period);
        $globalImpact = $this->impactService->getGlobalImpact();

        return Inertia::render('Impact/Report', [
            'esg' => $esgData,
            'globalImpact' => $globalImpact,
            'currentPeriod' => $period,
        ]);
    }
}
