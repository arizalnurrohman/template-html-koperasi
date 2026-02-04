// Application State untuk Masa Sidang
const masaSidangState = {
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
    currentFilter: 'all'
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
    participantCount: document.getElementById('participantCount'),
    participantCards: document.getElementById('participantCards'),
    rowsPerPage: document.getElementById('rowsPerPage'),
    paginationControls: document.getElementById('paginationControls'),
    currentRows: document.getElementById('currentRows')
};

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeSidebar();
    initializeFontSizeControls();
    initializeFilters();
    loadParticipants();
});

// Sidebar functionality
function initializeSidebar() {
    elements.sidebarToggle.addEventListener('click', function() {
        if (window.innerWidth >= 992) {
            masaSidangState.sidebar.desktopOpen = !masaSidangState.sidebar.desktopOpen;
            updateSidebar();
        } else {
            masaSidangState.sidebar.mobileOpen = !masaSidangState.sidebar.mobileOpen;
            updateSidebar();
        }
    });
    
    elements.sidebarOverlay.addEventListener('click', function() {
        masaSidangState.sidebar.mobileOpen = false;
        updateSidebar();
    });
    
    document.addEventListener('click', function(event) {
        if (window.innerWidth < 992 && 
            masaSidangState.sidebar.mobileOpen && 
            !elements.sidebar.contains(event.target) && 
            !elements.sidebarToggle.contains(event.target)) {
            masaSidangState.sidebar.mobileOpen = false;
            updateSidebar();
        }
    });
    
    window.addEventListener('resize', updateSidebar);
}

function updateSidebar() {
    if (window.innerWidth >= 992) {
        if (masaSidangState.sidebar.desktopOpen) {
            elements.sidebar.classList.remove('sidebar-collapsed');
            elements.mainContent.classList.add('main-content-expanded');
        } else {
            elements.sidebar.classList.add('sidebar-collapsed');
            elements.mainContent.classList.remove('main-content-expanded');
        }
        elements.sidebarOverlay.style.display = 'none';
    } else {
        if (masaSidangState.sidebar.mobileOpen) {
            elements.sidebar.classList.add('sidebar-mobile-open');
            elements.sidebarOverlay.style.display = 'block';
        } else {
            elements.sidebar.classList.remove('sidebar-mobile-open');
            elements.sidebarOverlay.style.display = 'none';
        }
        elements.mainContent.classList.remove('main-content-expanded');
    }
}

// Font size controls
function initializeFontSizeControls() {
    updateFontSizeDisplay();
    
    elements.decreaseFont.addEventListener('click', function() {
        if (masaSidangState.preferences.fontSize > masaSidangState.preferences.minFontSize) {
            masaSidangState.preferences.fontSize -= 5;
            updateFontSize();
        }
    });
    
    elements.increaseFont.addEventListener('click', function() {
        if (masaSidangState.preferences.fontSize < masaSidangState.preferences.maxFontSize) {
            masaSidangState.preferences.fontSize += 5;
            updateFontSize();
        }
    });
}

function updateFontSize() {
    document.body.style.fontSize = masaSidangState.preferences.fontSize + '%';
    updateFontSizeDisplay();
}

function updateFontSizeDisplay() {
    elements.fontSizeDisplay.textContent = masaSidangState.preferences.fontSize + '%';
    
    elements.decreaseFont.disabled = masaSidangState.preferences.fontSize <= masaSidangState.preferences.minFontSize;
    elements.increaseFont.disabled = masaSidangState.preferences.fontSize >= masaSidangState.preferences.maxFontSize;
}

// Filter functionality
function initializeFilters() {
    // Search input
    elements.searchInput.addEventListener('input', function() {
        masaSidangState.searchQuery = this.value.toLowerCase();
        masaSidangState.currentPage = 1;
        filterParticipants();
        renderParticipants();
    });
    
    // Rows per page
    elements.rowsPerPage.addEventListener('change', function() {
        masaSidangState.rowsPerPage = this.value === 'all' ? 'all' : parseInt(this.value);
        masaSidangState.currentPage = 1;
        renderParticipants();
    });
}

function filterByDate(range) {
    const today = new Date();
    const filtered = masaSidangState.participants.filter(participant => {
        if (!participant.sidangDate) return false;
        
        const sidangDate = new Date(participant.sidangDate);
        
        switch(range) {
            case 'today':
                return sidangDate.toDateString() === today.toDateString();
            case 'week':
                const oneWeekAgo = new Date(today);
                oneWeekAgo.setDate(today.getDate() - 7);
                return sidangDate >= oneWeekAgo && sidangDate <= today;
            case 'month':
                const oneMonthAgo = new Date(today);
                oneMonthAgo.setMonth(today.getMonth() - 1);
                return sidangDate >= oneMonthAgo && sidangDate <= today;
            default:
                return true;
        }
    });
    
    masaSidangState.filteredParticipants = filtered;
    masaSidangState.currentPage = 1;
    renderParticipants();
    updateParticipantCount();
}

function filterByStatus(status) {
    masaSidangState.currentFilter = status;
    
    if (status === 'all') {
        masaSidangState.filteredParticipants = [...masaSidangState.participants];
    } else {
        masaSidangState.filteredParticipants = masaSidangState.participants.filter(participant => {
            if (status === 'pending') return participant.status === 'pending';
            if (status === 'ongoing') return participant.status === 'ongoing';
            if (status === 'completed') return participant.status === 'completed';
            return true;
        });
    }
    
    masaSidangState.currentPage = 1;
    renderParticipants();
    updateParticipantCount();
}

function filterParticipants() {
    if (!masaSidangState.searchQuery) {
        masaSidangState.filteredParticipants = [...masaSidangState.participants];
        return;
    }
    
    masaSidangState.filteredParticipants = masaSidangState.participants.filter(participant => {
        return participant.name.toLowerCase().includes(masaSidangState.searchQuery) ||
               participant.nip.toLowerCase().includes(masaSidangState.searchQuery) ||
               participant.agency.toLowerCase().includes(masaSidangState.searchQuery);
    });
}

// Load participants data
function loadParticipants() {
    // Simulate API call
    setTimeout(() => {
        // Data sesuai dengan contoh yang diberikan
        masaSidangState.participants = [
            {
                id: 1,
                initials: 'Jo',
                name: 'Joko Widodo',
                nip: '198001012010011009',
                agency: 'Setda',
                service: 'Kenaikan Pangkat',
                additionalInfo: null,
                sidangDate: null,
                status: 'pending',
                hasDetail: true
            },
            {
                id: 2,
                initials: 'Ja',
                name: 'Jaka Wibawa',
                nip: '198001012010011008',
                agency: 'Setda',
                service: 'Kenaikan Pangkat',
                additionalInfo: null,
                sidangDate: null,
                status: 'pending',
                hasDetail: true
            },
            {
                id: 3,
                initials: 'De',
                name: 'Dewi Sartika',
                nip: '199505052019032010',
                agency: 'Dinas Kesehatan',
                service: 'Izin Belajar',
                additionalInfo: 'Magister (S2)',
                sidangDate: '2025-10-25',
                status: 'pending',
                hasDetail: true
            },
            {
                id: 4,
                initials: 'Dr',
                name: 'Dr. Budi Santoso',
                nip: '198503020101110005',
                agency: 'Kemendikbud',
                service: 'Pencantuman Gelar',
                additionalInfo: 'Doktor (S3)',
                sidangDate: '2025-10-24',
                status: 'pending',
                hasDetail: true
            },
            {
                id: 5,
                initials: 'Ir',
                name: 'Ir. Rahmat Hidayat',
                nip: '198205052018081012',
                agency: 'Dinas PU',
                service: 'Ujian Dinas',
                additionalInfo: 'Tingkat I',
                sidangDate: '2025-10-22',
                status: 'pending',
                hasDetail: true
            },
            {
                id: 6,
                initials: 'Si',
                name: 'Siti Aminah, S.Kom',
                nip: '199111220152022003',
                agency: 'Bappeda',
                service: 'Kenaikan Pangkat',
                additionalInfo: 'Pilihan Struktural',
                sidangDate: '2025-10-20',
                status: 'pending',
                hasDetail: true
            },
            {
                id: 7,
                initials: 'Nu',
                name: 'Nuke Nugraha',
                nip: '196606151987111001',
                agency: 'Kementerian Pendidikan',
                service: 'Pensiun',
                additionalInfo: 'BUP',
                sidangDate: '2025-01-22',
                status: 'completed',
                hasDetail: true
            },
            {
                id: 8,
                initials: 'An',
                name: 'Andi Wijaya',
                nip: '199002022018091002',
                agency: 'Dinas Perhubungan',
                service: 'Mutasi',
                additionalInfo: 'Rotasi Jabatan',
                sidangDate: '2025-10-18',
                status: 'ongoing',
                hasDetail: true
            },
            {
                id: 9,
                initials: 'Fi',
                name: 'Fitri Ayu Lestari',
                nip: '199303032019042003',
                agency: 'Badan Kepegawaian',
                service: 'Kenaikan Pangkat',
                additionalInfo: null,
                sidangDate: '2025-10-15',
                status: 'completed',
                hasDetail: true
            }
        ];
        
        masaSidangState.filteredParticipants = [...masaSidangState.participants];
        
        // Render participants
        renderParticipants();
        updateParticipantCount();
    }, 1000);
}

// Render participants
function renderParticipants() {
    let participantsToShow = masaSidangState.filteredParticipants;
    
    // Calculate pagination
    let totalPages = 1;
    let startIndex = 0;
    
    if (masaSidangState.rowsPerPage !== 'all') {
        const rowsPerPage = parseInt(masaSidangState.rowsPerPage);
        totalPages = Math.ceil(participantsToShow.length / rowsPerPage);
        
        if (masaSidangState.currentPage > totalPages) {
            masaSidangState.currentPage = totalPages || 1;
        }
        
        startIndex = (masaSidangState.currentPage - 1) * rowsPerPage;
        participantsToShow = participantsToShow.slice(startIndex, startIndex + rowsPerPage);
    }
    
    // Update current rows display
    elements.currentRows.textContent = participantsToShow.length;
    
    // Generate cards HTML
    let cardsHTML = '';
    
    if (participantsToShow.length === 0) {
        cardsHTML = `
            <div class="text-center py-12 text-slate-400">
                <i class="bi bi-calendar-x display-4 mb-3 opacity-50"></i>
                <p class="h5 fw-bold mb-2">Tidak ada peserta sidang</p>
                <p class="text-slate-500">Tidak ditemukan peserta sidang sesuai dengan filter yang dipilih.</p>
            </div>
        `;
    } else {
        participantsToShow.forEach(participant => {
            const statusClass = getStatusClass(participant.status);
            const formattedDate = participant.sidangDate ? formatDate(participant.sidangDate) : null;
            
            cardsHTML += `
                <div class="participant-card">
                    <div class="participant-card-header">
                        <div class="participant-avatar">${participant.initials}</div>
                        <div class="participant-status ${statusClass}">
                            ${getStatusText(participant.status)}
                        </div>
                    </div>
                    
                    <div class="participant-card-body">
                        <h4 class="participant-name">${participant.name}</h4>
                        <p class="participant-nip">${participant.nip}</p>
                        
                        <div class="participant-info">
                            <div class="info-item">
                                <span class="info-label">INSTANSI</span>
                                <span class="info-value">${participant.agency}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">LAYANAN</span>
                                <span class="info-value">${participant.service}</span>
                            </div>
                            ${participant.additionalInfo ? `
                            <div class="info-item">
                                <span class="info-value">${participant.additionalInfo}</span>
                            </div>
                            ` : ''}
                            ${formattedDate ? `
                            <div class="info-item">
                                <span class="info-value">${formattedDate}</span>
                            </div>
                            ` : ''}
                        </div>
                        
                        ${participant.hasDetail ? `
                        <div class="participant-actions">
                            <a href="#" class="detail-link" onclick="showDetail(${participant.id})">
                                Lihat Detail <i class="bi bi-chevron-right"></i>
                            </a>
                        </div>
                        ` : ''}
                    </div>
                </div>
            `;
        });
    }
    
    elements.participantCards.innerHTML = cardsHTML;
    
    // Render pagination controls
    renderPaginationControls(totalPages);
}

function getStatusClass(status) {
    switch(status) {
        case 'pending': return 'status-pending';
        case 'ongoing': return 'status-ongoing';
        case 'completed': return 'status-completed';
        default: return '';
    }
}

function getStatusText(status) {
    switch(status) {
        case 'pending': return 'Belum Dimulai';
        case 'ongoing': return 'Sedang Berlangsung';
        case 'completed': return 'Selesai';
        default: return '';
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function updateParticipantCount() {
    const total = masaSidangState.filteredParticipants.length;
    elements.participantCount.textContent = `Daftar Peserta Sidang: ${total} Pegawai`;
}

function renderPaginationControls(totalPages) {
    if (masaSidangState.rowsPerPage === 'all' || totalPages <= 1) {
        elements.paginationControls.style.display = 'none';
        return;
    }
    
    elements.paginationControls.style.display = 'flex';
    
    let paginationHTML = `
        <button class="btn btn-sm btn-outline-secondary" id="prevPage" ${masaSidangState.currentPage <= 1 ? 'disabled' : ''}>
            Prev
        </button>
        <div class="d-flex gap-1">
    `;
    
    // Show page numbers
    const maxPagesToShow = 5;
    let startPage = Math.max(1, masaSidangState.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="btn btn-sm ${i === masaSidangState.currentPage ? 'btn-primary' : 'btn-outline-secondary'}" 
                    onclick="goToPage(${i})">
                ${i}
            </button>
        `;
    }
    
    paginationHTML += `
        </div>
        <button class="btn btn-sm btn-outline-secondary" id="nextPage" ${masaSidangState.currentPage >= totalPages ? 'disabled' : ''}>
            Next
        </button>
    `;
    
    elements.paginationControls.innerHTML = paginationHTML;
    
    document.getElementById('prevPage')?.addEventListener('click', () => goToPage(masaSidangState.currentPage - 1));
    document.getElementById('nextPage')?.addEventListener('click', () => goToPage(masaSidangState.currentPage + 1));
}

function goToPage(page) {
    if (page < 1 || page > Math.ceil(masaSidangState.filteredParticipants.length / (masaSidangState.rowsPerPage === 'all' ? 1 : masaSidangState.rowsPerPage))) {
        return;
    }
    
    masaSidangState.currentPage = page;
    renderParticipants();
}

// Show participant detail
function showDetail(participantId) {
    const participant = masaSidangState.participants.find(p => p.id === participantId);
    if (!participant) return;
    
    // In a real application, this would open a modal or navigate to detail page
    alert(`Detail untuk ${participant.name}\nNIP: ${participant.nip}\nInstansi: ${participant.agency}\nLayanan: ${participant.service}\nTanggal Sidang: ${formatDate(participant.sidangDate) || 'Belum ditentukan'}`);
}

// Make functions available globally
window.filterByDate = filterByDate;
window.filterByStatus = filterByStatus;
window.goToPage = goToPage;
window.showDetail = showDetail;