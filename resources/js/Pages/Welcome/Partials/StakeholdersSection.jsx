import { Home, UtensilsCrossed, Store, Sprout, Users, Building } from 'lucide-react';

function TargetCard({ icon: Icon, title, desc }) {
    return (
        <div className="flex items-start gap-4 p-6 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-gray-300 transition-colors">
            <div className="p-3 rounded-xl bg-gray-100 text-gray-700 flex-shrink-0 mt-0.5">
                <Icon size={20} />
            </div>
            <div>
                <h3 className="text-base font-bold text-gray-900">{title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}

export default function StakeholdersSection() {
    return (
        <section className="bg-stone-50/70 border-t border-stone-200/80 py-16 sm:py-20 lg:py-24">
            <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
                <div className="max-w-3xl text-left mb-10 sm:mb-12">
                    <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-600 mb-2">
                        Pemberdayaan Menyeluruh
                    </p>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                        Ekosistem Kolaboratif Desa yang Saling Menguntungkan
                    </h2>
                    <p className="text-gray-600 text-sm sm:text-base mt-3 leading-relaxed">
                        Menghubungkan seluruh elemen masyarakat dalam satu rantai sirkular terpadu: dari dapur keluarga hingga lumbung BUMDes desa.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                    <TargetCard
                        icon={Home}
                        title="Rumah Tangga"
                        desc="Jual atau barter sisa belanjaan dapur dan masakan harian yang masih layak tanpa terbuang ke tempat sampah."
                    />
                    <TargetCard
                        icon={UtensilsCrossed}
                        title="Warung & Katering"
                        desc="Salurkan porsi makanan berlebih harian dengan diskon cepat agar tetap bernilai ekonomis dan bermanfaat."
                    />
                    <TargetCard
                        icon={Store}
                        title="Toko Kelontong"
                        desc="Jual produk mendekati masa kedaluwarsa dengan potongan harga otomatis sebelum mengalami kerugian total."
                    />
                    <TargetCard
                        icon={Sprout}
                        title="Petani Lokal"
                        desc="Tukar hasil panen melimpah dengan aneka kebutuhan dapur tetangga secara adil tanpa ketergantungan uang tunai."
                    />
                    <TargetCard
                        icon={Users}
                        title="Peternak & Pembudidaya"
                        desc="Dapatkan pasokan pakan ternak dan maggot organik secara konsisten dan gratis tanpa membebani biaya operasional."
                    />
                    <TargetCard
                        icon={Building}
                        title="Pemerintah Desa & BUMDes"
                        desc="Pantau transparansi sirkularitas, penukaran sembako RePoin, dan metrik ketahanan pangan desa secara real-time."
                    />
                </div>
            </div>
        </section>
    );
}
