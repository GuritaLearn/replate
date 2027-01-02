import { Head } from '@inertiajs/react';
import Toast from '@/Components/Toast';
import Navbar from './Welcome/Partials/Navbar';
import HeroSection from './Welcome/Partials/HeroSection';
import LiveProductsSection from './Welcome/Partials/LiveProductsSection';
import ImpactTicker from './Welcome/Partials/ImpactTicker';
import FourPillarsSection from './Welcome/Partials/FourPillarsSection';
import TimeoutWorkflowSection from './Welcome/Partials/TimeoutWorkflowSection';
import CtaSection from './Welcome/Partials/CtaSection';
import Footer from './Welcome/Partials/Footer';

export default function Welcome({ auth, impact, featuredProducts = [] }) {
    const stats = {
        weightKg: impact?.total_weight_kg ?? 0,
        co2Kg: impact?.total_co2_kg ?? 0,
        meals: impact?.total_meals_saved ?? 0,
        completedTx: impact?.total_completed_tx ?? 0,
        totalUsers: (impact?.total_users ?? 0) + (impact?.total_partners ?? 0),
    };

    return (
        <>
            <Head title="Replate: Marketplace Food Waste di Banyuwangi" />

            <div className="min-h-screen bg-white">
                <Toast />
                <Navbar auth={auth} />
                <HeroSection />
                <LiveProductsSection products={featuredProducts} />
                <FourPillarsSection />
                <TimeoutWorkflowSection />
                <ImpactTicker stats={stats} />
                <CtaSection />
                <Footer />
            </div>
        </>
    );
}