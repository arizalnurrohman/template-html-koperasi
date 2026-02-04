// Data Dummy untuk aplikasi Validasi Pra Sidang

function generateMockData() {
    const names = [
        'Ahmad Subagio', 'Siti Nurhaliza', 'Budi Santoso', 'Dewi Lestari', 
        'Eko Prasetyo', 'Fitri Ayu', 'Gunawan Wibowo', 'Hesti Rahayu',
        'Indra Kurniawan', 'Joko Widodo', 'Kartika Sari', 'Luki Hartono',
        'Mega Waty', 'Nur Hasanah', 'Oki Setiawan', 'Putri Maulana',
        'Rudi Hartono', 'Sari Dewi', 'Tono Sutrisno', 'Umi Kulsum'
    ];
    
    const agencies = [
        'Kementerian Dalam Negeri', 'Kementerian Hukum dan HAM', 'Kementerian Keuangan',
        'Kementerian Pendidikan', 'Kementerian Kesehatan', 'Kementerian Perhubungan',
        'Kementerian PUPR', 'Kementerian Pertanian', 'Kementerian Perindustrian',
        'Badan Kepegawaian Negara', 'Badan Pusat Statistik', 'Badan Pengawas Obat dan Makanan'
    ];
    
    const services = ['Kenaikan Pangkat', 'Mutasi', 'Pensiun', 'Peninjauan Masa Kerja'];
    const statuses = ['Valid', 'Revisi', 'Menunggu', 'Approval Manager'];
    const validators = ['Budi Santoso', 'Siti Rahayu', 'Ahmad Yani', 'Dewi Anggraini', '-'];
    
    const data = [];
    
    for (let i = 1; i <= 50; i++) {
        const name = names[Math.floor(Math.random() * names.length)];
        const nameParts = name.split(' ');
        const initials = nameParts[0].charAt(0) + (nameParts[1] ? nameParts[1].charAt(0) : nameParts[0].charAt(1));
        
        // Generate random dates within the last 30 days
        const receivedDate = new Date();
        receivedDate.setDate(receivedDate.getDate() - Math.floor(Math.random() * 30));
        
        const skDate = new Date(receivedDate);
        skDate.setDate(skDate.getDate() + Math.floor(Math.random() * 10));
        
        data.push({
            id: i,
            name: name,
            nip: '19' + (8000000 + i) + (2000000 + i) + '000' + i,
            initials: initials,
            date_received: receivedDate.toISOString().split('T')[0],
            agency: agencies[Math.floor(Math.random() * agencies.length)],
            service: services[Math.floor(Math.random() * services.length)],
            status: statuses[Math.floor(Math.random() * statuses.length)],
            validator: validators[Math.floor(Math.random() * validators.length)],
            job: 'Pegawai Negeri Sipil',
            unit: 'Bidang Kepegawaian',
            date_sk: Math.random() > 0.3 ? skDate.toISOString().split('T')[0] : null,
            documentsx: JSON.stringify([
                { title: 'Surat Pengantar Instansi', object: 'surat_pengantar.pdf' },
                { title: 'SK Pangkat Terakhir', object: 'sk_pangkat.pdf' },
                { title: 'Ijazah & Transkrip Nilai', object: 'ijazah.pdf' },
                { title: 'Penilaian Kinerja (SKP)', object: 'skp_2024.pdf' }
            ])
        });
    }
    
    return data;
}

// Data dummy tambahan untuk aplikasi
const dummyData = {
    users: [
        { id: 1, name: 'Yuka', role: 'Administrator', email: 'yuka@bkn.go.id' },
        { id: 2, name: 'Budi Santoso', role: 'Validator', email: 'budi@bkn.go.id' },
        { id: 3, name: 'Siti Rahayu', role: 'Manager', email: 'siti@bkn.go.id' }
    ],
    
    services: [
        { id: 1, name: 'Kenaikan Pangkat', code: 'KP', description: 'Usulan kenaikan pangkat pegawai' },
        { id: 2, name: 'Mutasi', code: 'MUT', description: 'Usulan mutasi pegawai' },
        { id: 3, name: 'Pensiun', code: 'PEN', description: 'Usulan pensiun pegawai' },
        { id: 4, name: 'Peninjauan Masa Kerja', code: 'PMK', description: 'Usulan peninjauan masa kerja' }
    ],
    
    agencies: [
        { id: 1, name: 'Kementerian Dalam Negeri', code: 'KEMENDAGRI' },
        { id: 2, name: 'Kementerian Hukum dan HAM', code: 'KEMENKUMHAM' },
        { id: 3, name: 'Kementerian Keuangan', code: 'KEMENKEU' },
        { id: 4, name: 'Kementerian Pendidikan', code: 'KEMENDIKBUD' },
        { id: 5, name: 'Badan Kepegawaian Negara', code: 'BKN' }
    ],
    
    documents: [
        { id: 1, name: 'Surat Pengantar Instansi', required: true, format: 'PDF' },
        { id: 2, name: 'SK Pangkat Terakhir', required: true, format: 'PDF' },
        { id: 3, name: 'Ijazah & Transkrip Nilai', required: true, format: 'PDF' },
        { id: 4, name: 'Penilaian Kinerja (SKP)', required: true, format: 'PDF' },
        { id: 5, name: 'Kartu Pegawai', required: false, format: 'PDF' },
        { id: 6, name: 'Surat Tanda Lapor Diri', required: false, format: 'PDF' }
    ]
};

// Export untuk penggunaan modul (jika menggunakan ES6 modules)
// export { generateMockData, dummyData };

// Untuk penggunaan tradisional, buat tersedia secara global
window.generateMockData = generateMockData;
window.dummyData = dummyData;