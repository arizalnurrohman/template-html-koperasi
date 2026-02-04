// Application State
const appState = {
    sidebar: {
        desktopOpen: true,
        mobileOpen: false
    },
    preferences: {
        fontSize: 100,
        minFontSize: 85,
        maxFontSize: 125
    },
    participants: [],
    filteredParticipants: [],
    currentPage: 1,
    rowsPerPage: 8,
    searchQuery: '',
    filters: {
        service: '',
        status: ''
    }
};

// DOM Elements
const elements = {
    sidebar: document.getElementById('sidebar'),
    sidebarOverlay: document.getElementById('sidebarOverlay'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    mainContent: document.getElementById('mainContent'),
    decreaseFont: document.getElementById('decreaseFont'),
    increaseFont: document.getElementById('increaseFont'),
    fontSizeDisplay: document.getElementById('fontSizeDisplay'),
    searchInput: document.getElementById('searchInput'),
    totalParticipants: document.getElementById('totalParticipants'),
    participantCards: document.getElementById('participantCards'),
    rowsPerPage: document.getElementById('rowsPerPage'),
    pagination: document.getElementById('pagination'),
    currentItems: document.getElementById('currentItems'),
    totalItems: document.getElementById('totalItems'),
    filterService: document.getElementById('filterService'),
    filterStatus: document.getElementById('filterStatus'),
    resetFilter: document.getElementById('resetFilter'),
    applyFilter: document.getElementById('applyFilter'),
    detailModal: new bootstrap.Modal(document.getElementById('detailModal'))
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeSidebar();
    initializeFontSizeControls();
    initializeFilters();
    loadParticipants();
});

// Sidebar Functions
function initializeSidebar() {
    elements.sidebarToggle.addEventListener('click', function() {
        if (window.innerWidth >= 992) {
            appState.sidebar.desktopOpen = !appState.sidebar.desktopOpen;
            updateSidebar();
        } else {
            appState.sidebar.mobileOpen = !appState.sidebar.mobileOpen;
            updateSidebar();
        }
    });
    
    elements.sidebarOverlay.addEventListener('click', function() {
        appState.sidebar.mobileOpen = false;
        updateSidebar();
    });
    
    document.addEventListener('click', function(event) {
        if (window.innerWidth < 992 && 
            appState.sidebar.mobileOpen && 
            !elements.sidebar.contains(event.target) && 
            !elements.sidebarToggle.contains(event.target)) {
            appState.sidebar.mobileOpen = false;
            updateSidebar();
        }
    });
    
    window.addEventListener('resize', updateSidebar);
}

function updateSidebar() {
    if (window.innerWidth >= 992) {
        if (appState.sidebar.desktopOpen) {
            elements.sidebar.classList.remove('sidebar-collapsed');
            elements.mainContent.classList.add('main-content-expanded');
        } else {
            elements.sidebar.classList.add('sidebar-collapsed');
            elements.mainContent.classList.remove('main-content-expanded');
        }
        elements.sidebarOverlay.style.display = 'none';
    } else {
        if (appState.sidebar.mobileOpen) {
            elements.sidebar.classList.add('sidebar-mobile-open');
            elements.sidebarOverlay.style.display = 'block';
        } else {
            elements.sidebar.classList.remove('sidebar-mobile-open');
            elements.sidebarOverlay.style.display = 'none';
        }
        elements.mainContent.classList.remove('main-content-expanded');
    }
}

// Font Size Controls
function initializeFontSizeControls() {
    updateFontSizeDisplay();
    
    elements.decreaseFont.addEventListener('click', function() {
        if (appState.preferences.fontSize > appState.preferences.minFontSize) {
            appState.preferences.fontSize -= 5;
            updateFontSize();
        }
    });
    
    elements.increaseFont.addEventListener('click', function() {
        if (appState.preferences.fontSize < appState.preferences.maxFontSize) {
            appState.preferences.fontSize += 5;
            updateFontSize();
        }
    });
}

function updateFontSize() {
    document.body.style.fontSize = appState.preferences.fontSize + '%';
    updateFontSizeDisplay();
}

function updateFontSizeDisplay() {
    elements.fontSizeDisplay.textContent = appState.preferences.fontSize + '%';
    
    elements.decreaseFont.disabled = appState.preferences.fontSize <= appState.preferences.minFontSize;
    elements.increaseFont.disabled = appState.preferences.fontSize >= appState.preferences.maxFontSize;
}

// Filter Functions
function initializeFilters() {
    // Search input
    elements.searchInput.addEventListener('input', function() {
        appState.searchQuery = this.value.toLowerCase();
        appState.currentPage = 1;
        filterParticipants();
        renderParticipants();
    });
    
    // Rows per page
    elements.rowsPerPage.addEventListener('change', function() {
        appState.rowsPerPage = this.value === 'all' ? 'all' : parseInt(this.value);
        appState.currentPage = 1;
        renderParticipants();
    });
    
    // Reset filter
    elements.resetFilter.addEventListener('click', function() {
        elements.filterService.value = '';
        elements.filterStatus.value = '';
        appState.filters = { service: '', status: '' };
        appState.currentPage = 1;
        filterParticipants();
        renderParticipants();
    });
    
    // Apply filter
    elements.applyFilter.addEventListener('click', function() {
        appState.filters.service = elements.filterService.value;
        appState.filters.status = elements.filterStatus.value;
        appState.currentPage = 1;
        filterParticipants();
        renderParticipants();
    });
}

function filterParticipants() {
    let filtered = [...appState.participants];
    
    // Apply search filter
    if (appState.searchQuery) {
        filtered = filtered.filter(participant => {
            return participant.name.toLowerCase().includes(appState.searchQuery) ||
                   participant.nip.toLowerCase().includes(appState.searchQuery) ||
                   participant.agency.toLowerCase().includes(appState.searchQuery);
        });
    }
    
    // Apply service filter
    if (appState.filters.service) {
        filtered = filtered.filter(participant => participant.service === appState.filters.service);
    }
    
    // Apply status filter
    if (appState.filters.status) {
        filtered = filtered.filter(participant => participant.status === appState.filters.status);
    }
    
    appState.filteredParticipants = filtered;
    updateParticipantCount();
}

function updateParticipantCount() {
    const total = appState.filteredParticipants.length;
    elements.totalParticipants.textContent = total;
    elements.totalItems.textContent = total;
}

// Load Participants Data
function loadParticipants() {
    // Simulate API call delay
    setTimeout(() => {
        // Data sesuai dengan contoh
        appState.participants = [
            {
                id: 1,
                initials: 'Jo',
                name: 'Joko Widodo',
                nip: '198001012010011009',
                agency: 'Setda',
                unit: 'Umum',
                job: 'Arsiparis',
                service: 'Kenaikan Pangkat',
                detail: 'Reguler',
                status: 'Menunggu',
                date_received: '2025-10-26'
            },
            {
                id: 2,
                initials: 'Ja',
                name: 'Jaka Wibawa',
                nip: '198001012010011008',
                agency: 'Setda',
                unit: 'Umum',
                job: 'Arsiparis',
                service: 'Kenaikan Pangkat',
                detail: 'Reguler',
                status: 'Menunggu',
                date_received: '2025-10-26'
            },
            {
                id: 3,
                initials: 'De',
                name: 'Dewi Sartika',
                nip: '199505052019032010',
                agency: 'Dinas Kesehatan',
                unit: 'Pelayanan Medis',
                job: 'Perawat Penyelia',
                service: 'Izin Belajar',
                detail: 'Magister (S2)',
                status: 'Proses',
                date_received: '2025-10-25'
            },
            {
                id: 4,
                initials: 'Dr',
                name: 'Dr. Budi Santoso',
                nip: '198503202010011005',
                agency: 'Kemendikbud',
                unit: 'Ditjen Dikti',
                job: 'Pranata Komputer Madya',
                service: 'Pencantuman Gelar',
                detail: 'Doktor (S3)',
                status: 'Menunggu',
                date_received: '2025-10-24'
            },
            {
                id: 5,
                initials: 'Ir',
                name: 'Ir. Rahmat Hidayat',
                nip: '198205052008011012',
                agency: 'Dinas PU',
                unit: 'Wilayah I',
                job: 'Auditor',
                service: 'Ujian Dinas',
                detail: 'Tingkat I',
                status: 'Valid',
                date_received: '2025-10-22'
            },
            {
                id: 6,
                initials: 'Si',
                name: 'Siti Aminah, S.Kom',
                nip: '199011122015022003',
                agency: 'Bappeda',
                unit: 'Sekretariat',
                job: 'Analis Kebijakan',
                service: 'Kenaikan Pangkat',
                detail: 'Pilihan Struktural',
                status: 'Revisi',
                date_received: '2025-10-20'
            },
            {
                id: 7,
                initials: 'Nu',
                name: 'Nuke Nugraha',
                nip: '196606151987111001',
                agency: 'Kementerian Pendidikan',
                unit: 'Inspektorat',
                job: 'Auditor Madya',
                service: 'Pensiun',
                detail: 'BUP',
                status: 'Selesai',
                date_received: '2025-01-22'
            },
            {
                id: 8,
                initials: 'He',
                name: 'Heru Nugraha',
                nip: '196606151987111002',
                agency: 'Kementerian Pendidikan',
                unit: 'Inspektorat',
                job: 'Auditor Madya',
                service: 'Pensiun',
                detail: 'BUP',
                status: 'Selesai',
                date_received: '2025-01-22'
            },
            {
                id: 9,
                initials: 'De',
                name: 'Dewa Kartono',
                nip: '199505052019032009',
                agency: 'Dinas Kesehatan',
                unit: 'Pelayanan Medis',
                job: 'Perawat Penyelia',
                service: 'Izin Belajar',
                detail: 'Magister (S2)',
                status: 'Proses',
                date_received: '2025-10-25'
            }
        ];
        
        appState.filteredParticipants = [...appState.participants];
        
        // Render initial data
        renderParticipants();
        updateParticipantCount();
    }, 1000);
}

// Render Participants Cards
function renderParticipants() {
    let participantsToShow = appState.filteredParticipants;
    
    // Calculate pagination
    let totalPages = 1;
    let startIndex = 0;
    
    if (appState.rowsPerPage !== 'all') {
        const rowsPerPage = parseInt(appState.rowsPerPage);
        totalPages = Math.ceil(participantsToShow.length / rowsPerPage);
        
        if (appState.currentPage > totalPages) {
            appState.currentPage = totalPages || 1;
        }
        
        startIndex = (appState.currentPage - 1) * rowsPerPage;
        participantsToShow = participantsToShow.slice(startIndex, startIndex + rowsPerPage);
    }
    
    // Update current items count
    elements.currentItems.textContent = participantsToShow.length;
    
    // Generate cards HTML
    let cardsHTML = '';
    
    if (participantsToShow.length === 0) {
        cardsHTML = `
            <div class="col-12">
                <div class="text-center py-12 text-slate-400">
                    <i class="bi bi-emoji-frown display-4 mb-3 opacity-50"></i>
                    <p class="h5 fw-bold mb-2">Tidak ada peserta sidang</p>
                    <p class="text-slate-500">Tidak ditemukan peserta sidang sesuai dengan filter yang dipilih.</p>
                </div>
            </div>
        `;
    } else {
        participantsToShow.forEach(participant => {
            const statusClass = getStatusClass(participant.status);
            const formattedDate = formatDate(participant.date_received);
            
            cardsHTML += `
                <div class="col-xl-3 col-lg-6 col-md-6">
                    <div class="card border-0 shadow-sm h-100 hover-shadow transition-all">
                        <div class="card-body p-4">
                            <!-- Card Header -->
                            <div class="d-flex justify-content-between align-items-start mb-4">
                                <div class="d-flex align-items-center gap-3">
                                    <div class="participant-avatar-medium">
                                        ${participant.initials}
                                    </div>
                                    <div>
                                        <h5 class="fw-bold text-slate-800 mb-1">${participant.name}</h5>
                                        <p class="text-slate-500 font-monospace small mb-0">${participant.nip}</p>
                                    </div>
                                </div>
                                <span class="badge ${statusClass}">${participant.status}</span>
                            </div>
                            
                            <!-- Card Content -->
                            <div class="space-y-3">
                                <div class="d-flex align-items-start gap-3">
                                    <i class="bi bi-building text-slate-400 mt-1"></i>
                                    <div>
                                        <p class="x-small fw-bold text-slate-400 text-uppercase mb-1">Instansi</p>
                                        <p class="small fw-medium text-slate-700">${participant.agency}</p>
                                    </div>
                                </div>
                                
                                <div class="d-flex align-items-start gap-3">
                                    <i class="bi bi-briefcase text-slate-400 mt-1"></i>
                                    <div>
                                        <p class="x-small fw-bold text-slate-400 text-uppercase mb-1">Layanan</p>
                                        <div class="d-flex align-items-center gap-2">
                                            <span class="small fw-bold text-slate-700">${participant.service}</span>
                                            <span class="badge bg-slate-100 text-slate-600 border border-slate-200 x-small">${participant.detail}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="d-flex align-items-start gap-3">
                                    <i class="bi bi-calendar text-slate-400 mt-1"></i>
                                    <div>
                                        <p class="x-small fw-bold text-slate-400 text-uppercase mb-1">Tanggal Usulan</p>
                                        <p class="small fw-medium text-slate-700">${formattedDate}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Card Footer -->
                            <div class="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">

                                <!-- Tanggal (kiri) -->
                                <small class="text-muted">
                                    12 Januari 2026
                                </small>

                                <!-- Tombol (kanan) -->
                                <button
                                    class="btn btn-sm btn-outline-pink d-flex align-items-center gap-2"
                                    onclick="openDetailModal(${participant.id})"
                                >
                                    <span>Lihat Detail</span>
                                    <i class="bi bi-chevron-right"></i>
                                </button>

                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    elements.participantCards.innerHTML = cardsHTML;
    
    // Render pagination
    renderPagination(totalPages);
}

function getStatusClass(status) {
    switch(status) {
        case 'Valid':
        case 'Selesai':
            return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
        case 'Revisi':
            return 'bg-red-100 text-red-700 border border-red-200';
        case 'Menunggu':
        case 'Proses':
            return 'bg-amber-100 text-amber-700 border border-amber-200';
        default:
            return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
}

function formatDate(dateString) {
    if (!dateString || dateString === '-') return '-';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function renderPagination(totalPages) {
    if (appState.rowsPerPage === 'all' || totalPages <= 1) {
        elements.pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <li class="page-item ${appState.currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="goToPage(${appState.currentPage - 1}); return false;">
                <i class="bi bi-chevron-left"></i>
            </a>
        </li>
    `;
    
    // Page numbers
    const maxPagesToShow = 5;
    let startPage = Math.max(1, appState.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <li class="page-item ${i === appState.currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a>
            </li>
        `;
    }
    
    // Next button
    paginationHTML += `
        <li class="page-item ${appState.currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="goToPage(${appState.currentPage + 1}); return false;">
                <i class="bi bi-chevron-right"></i>
            </a>
        </li>
    `;
    
    elements.pagination.innerHTML = paginationHTML;
}

function goToPage(page) {
    if (page < 1 || page > Math.ceil(appState.filteredParticipants.length / (appState.rowsPerPage === 'all' ? 1 : appState.rowsPerPage))) {
        return;
    }
    
    appState.currentPage = page;
    renderParticipants();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Detail Modal Functions
function openDetailModal(participantId) {
    const participant = appState.participants.find(p => p.id === participantId);
    if (!participant) return;
    
    // Update modal content
    document.getElementById('modalInitials').textContent = participant.initials;
    document.getElementById('modalName').textContent = participant.name;
    document.getElementById('modalNip').textContent = participant.nip;
    document.getElementById('modalUnit').textContent = participant.unit;
    document.getElementById('modalAgency').textContent = participant.agency;
    document.getElementById('modalJob').textContent = participant.job;
    document.getElementById('modalService').textContent = participant.service;
    document.getElementById('modalStatus').textContent = participant.status;
    document.getElementById('modalDetail').textContent = participant.detail;
    document.getElementById('modalDate').textContent = formatDate(participant.date_received);
    
    // Load documents
    loadDocuments();
    
    // Show modal
    elements.detailModal.show();
}

function loadDocuments() {
    const documents = [
        { title: 'Surat Pengantar Instansi', file: 'surat_pengantar.pdf' },
        { title: 'SK Pangkat Terakhir', file: 'sk_pangkat.pdf' },
        { title: 'Ijazah & Transkrip Nilai', file: 'ijazah.pdf' },
        { title: 'Penilaian Kinerja (SKP)', file: 'skp_2024.pdf' }
    ];
    
    document.getElementById('docCount').textContent = `${documents.length} Dokumen`;
    
    let accordionHTML = '';
    documents.forEach((doc, index) => {
        accordionHTML += `
            <div class="accordion-item border-0">
                <h2 class="accordion-header">
                    <button class="accordion-button ${index === 0 ? '' : 'collapsed'}" 
                            type="button" 
                            data-bs-toggle="collapse" 
                            data-bs-target="#document${index}"
                            aria-expanded="${index === 0 ? 'true' : 'false'}"
                            aria-controls="document${index}">
                        <div class="d-flex align-items-center gap-3 w-100">
                            <span class="d-flex align-items-center justify-content-center rounded" 
                                  style="width: 32px; height: 32px; background-color: var(--slate-50); border: 1px solid var(--slate-200); color: var(--slate-500); font-size: 0.75rem; font-weight: bold;">
                                ${index + 1}
                            </span>
                            <div>
                                <span class="small fw-bold text-slate-700">${doc.title}</span>
                                <span class="d-block xx-small text-slate-400 mt-1">Wajib diperiksa</span>
                            </div>
                        </div>
                    </button>
                </h2>
                <div id="document${index}" 
                     class="accordion-collapse collapse ${index === 0 ? 'show' : ''}" 
                     data-bs-parent="#documentsAccordion">
                    <div class="accordion-body pt-0">
                        <div class="mt-3 bg-white border border-slate-200 rounded-xl p-3">
                            <div class="ratio ratio-16x9">
                                <div class="d-flex align-items-center justify-content-center bg-slate-100 rounded">
                                    <div class="text-center">
                                        <i class="bi bi-file-earmark-pdf display-4 text-slate-400"></i>
                                        <p class="small text-slate-600 mt-2">Pratinjau dokumen PDF</p>
                                        <button class="btn btn-sm btn-primary mt-2" onclick="openDocument('${doc.file}')">
                                            <i class="bi bi-download me-1"></i> Unduh Dokumen
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    document.getElementById('documentsAccordion').innerHTML = accordionHTML;
}

function openDocument(filename) {
    // In a real application, this would open/download the actual file
    alert(`Membuka dokumen: ${filename}\n\nCatatan: Ini hanya simulasi. Di aplikasi nyata, dokumen akan dibuka/diunduh.`);
}

// Make functions available globally
window.goToPage = goToPage;
window.openDetailModal = openDetailModal;
window.openDocument = openDocument;