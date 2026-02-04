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
    table: {
        data: [],
        filteredData: [],
        sortBy: '',
        sortAsc: true,
        currentPage: 1,
        rowsPerPage: 10,
        searchQuery: ''
    },
    modal: {
        isOpen: false,
        selectedItem: null,
        activeAccordion: null,
        kriteriaSelected: 'Verifikasi',
        uploadFile: null,
        isDragging: false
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
    sinkronisasiBtn: document.getElementById('sinkronisasiBtn'),
    syncIcon: document.getElementById('syncIcon'),
    syncText: document.getElementById('syncText'),
    tableBody: document.getElementById('tableBody'),
    rowsPerPage: document.getElementById('rowsPerPage'),
    paginationControls: document.getElementById('paginationControls'),
    totalCount: document.getElementById('totalCount'),
    validationModal: document.getElementById('validationModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    closeModalBtn2: document.getElementById('closeModalBtn2'),
    modalContent: document.getElementById('modalContent')
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeSidebar();
    initializeFontSizeControls();
    initializeTable();
    initializeModal();
    loadTableData();
});

// Sidebar functionality
function initializeSidebar() {
    elements.sidebarToggle.addEventListener('click', function() {
        if (window.innerWidth >= 992) {
            // Desktop: toggle sidebar
            appState.sidebar.desktopOpen = !appState.sidebar.desktopOpen;
            updateSidebar();
        } else {
            // Mobile: toggle sidebar
            appState.sidebar.mobileOpen = !appState.sidebar.mobileOpen;
            updateSidebar();
        }
    });
    
    elements.sidebarOverlay.addEventListener('click', function() {
        appState.sidebar.mobileOpen = false;
        updateSidebar();
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(event) {
        if (window.innerWidth < 992 && 
            appState.sidebar.mobileOpen && 
            !elements.sidebar.contains(event.target) && 
            !elements.sidebarToggle.contains(event.target)) {
            appState.sidebar.mobileOpen = false;
            updateSidebar();
        }
    });
    
    // Update sidebar on window resize
    window.addEventListener('resize', updateSidebar);
}

function updateSidebar() {
    // Update sidebar classes
    if (window.innerWidth >= 992) {
        // Desktop
        if (appState.sidebar.desktopOpen) {
            elements.sidebar.classList.remove('sidebar-collapsed');
            elements.mainContent.classList.add('main-content-expanded');
        } else {
            elements.sidebar.classList.add('sidebar-collapsed');
            elements.mainContent.classList.remove('main-content-expanded');
        }
        elements.sidebarOverlay.style.display = 'none';
    } else {
        // Mobile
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

// Font size controls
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
    
    // Update button states
    elements.decreaseFont.disabled = appState.preferences.fontSize <= appState.preferences.minFontSize;
    elements.increaseFont.disabled = appState.preferences.fontSize >= appState.preferences.maxFontSize;
}

// Table functionality
function initializeTable() {
    // Search input
    elements.searchInput.addEventListener('input', function() {
        appState.table.searchQuery = this.value.toLowerCase();
        appState.table.currentPage = 1;
        filterTableData();
        renderTable();
    });
    
    // Rows per page
    elements.rowsPerPage.addEventListener('change', function() {
        appState.table.rowsPerPage = this.value === 'all' ? 'all' : parseInt(this.value);
        appState.table.currentPage = 1;
        renderTable();
    });
    
    // Sortable headers
    document.querySelectorAll('.sortable').forEach(header => {
        header.addEventListener('click', function() {
            const sortField = this.getAttribute('data-sort');
            sortTable(sortField);
        });
    });
    
    // Sinkronisasi button
    elements.sinkronisasiBtn.addEventListener('click', sinkronisasiData);
}

function loadTableData() {
    // Show loading state
    elements.tableBody.innerHTML = `
        <tr id="loadingRow">
            <td colspan="8" class="text-center py-12">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 text-slate-500">Memuat data...</p>
            </td>
        </tr>
    `;
    
    // Simulate API delay
    setTimeout(() => {
        // Use mock data from data.js
        appState.table.data = generateMockData();
        appState.table.filteredData = [...appState.table.data];
        
        // Remove loading row
        document.getElementById('loadingRow')?.remove();
        
        // Render table
        filterTableData();
        renderTable();
    }, 1000);
}

function filterTableData() {
    if (!appState.table.searchQuery) {
        appState.table.filteredData = [...appState.table.data];
        return;
    }
    
    appState.table.filteredData = appState.table.data.filter(item => {
        return item.name.toLowerCase().includes(appState.table.searchQuery) ||
               item.agency.toLowerCase().includes(appState.table.searchQuery) ||
               item.nip.toLowerCase().includes(appState.table.searchQuery);
    });
}

function sortTable(field) {
    if (appState.table.sortBy === field) {
        appState.table.sortAsc = !appState.table.sortAsc;
    } else {
        appState.table.sortBy = field;
        appState.table.sortAsc = true;
    }
    
    appState.table.filteredData.sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];
        
        // Handle null/undefined values
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        
        // For dates, convert to timestamps
        if (field.includes('date')) {
            aVal = new Date(aVal).getTime();
            bVal = new Date(bVal).getTime();
        }
        
        // String comparison for text fields
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (aVal < bVal) return appState.table.sortAsc ? -1 : 1;
        if (aVal > bVal) return appState.table.sortAsc ? 1 : -1;
        return 0;
    });
    
    // Update sort indicators
    document.querySelectorAll('.sortable i').forEach(icon => {
        icon.className = 'bi bi-arrow-down-up text-slate-400';
    });
    
    const currentHeader = document.querySelector(`[data-sort="${appState.table.sortBy}"] i`);
    if (currentHeader) {
        currentHeader.className = appState.table.sortAsc ? 
            'bi bi-chevron-up text-primary' : 
            'bi bi-chevron-down text-primary';
    }
    
    renderTable();
}

function renderTable() {
    let itemsToShow = appState.table.filteredData;
    
    // Calculate pagination
    let totalPages = 1;
    let startIndex = 0;
    
    if (appState.table.rowsPerPage !== 'all') {
        const rowsPerPage = parseInt(appState.table.rowsPerPage);
        totalPages = Math.ceil(itemsToShow.length / rowsPerPage);
        
        // Ensure current page is valid
        if (appState.table.currentPage > totalPages) {
            appState.table.currentPage = totalPages || 1;
        }
        
        startIndex = (appState.table.currentPage - 1) * rowsPerPage;
        itemsToShow = itemsToShow.slice(startIndex, startIndex + rowsPerPage);
    }
    
    // Update total count
    elements.totalCount.textContent = appState.table.filteredData.length;
    
    // Generate table rows
    let tableHTML = '';
    
    if (itemsToShow.length === 0) {
        tableHTML = `
            <tr>
                <td colspan="8" class="text-center py-12 text-slate-400">
                    <i class="bi bi-emoji-frown" style="font-size: 3rem; opacity: 0.5;"></i>
                    <p class="mt-2">Tidak ada data ditemukan.</p>
                </td>
            </tr>
        `;
    } else {
        itemsToShow.forEach((item, index) => {
            const rowNumber = startIndex + index + 1;
            const statusClass = getStatusClass(item.status);
            
            tableHTML += `
                <tr class="hover-bg-slate-50">
                    <td class="text-slate-500 font-monospace x-small">${rowNumber}</td>
                    <td>
                        <div class="d-flex align-items-center gap-3">
                            <div class="employee-avatar-small">
                                ${item.initials}
                            </div>
                            <div>
                                <p class="fw-bold text-slate-800 mb-0">${item.name}</p>
                                <p class="x-small text-slate-500 font-monospace mb-0">${item.nip}</p>
                            </div>
                        </div>
                    </td>
                    <td class="text-slate-600 fw-medium">${formatDate(item.date_received)}</td>
                    <td class="text-slate-600">${item.agency}</td>
                    <td>
                        <span class="badge bg-blue-50 text-blue-700 border border-blue-100 fw-bold x-small">
                            ${item.service}
                        </span>
                    </td>
                    <td class="text-center">
                        <span class="status-badge ${statusClass}">${item.status}</span>
                    </td>
                    <td class="text-slate-600 fw-medium">${item.validator}</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-secondary fw-bold" onclick="openValidationModal(${item.id})">
                            Validasi
                        </button>
                    </td>
                </tr>
            `;
        });
    }
    
    elements.tableBody.innerHTML = tableHTML;
    
    // Render pagination controls
    renderPaginationControls(totalPages);
}

function getStatusClass(status) {
    if (status === 'Valid') return 'status-valid';
    if (status === 'Revisi') return 'status-revisi';
    if (status === 'Menunggu' || status.includes('Approval')) return 'status-menunggu';
    return '';
}

function formatDate(dateString) {
    if (!dateString || dateString === '-') return '-';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function renderPaginationControls(totalPages) {
    if (appState.table.rowsPerPage === 'all' || totalPages <= 1) {
        elements.paginationControls.style.display = 'none';
        return;
    }
    
    elements.paginationControls.style.display = 'flex';
    
    let paginationHTML = `
        <button class="btn btn-sm btn-outline-secondary" id="prevPage" ${appState.table.currentPage <= 1 ? 'disabled' : ''}>
            Prev
        </button>
        <div class="d-flex gap-1">
    `;
    
    // Show page numbers (simplified for demo)
    const maxPagesToShow = 5;
    let startPage = Math.max(1, appState.table.currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
    
    // Adjust start page if we're at the end
    if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="btn btn-sm ${i === appState.table.currentPage ? 'btn-primary' : 'btn-outline-secondary'}" 
                    onclick="goToPage(${i})">
                ${i}
            </button>
        `;
    }
    
    paginationHTML += `
        </div>
        <button class="btn btn-sm btn-outline-secondary" id="nextPage" ${appState.table.currentPage >= totalPages ? 'disabled' : ''}>
            Next
        </button>
    `;
    
    elements.paginationControls.innerHTML = paginationHTML;
    
    // Add event listeners to prev/next buttons
    document.getElementById('prevPage')?.addEventListener('click', () => goToPage(appState.table.currentPage - 1));
    document.getElementById('nextPage')?.addEventListener('click', () => goToPage(appState.table.currentPage + 1));
}

function goToPage(page) {
    if (page < 1 || page > Math.ceil(appState.table.filteredData.length / (appState.table.rowsPerPage === 'all' ? 1 : appState.table.rowsPerPage))) {
        return;
    }
    
    appState.table.currentPage = page;
    renderTable();
}

// Sinkronisasi function
async function sinkronisasiData() {
    elements.sinkronisasiBtn.disabled = true;
    elements.syncIcon.className = 'bi bi-arrow-repeat spinning';
    elements.syncText.textContent = 'Sinkronisasi...';
    
    try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate success
        showAlert('Sinkronisasi berhasil! Data telah diperbarui.', 'success');
        
        // Reload data
        loadTableData();
    } catch (error) {
        showAlert('Gagal melakukan sinkronisasi. Silakan coba lagi.', 'danger');
    } finally {
        elements.sinkronisasiBtn.disabled = false;
        elements.syncIcon.className = 'bi bi-arrow-repeat';
        elements.syncText.textContent = 'Sinkronisasi SIASN';
    }
}

// Modal functionality
function initializeModal() {
    elements.closeModalBtn.addEventListener('click', closeValidationModal);
    elements.closeModalBtn2.addEventListener('click', closeValidationModal);
    
    // Close modal when clicking outside
    elements.validationModal.addEventListener('click', function(event) {
        if (event.target === this) {
            closeValidationModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && appState.modal.isOpen) {
            closeValidationModal();
        }
    });
}

function openValidationModal(itemId) {
    const item = appState.table.data.find(item => item.id === itemId);
    if (!item) return;
    
    appState.modal.selectedItem = item;
    appState.modal.isOpen = true;
    appState.modal.activeAccordion = 0;
    appState.modal.kriteriaSelected = 'Verifikasi';
    appState.modal.uploadFile = null;
    
    // Show modal
    elements.validationModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Render modal content
    renderModalContent();
}

function renderModalContent() {
    const item = appState.modal.selectedItem;
    if (!item) return;
    
    // Parse documents if needed
    let documents = [];
    try {
        documents = typeof item.documentsx === 'string' ? 
            JSON.parse(item.documentsx) : 
            item.documentsx || [];
    } catch (e) {
        documents = [];
    }
    
    const modalHTML = `
        <!-- Employee Card -->
        <div class="employee-card mb-4">
            <div class="row g-0">
                <div class="col-lg-4 p-4 border-end border-slate-100 position-relative overflow-hidden">
                    <div class="position-absolute top-0 start-0 w-40 h-40 bg-primary-100 rounded-circle blur-3 opacity-60"></div>
                    
                    <div class="d-flex flex-column align-items-start gap-4 position-relative z-1">
                        <div class="d-flex align-items-center gap-4 w-100">
                            <div class="employee-avatar">
                                ${item.initials}
                            </div>
                            <div class="min-w-0">
                                <h3 class="h5 fw-bold text-slate-800 mb-1">${item.name}</h3>
                                <p class="small text-slate-500 font-monospace mb-1">${item.nip}</p>
                                <span class="small text-slate-600">${item.job}</span>
                            </div>
                        </div>
                        
                        <div class="w-100">
                            <div class="mb-3">
                                <p class="x-small fw-bold text-slate-400 text-uppercase mb-1">Unit Organisasi</p>
                                <div class="small fw-semibold text-slate-700 d-flex align-items-start gap-2">
                                    <i class="bi bi-building text-primary mt-1"></i>
                                    <span>${item.unit}</span>
                                </div>
                            </div>
                            <div>
                                <p class="x-small fw-bold text-slate-400 text-uppercase mb-1">Instansi</p>
                                <div class="small fw-medium text-slate-600 d-flex align-items-start gap-2">
                                    <i class="bi bi-bank text-primary mt-1"></i>
                                    <span>${item.agency}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="col-lg-8 p-4 bg-slate-50">
                    <h4 class="small fw-bold text-slate-800 text-uppercase mb-3 d-flex align-items-center gap-2">
                        <i class="bi bi-file-text text-primary"></i>
                        Data Usulan
                    </h4>
                    
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label x-small fw-bold text-slate-400 text-uppercase mb-1">Kategori Usulan</label>
                            <div class="form-control bg-white border-slate-200 small fw-bold text-slate-700">
                                ${item.service}
                            </div>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label x-small fw-bold text-slate-400 text-uppercase mb-1">Status Saat Ini</label>
                            <div class="form-control bg-amber-50 border-amber-200 small fw-bold text-amber-700 d-flex align-items-center gap-2">
                                <span class="rounded-circle bg-amber-500" style="width: 8px; height: 8px;"></span>
                                <span>${item.status}</span>
                            </div>
                        </div>
                        
                        <div class="col-md-4">
                            <label class="form-label x-small fw-bold text-slate-400 text-uppercase mb-1">Tanggal Diterima</label>
                            <div class="form-control bg-white border-slate-200 small text-slate-600">
                                ${formatDate(item.date_received)}
                            </div>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label x-small fw-bold text-slate-400 text-uppercase mb-1">Tanggal SK/Pertek</label>
                            <div class="form-control bg-white border-slate-200 small text-slate-600">
                                ${formatDate(item.date_sk)}
                            </div>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label x-small fw-bold text-slate-400 text-uppercase mb-1">Validator</label>
                            <div class="form-control bg-white border-slate-200 small text-slate-600">
                                ${item.validator}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="row g-4">
            <!-- Left Column -->
            <div class="col-lg-4">
                <!-- Kesimpulan Sementara -->
                <div class="document-card p-4 mb-4">
                    <h4 class="small fw-bold text-slate-800 mb-3 text-uppercase">Kesimpulan Sementara</h4>
                    
                    <div class="mb-3">
                        <div class="radio-card ${appState.modal.kriteriaSelected === 'MKT' ? 'selected' : ''} mb-2" onclick="selectKriteria('MKT')">
                            <div class="form-check d-flex align-items-center gap-3 mb-0">
                                <input class="form-check-input" type="radio" name="kriteria" id="kriteriaMKT" ${appState.modal.kriteriaSelected === 'MKT' ? 'checked' : ''}>
                                <label class="form-check-label x-small fw-bold text-slate-600" for="kriteriaMKT">
                                    Memenuhi Kriteria (MKT)
                                </label>
                            </div>
                        </div>
                        
                        <div class="radio-card ${appState.modal.kriteriaSelected === 'TMKT' ? 'rejected' : ''} mb-2" onclick="selectKriteria('TMKT')">
                            <div class="form-check d-flex align-items-center gap-3 mb-0">
                                <input class="form-check-input" type="radio" name="kriteria" id="kriteriaTMKT" ${appState.modal.kriteriaSelected === 'TMKT' ? 'checked' : ''}>
                                <label class="form-check-label x-small fw-bold text-slate-600" for="kriteriaTMKT">
                                    Tidak Memenuhi Kriteria (TMKT)
                                </label>
                            </div>
                        </div>
                        
                        <div class="radio-card ${appState.modal.kriteriaSelected === 'Klarifikasi' ? 'clarification' : ''}" onclick="selectKriteria('Klarifikasi')">
                            <div class="form-check d-flex align-items-center gap-3 mb-0">
                                <input class="form-check-input" type="radio" name="kriteria" id="kriteriaKlarifikasi" ${appState.modal.kriteriaSelected === 'Klarifikasi' ? 'checked' : ''}>
                                <label class="form-check-label x-small fw-bold text-slate-600" for="kriteriaKlarifikasi">
                                    Klarifikasi
                                </label>
                            </div>
                        </div>
                    </div>
                    
                    ${appState.modal.kriteriaSelected === 'Klarifikasi' ? `
                    <div class="mt-3">
                        <textarea class="form-control form-control-sm" rows="3" placeholder="Catatan verifikasi..."></textarea>
                    </div>
                    ` : ''}
                </div>
                
                <!-- Upload Resume -->
                <div class="document-card p-4">
                    <h4 class="small fw-bold text-slate-800 mb-3 text-uppercase">Upload Resume</h4>
                    
                    <div class="file-upload-area ${appState.modal.uploadFile ? 'uploaded' : ''} ${appState.modal.isDragging ? 'dragging' : ''}" 
                         id="fileUploadArea"
                         ondragover="handleDragOver(event)"
                         ondragleave="handleDragLeave(event)"
                         ondrop="handleDrop(event)">
                        <input type="file" id="fileInput" class="d-none" accept=".docx" onchange="handleFileSelect(event)">
                        
                        ${!appState.modal.uploadFile ? `
                        <div class="pointer-events-none">
                            <div class="rounded-circle bg-white d-flex align-items-center justify-content-center mx-auto mb-2" style="width: 40px; height: 40px;">
                                <i class="bi bi-cloud-arrow-up text-slate-400"></i>
                            </div>
                            <p class="x-small fw-bold text-slate-700 mb-1">Klik / Drag & Drop</p>
                            <p class="xx-small text-slate-500">Hanya file .docx (maks. 2MB)</p>
                        </div>
                        ` : `
                        <div class="w-100">
                            <div class="rounded-circle bg-white d-flex align-items-center justify-content-center mx-auto mb-2" style="width: 40px; height: 40px;">
                                <i class="bi bi-check-circle text-emerald-500"></i>
                            </div>
                            <p class="x-small fw-bold text-emerald-800 text-truncate px-2">${appState.modal.uploadFile.name}</p>
                            <p class="xx-small text-emerald-600">${(appState.modal.uploadFile.size / 1024).toFixed(2)} KB</p>
                            
                            <button class="btn btn-sm btn-outline-danger mt-2" onclick="removeUploadedFile()">
                                Hapus
                            </button>
                        </div>
                        `}
                    </div>
                    <div class="text-center mt-2">
                        <button class="btn btn-sm btn-outline-primary" onclick="document.getElementById('fileInput').click()">
                            Pilih File
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Right Column -->
            <div class="col-lg-8">
                <div class="document-card sticky-top" style="top: 100px;">
                    <div class="document-header">
                        <h4 class="small fw-bold text-primary-900 d-flex align-items-center gap-2 text-uppercase">
                            <span class="p-2 rounded bg-white text-primary-600 shadow-sm">
                                <i class="bi bi-file-text"></i>
                            </span>
                            Dokumen Pendukung
                        </h4>
                        <span class="badge bg-primary-100 text-primary-600 border border-primary-200 x-small fw-bold">
                            ${documents.length} Dokumen
                        </span>
                    </div>
                    
                    <div class="accordion accordion-flush" id="documentsAccordion">
                        ${documents.map((doc, index) => `
                        <div class="accordion-item border-0">
                            <h2 class="accordion-header">
                                <button class="accordion-button ${index === appState.modal.activeAccordion ? '' : 'collapsed'}" 
                                        type="button" 
                                        data-bs-toggle="collapse" 
                                        data-bs-target="#document${index}"
                                        aria-expanded="${index === appState.modal.activeAccordion ? 'true' : 'false'}"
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
                                    <span class="badge bg-emerald-100 text-emerald-600 border border-emerald-200 x-small fw-bold ms-auto me-3 d-none">
                                        Tersedia
                                    </span>
                                </button>
                            </h2>
                            <div id="document${index}" 
                                 class="accordion-collapse collapse ${index === appState.modal.activeAccordion ? 'show' : ''}" 
                                 data-bs-parent="#documentsAccordion">
                                <div class="accordion-body pt-0">
                                    <div class="mt-3 bg-white border border-slate-200 rounded-xl p-3">
                                        <div class="ratio ratio-16x9">
                                            <div class="d-flex align-items-center justify-content-center bg-slate-100 rounded">
                                                <div class="text-center">
                                                    <i class="bi bi-file-earmark-pdf display-4 text-slate-400"></i>
                                                    <p class="small text-slate-600 mt-2">Pratinjau dokumen PDF</p>
                                                    <button class="btn btn-sm btn-primary mt-2">
                                                        <i class="bi bi-download me-1"></i> Unduh Dokumen
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    elements.modalContent.innerHTML = modalHTML;
    
    // Initialize accordion
    const accordionButtons = document.querySelectorAll('#documentsAccordion .accordion-button');
    accordionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const target = this.getAttribute('data-bs-target');
            const index = parseInt(target.replace('#document', ''));
            appState.modal.activeAccordion = index;
        });
    });
    
    // Initialize file upload area
    const fileUploadArea = document.getElementById('fileUploadArea');
    if (fileUploadArea) {
        fileUploadArea.addEventListener('click', function() {
            document.getElementById('fileInput').click();
        });
    }
}

function selectKriteria(kriteria) {
    appState.modal.kriteriaSelected = kriteria;
    renderModalContent();
}

function handleDragOver(event) {
    event.preventDefault();
    appState.modal.isDragging = true;
    renderModalContent();
}

function handleDragLeave(event) {
    event.preventDefault();
    appState.modal.isDragging = false;
    renderModalContent();
}

function handleDrop(event) {
    event.preventDefault();
    appState.modal.isDragging = false;
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect({ target: { files: files } });
    }
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        if (file.name.endsWith('.docx')) {
            appState.modal.uploadFile = file;
            renderModalContent();
        } else {
            showAlert('Hanya file .docx yang diperbolehkan!', 'warning');
        }
    }
}

function removeUploadedFile() {
    appState.modal.uploadFile = null;
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
    renderModalContent();
}

function closeValidationModal() {
    appState.modal.isOpen = false;
    appState.modal.selectedItem = null;
    elements.validationModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Utility functions
function showAlert(message, type) {
    // Remove any existing alerts
    const existingAlert = document.querySelector('.alert-dismissible');
    if (existingAlert) existingAlert.remove();
    
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3" style="z-index: 1060;" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', alertHTML);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const alert = document.querySelector('.alert-dismissible');
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);
}

// Make functions available globally
window.openValidationModal = openValidationModal;
window.goToPage = goToPage;
window.selectKriteria = selectKriteria;
window.handleDragOver = handleDragOver;
window.handleDragLeave = handleDragLeave;
window.handleDrop = handleDrop;
window.handleFileSelect = handleFileSelect;
window.removeUploadedFile = removeUploadedFile;