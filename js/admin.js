/**
 * VELORA - Admin Dashboard JavaScript
 * Handles bookings management, tables status, statistics, and settings
 */

// ========================================
// Admin State
// ========================================

const AdminState = {
    currentSection: 'dashboard',
    bookings: [],
    filteredBookings: [],
    currentPage: 1,
    itemsPerPage: 10,
    filters: {
        status: 'all',
        date: 'all'
    },
    charts: {},

    init() {
        this.loadBookings();
        this.initSidebar();
        this.initTopbar();
        this.initDateFilters();
        this.renderCurrentSection();
        this.startAutoRefresh();
    },

    loadBookings() {
        this.bookings = window.VELORA.Storage.getBookings().sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
        this.applyFilters();
        this.updateStats();
    },

    applyFilters() {
        let filtered = [...this.bookings];

        // Status filter
        if (this.filters.status !== 'all') {
            filtered = filtered.filter(b => b.status === this.filters.status);
        }

        // Date filter
        const today = new Date().toISOString().split('T')[0];
        if (this.filters.date === 'today') {
            filtered = filtered.filter(b => b.date === today);
        } else if (this.filters.date === 'week') {
            const weekStart = new Date();
            weekStart.setDate(weekStart.getDate() - weekStart.getDay());
            const weekStartStr = weekStart.toISOString().split('T')[0];
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            const weekEndStr = weekEnd.toISOString().split('T')[0];
            filtered = filtered.filter(b => b.date >= weekStartStr && b.date <= weekEndStr);
        } else if (this.filters.date === 'month') {
            const now = new Date();
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
            const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
            filtered = filtered.filter(b => b.date >= monthStart && b.date <= monthEnd);
        }

        this.filteredBookings = filtered;
        this.currentPage = 1;
        this.renderBookingsTable();
        this.renderPagination();
    },

    updateStats() {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

        const todayBookings = this.bookings.filter(b => b.date === today);
        const monthBookings = this.bookings.filter(b => b.date >= monthStart && b.date <= monthEnd);

        // Occupied tables now (current time slot)
        const currentTimeSlot = this.getCurrentTimeSlot();
        let occupiedNow = 0;
        if (currentTimeSlot) {
            for (let t = 1; t <= window.VELORA.CONFIG.tablesCount; t++) {
                if (window.VELORA.Storage.isTableBooked(t, today, currentTimeSlot)) {
                    occupiedNow++;
                }
            }
        }

        const todayRevenue = todayBookings
            .filter(b => b.paymentStatus === 'paid')
            .reduce((sum, b) => sum + b.total, 0);

        document.getElementById('todayBookings').textContent = todayBookings.length;
        document.getElementById('monthBookings').textContent = monthBookings.length;
        document.getElementById('occupiedTables').textContent = occupiedNow;
        document.getElementById('todayRevenue').textContent = todayRevenue.toLocaleString() + ' ج.م';
        document.getElementById('bookingsCount').textContent = this.bookings.length;
    },

    getCurrentTimeSlot() {
        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const currentMinutes = hours * 60 + minutes;

        const slots = window.VELORA.CONFIG.timeSlots.map(slot => {
            const [h, m] = slot.split(':').map(Number);
            return h * 60 + m;
        });

        // Find the current or next slot
        for (let i = 0; i < slots.length; i++) {
            const slotStart = slots[i];
            const slotEnd = slotStart + window.VELORA.CONFIG.slotDuration;
            if (currentMinutes >= slotStart && currentMinutes < slotEnd) {
                return window.VELORA.CONFIG.timeSlots[i];
            }
        }
        return null;
    },

    // ========================================
    // Sidebar Navigation
    // ========================================

    initSidebar() {
        const navLinks = document.querySelectorAll('.admin-nav .nav-link');
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('adminSidebar');
        const main = document.getElementById('adminMain');

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.switchSection(section);

                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                // Close sidebar on mobile
                if (window.innerWidth <= 1024) {
                    sidebar.classList.remove('open');
                }
            });
        });

        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });

        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024 &&
                sidebar.classList.contains('open') &&
                !sidebar.contains(e.target) &&
                !sidebarToggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    },

    switchSection(section) {
        // Hide all sections
        document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');

        // Show target section
        const targetSection = document.getElementById(`section-${section}`);
        if (targetSection) {
            targetSection.style.display = 'block';
            targetSection.classList.add('active');
        }

        this.currentSection = section;

        // Initialize section-specific content
        switch (section) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'bookings':
                this.renderBookingsTable();
                this.renderPagination();
                break;
            case 'tables':
                this.renderTablesGrid();
                break;
            case 'stats':
                this.renderCharts();
                this.renderMonthlySummary();
                break;
            case 'settings':
                this.renderStorageInfo();
                break;
        }
    },

    renderCurrentSection() {
        this.switchSection(this.currentSection);
    },

    // ========================================
    // Topbar
    // ========================================

    initTopbar() {
        // Search
        const searchInput = document.getElementById('searchBookings');
        let searchTimeout;

        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.searchBookings(e.target.value);
            }, 300);
        });

        // Date filters
        document.getElementById('filterStatus').addEventListener('change', (e) => {
            this.filters.status = e.target.value;
            this.applyFilters();
        });

        document.getElementById('filterDate').addEventListener('change', (e) => {
            this.filters.date = e.target.value;
            this.applyFilters();
        });

        // Date navigation for timeline
        document.getElementById('prevDay').addEventListener('click', () => this.navigateDate(-1));
        document.getElementById('nextDay').addEventListener('click', () => this.navigateDate(1));
    },

    searchBookings(query) {
        if (!query.trim()) {
            this.applyFilters();
            return;
        }

        const lowerQuery = query.toLowerCase();
        this.filteredBookings = this.bookings.filter(b =>
            b.id.toLowerCase().includes(lowerQuery) ||
            b.fullName.toLowerCase().includes(lowerQuery) ||
            b.phone.includes(query) ||
            String(b.tableNumber).includes(query)
        );
        this.currentPage = 1;
        this.renderBookingsTable();
        this.renderPagination();
    },

    // ========================================
    // Dashboard
    // ========================================

    renderDashboard() {
        this.updateStats();
        this.renderTimeline();
        this.updateCurrentDate();
    },

    updateCurrentDate() {
        const today = new Date();
        document.getElementById('currentDate').textContent = today.toLocaleDateString('ar-EG', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    navigateDate(delta) {
        // For timeline navigation - would need to store current viewed date
        // Simplified for now
        this.renderTimeline();
    },

    renderTimeline() {
        const today = new Date().toISOString().split('T')[0];
        const todayBookings = this.bookings
            .filter(b => b.date === today)
            .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));

        const timeline = document.getElementById('todayTimeline');
        const slots = window.VELORA.CONFIG.timeSlots;

        if (todayBookings.length === 0) {
            timeline.innerHTML = `
                <div class="text-center py-5 text-muted">
                    <i class="bi bi-calendar-x fs-1 mb-3"></i>
                    <p>لا توجد حجوزات لليوم</p>
                </div>
            `;
            return;
        }

        timeline.innerHTML = slots.map(slot => {
            const slotBookings = todayBookings.filter(b => b.timeSlot === slot);
            if (slotBookings.length === 0) return '';

            return slotBookings.map(booking => `
                <div class="timeline-item ${booking.status}">
                    <div class="timeline-time">${formatTime(slot)}</div>
                    <div class="timeline-marker"></div>
                    <div class="timeline-content">
                        <h6>${booking.fullName}</h6>
                        <p>طاولة ${booking.tableNumber} | ${booking.guestsCount} أشخاص | ${booking.total} ج.م</p>
                        <span class="badge badge-${booking.status}">${getStatusLabel(booking.status)}</span>
                        ${booking.paymentStatus === 'paid' ? '<span class="badge badge-paid ms-2">مدفوع</span>' : '<span class="badge badge-unpaid ms-2">غير مدفوع</span>'}
                    </div>
                </div>
            `).join('');
        }).join('');
    },

    // ========================================
    // Bookings Table
    // ========================================

    renderBookingsTable() {
        const tbody = document.getElementById('bookingsTableBody');
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const pageBookings = this.filteredBookings.slice(start, end);

        if (pageBookings.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="text-center py-5 text-muted">
                        <i class="bi bi-search fs-1 mb-3 d-block"></i>
                        لا توجد حجوزات مطابقة
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = pageBookings.map(booking => `
            <tr>
                <td><strong>${booking.id}</strong></td>
                <td>${booking.fullName}</td>
                <td>${booking.phone}</td>
                <td><span class="badge bg-secondary">طاولة ${booking.tableNumber}</span></td>
                <td>${formatDate(booking.date)}<br><small class="text-muted">${formatTime(booking.timeSlot)}</small></td>
                <td>${booking.guestsCount}</td>
                <td><strong>${booking.total.toLocaleString()} ج.م</strong></td>
                <td><span class="badge badge-${booking.status}">${getStatusLabel(booking.status)}</span></td>
                <td><span class="badge badge-${booking.paymentStatus === 'paid' ? 'paid' : 'unpaid'}">${booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</span></td>
                <td>
                    <button class="btn btn-action btn-outline-primary" onclick="AdminState.openBookingDetail('${booking.id}')" title="عرض التفاصيل">
                        <i class="bi bi-eye"></i>
                    </button>
                    ${booking.status !== 'cancelled' && booking.status !== 'completed' ? `
                        <button class="btn btn-action btn-outline-danger" onclick="AdminState.cancelBooking('${booking.id}')" title="إلغاء الحجز">
                            <i class="bi bi-x-circle"></i>
                        </button>
                    ` : ''}
                    ${booking.status === 'pending' ? `
                        <button class="btn btn-action btn-outline-success" onclick="AdminState.confirmBooking('${booking.id}')" title="تأكيد الحجز">
                            <i class="bi bi-check-circle"></i>
                        </button>
                    ` : ''}
                    ${booking.status === 'confirmed' ? `
                        <button class="btn btn-action btn-outline-info" onclick="AdminState.completeBooking('${booking.id}')" title="علامة كمكتمل">
                            <i class="bi bi-check2-all"></i>
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    },

    renderPagination() {
        const totalPages = Math.ceil(this.filteredBookings.length / this.itemsPerPage);
        const pagination = document.getElementById('bookingsPagination');

        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let html = '';

        // Previous
        html += `
            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="AdminState.changePage(${this.currentPage - 1}); return false;" aria-label="السابق">
                    <i class="bi bi-chevron-right"></i>
                </a>
            </li>
        `;

        // Page numbers
        const maxVisible = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

        if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="AdminState.changePage(${i}); return false;">${i}</a>
                </li>
            `;
        }

        // Next
        html += `
            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="AdminState.changePage(${this.currentPage + 1}); return false;" aria-label="التالي">
                    <i class="bi bi-chevron-left"></i>
                </a>
            </li>
        `;

        pagination.innerHTML = html;
    },

    changePage(page) {
        const totalPages = Math.ceil(this.filteredBookings.length / this.itemsPerPage);
        if (page < 1 || page > totalPages) return;
        this.currentPage = page;
        this.renderBookingsTable();
        this.renderPagination();
    },

    // ========================================
    // Booking Actions
    // ========================================

    openBookingDetail(bookingId) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (!booking) return;

        document.getElementById('modalBookingRef').textContent = booking.id;

        const body = document.getElementById('bookingDetailBody');
        body.innerHTML = `
            <div class="row mb-3">
                <div class="col-md-6">
                    <div class="detail-row">
                        <span class="detail-label">الاسم</span>
                        <span class="detail-value">${booking.fullName}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">الهاتف</span>
                        <span class="detail-value">${booking.phone}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">التاريخ</span>
                        <span class="detail-value">${formatDate(booking.date)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">الوقت</span>
                        <span class="detail-value">${formatTime(booking.timeSlot)}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="detail-row">
                        <span class="detail-label">الطاولة</span>
                        <span class="detail-value">طاولة رقم ${booking.tableNumber}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">عدد الأشخاص</span>
                        <span class="detail-value">${booking.guestsCount}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">الحالة</span>
                        <span class="detail-value"><span class="badge badge-${booking.status}">${getStatusLabel(booking.status)}</span></span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">الدفع</span>
                        <span class="detail-value"><span class="badge badge-${booking.paymentStatus === 'paid' ? 'paid' : 'unpaid'}">${booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</span></span>
                    </div>
                </div>
            </div>

            ${booking.transactionRef ? `
                <div class="detail-row">
                    <span class="detail-label">رقم المعاملة</span>
                    <span class="detail-value">${booking.transactionRef}</span>
                </div>
            ` : ''}

            <div class="detail-row">
                <span class="detail-label">طريقة الدفع</span>
                <span class="detail-value">${booking.paymentMethod === 'paymob' ? 'فيزا/ماستركارد (Paymob)' : 'إنستاباي'}</span>
            </div>

            <div class="detail-row">
                <span class="detail-label">تاريخ الحجز</span>
                <span class="detail-value">${formatDateTime(booking.createdAt)}</span>
            </div>

            <hr>

            <h6>الطلب (${booking.items.length} أصناف)</h6>
            <ul class="items-list">
                ${booking.items.map(item => `
                    <li>
                        <span>${item.name} (${window.VELORA.CATEGORY_LABELS[item.category]})</span>
                        <span>${item.price} ج.م × ${item.quantity || 1}</span>
                    </li>
                `).join('')}
            </ul>

            <div class="detail-row">
                <span class="detail-label">الإجمالي</span>
                <span class="detail-value">${booking.total.toLocaleString()} ج.م</span>
            </div>
        `;

        // Update button visibility
        document.getElementById('cancelBookingBtn').style.display = ['cancelled', 'completed'].includes(booking.status) ? 'none' : 'inline-flex';
        document.getElementById('confirmBookingBtn').style.display = booking.status === 'pending' ? 'inline-flex' : 'none';
        document.getElementById('completeBookingBtn').style.display = booking.status === 'confirmed' ? 'inline-flex' : 'none';

        // Store current booking ID for actions
        this.currentDetailBookingId = bookingId;

        const modal = new bootstrap.Modal(document.getElementById('bookingDetailModal'));
        modal.show();
    },

    cancelBooking(bookingId) {
        this.currentActionBookingId = bookingId;
        const booking = this.bookings.find(b => b.id === bookingId);
        document.getElementById('confirmModalTitle').textContent = 'إلغاء الحجز';
        document.getElementById('confirmModalBody').innerHTML = `
            <p>هل أنت متأكد من إلغاء حجز <strong>${booking.fullName}</strong> (${booking.id})؟</p>
            <p class="text-muted small">سيتم تحرير الطاولة رقم ${booking.tableNumber} في ${formatDate(booking.date)} الساعة ${formatTime(booking.timeSlot)}</p>
        `;
        document.getElementById('confirmActionBtn').onclick = () => this.executeCancelBooking();
        new bootstrap.Modal(document.getElementById('confirmActionModal')).show();
    },

    executeCancelBooking() {
        window.VELORA.Storage.updateBooking(this.currentActionBookingId, { status: 'cancelled' });
        this.loadBookings();
        this.renderCurrentSection();
        bootstrap.Modal.getInstance(document.getElementById('confirmActionModal')).hide();
    },

    confirmBooking(bookingId) {
        window.VELORA.Storage.updateBooking(bookingId, { status: 'confirmed' });
        this.loadBookings();
        this.renderCurrentSection();
        bootstrap.Modal.getInstance(document.getElementById('bookingDetailModal')).hide();
    },

    completeBooking(bookingId) {
        window.VELORA.Storage.updateBooking(bookingId, { status: 'completed' });
        this.loadBookings();
        this.renderCurrentSection();
        bootstrap.Modal.getInstance(document.getElementById('bookingDetailModal')).hide();
    },

    // ========================================
    // Tables Grid
    // ========================================

    initDateFilters() {
        const tableDateFilter = document.getElementById('tableDateFilter');
        const tableTimeFilter = document.getElementById('tableTimeFilter');

        tableDateFilter.value = new Date().toISOString().split('T')[0];
        tableDateFilter.addEventListener('change', () => this.renderTablesGrid());

        tableTimeFilter.addEventListener('change', () => this.renderTablesGrid());
    },

    renderTablesGrid() {
        const date = document.getElementById('tableDateFilter').value || new Date().toISOString().split('T')[0];
        const timeFilter = document.getElementById('tableTimeFilter').value;
        const grid = document.getElementById('tablesGridAdmin');

        const slots = timeFilter === 'now' ? [this.getCurrentTimeSlot()].filter(Boolean) : [timeFilter];
        const currentSlot = slots[0] || this.getCurrentTimeSlot();

        let html = '';
        for (let i = 1; i <= window.VELORA.CONFIG.tablesCount; i++) {
            let status = 'available';
            let bookingInfo = null;

            if (currentSlot) {
                const isBooked = window.VELORA.Storage.isTableBooked(i, date, currentSlot);
                if (isBooked) {
                    const bookings = window.VELORA.Storage.getBookings();
                    const booking = bookings.find(b => b.tableNumber === i && b.date === date && b.timeSlot === currentSlot && ['pending', 'confirmed'].includes(b.status));
                    if (booking) {
                        status = booking.status === 'confirmed' ? 'occupied' : 'reserved';
                        bookingInfo = booking;
                    }
                }
            }

            // Check if reserved for later today
            if (status === 'available') {
                const bookings = window.VELORA.Storage.getBookings();
                const laterBooking = bookings.find(b =>
                    b.tableNumber === i &&
                    b.date === date &&
                    b.timeSlot !== currentSlot &&
                    ['pending', 'confirmed'].includes(b.status)
                );
                if (laterBooking) {
                    status = 'reserved';
                    bookingInfo = laterBooking;
                }
            }

            html += `
                <div class="table-admin-card ${status}" title="${bookingInfo ? `${bookingInfo.fullName} - ${formatTime(bookingInfo.timeSlot)}` : 'متاحة'}">
                    <div class="table-number">${i}</div>
                    <div class="table-status ${status}">${getTableStatusLabel(status)}</div>
                    ${bookingInfo ? `
                        <div class="table-details">
                            <p><strong>${bookingInfo.fullName}</strong></p>
                            <p>${formatTime(bookingInfo.timeSlot)} | ${bookingInfo.guestsCount} أشخاص</p>
                            <p class="text-${bookingInfo.paymentStatus === 'paid' ? 'success' : 'warning'}">
                                ${bookingInfo.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                            </p>
                        </div>
                    ` : ''}
                </div>
            `;
        }

        grid.innerHTML = html;
    },

    // ========================================
    // Statistics & Charts
    // ========================================

    renderCharts() {
        this.destroyCharts();
        this.renderBookingsChart();
        this.renderHoursChart();
        this.renderPopularItemsChart();
        this.renderPaymentMethodsChart();
    },

    destroyCharts() {
        Object.values(this.charts).forEach(chart => chart.destroy());
        this.charts = {};
    },

    renderBookingsChart() {
        const ctx = document.getElementById('bookingsChart');
        if (!ctx) return;

        // Last 30 days
        const labels = [];
        const data = [];
        const now = new Date();

        for (let i = 29; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }));
            data.push(this.bookings.filter(b => b.date === dateStr).length);
        }

        this.charts.bookings = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'الحجوزات',
                    data,
                    borderColor: '#C6A66B',
                    backgroundColor: 'rgba(198, 166, 107, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: this.getChartOptions('الحجوزات خلال 30 يوم')
        });
    },

    renderHoursChart() {
        const ctx = document.getElementById('hoursChart');
        if (!ctx) return;

        const slots = window.VELORA.CONFIG.timeSlots;
        const labels = slots.map(formatTime);
        const data = slots.map(slot =>
            this.bookings.filter(b => b.timeSlot === slot).length
        );

        this.charts.hours = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'الحجوزات',
                    data,
                    backgroundColor: 'rgba(198, 166, 107, 0.7)',
                    borderColor: '#C6A66B',
                    borderWidth: 1,
                    borderRadius: 8
                }]
            },
            options: this.getChartOptions('الحجوزات حسب الساعة')
        });
    },

    renderPopularItemsChart() {
        const ctx = document.getElementById('popularItemsChart');
        if (!ctx) return;

        // Count items across all bookings
        const itemCounts = {};
        this.bookings.forEach(booking => {
            booking.items?.forEach(item => {
                const key = item.name;
                itemCounts[key] = (itemCounts[key] || 0) + (item.quantity || 1);
            });
        });

        // Top 10
        const sorted = Object.entries(itemCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        this.charts.popularItems = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: sorted.map(([name]) => name),
                datasets: [{
                    data: sorted.map(([, count]) => count),
                    backgroundColor: [
                        '#C6A66B', '#A69A87', '#30251F', '#34382C',
                        '#D4B885', '#8B7A6B', '#6B5B4A', '#4A3F35',
                        '#2D251F', '#1A1510'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                ...this.getChartOptions('الأطباق الأكثر طلباً'),
                plugins: {
                    legend: { position: 'right', labels: { font: { family: 'Inter' } } }
                }
            }
        });
    },

    renderPaymentMethodsChart() {
        const ctx = document.getElementById('paymentMethodsChart');
        if (!ctx) return;

        const paymob = this.bookings.filter(b => b.paymentMethod === 'paymob').length;
        const instapay = this.bookings.filter(b => b.paymentMethod === 'instapay').length;

        this.charts.paymentMethods = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['فيزا/ماستركارد (Paymob)', 'إنستاباي'],
                datasets: [{
                    data: [paymob, instapay],
                    backgroundColor: ['#C6A66B', '#34382C'],
                    borderWidth: 0
                }]
            },
            options: {
                ...this.getChartOptions('طرق الدفع'),
                plugins: {
                    legend: { position: 'bottom', labels: { font: { family: 'Inter' } } }
                }
            }
        });
    },

    getChartOptions(title) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: title,
                    font: { family: 'Playfair Display', size: 16, weight: '600' },
                    color: '#171715'
                },
                legend: {
                    labels: { font: { family: 'Inter' }, color: '#30251F' }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { font: { family: 'Inter' }, color: '#30251F' } },
                y: { grid: { color: 'rgba(23,23,21,0.05)' }, ticks: { font: { family: 'Inter' }, color: '#30251F' }, beginAtZero: true }
            }
        };
    },

    renderMonthlySummary() {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        const monthBookings = this.bookings.filter(b =>
            b.date >= monthStart.toISOString().split('T')[0] &&
            b.date <= monthEnd.toISOString().split('T')[0]
        );

        const confirmed = monthBookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length;
        const pending = monthBookings.filter(b => b.status === 'pending').length;
        const cancelled = monthBookings.filter(b => b.status === 'cancelled').length;
        const revenue = monthBookings
            .filter(b => b.paymentStatus === 'paid')
            .reduce((sum, b) => sum + b.total, 0);
        const avgGuests = monthBookings.length > 0
            ? (monthBookings.reduce((sum, b) => sum + b.guestsCount, 0) / monthBookings.length).toFixed(1)
            : 0;

        document.getElementById('monthlySummary').innerHTML = `
            <div class="col-md-3">
                <div class="stat-item">
                    <h3 class="text-gold">${monthBookings.length}</h3>
                    <p class="text-muted small">إجمالي الحجوزات</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-item">
                    <h3 class="text-success">${confirmed}</h3>
                    <p class="text-muted small">مؤكد/مكتمل</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-item">
                    <h3 class="text-warning">${pending}</h3>
                    <p class="text-muted small">قيد التأكيد</p>
                </div>
            </div>
            <div class="col-md-3">
                <div class="stat-item">
                    <h3 class="text-danger">${cancelled}</h3>
                    <p class="text-muted small">ملغي</p>
                </div>
            </div>
            <div class="col-md-6">
                <div class="stat-item">
                    <h3 class="text-gold">${revenue.toLocaleString()} ج.م</h3>
                    <p class="text-muted small">إجمالي الإيرادات</p>
                </div>
            </div>
            <div class="col-md-6">
                <div class="stat-item">
                    <h3 class="text-dark">${avgGuests}</h3>
                    <p class="text-muted small">متوسط الأشخاص/الحجز</p>
                </div>
            </div>
        `;
    },

    // ========================================
    // Settings
    // ========================================

    renderStorageInfo() {
        const bookings = this.bookings;
        const storageSize = new Blob([JSON.stringify(bookings)]).size;
        const kb = (storageSize / 1024).toFixed(2);

        document.getElementById('storageInfo').innerHTML = `
            <div class="row text-center">
                <div class="col-6 mb-2">
                    <strong>${bookings.length}</strong><br>
                    <small class="text-muted">حجز مخزن</small>
                </div>
                <div class="col-6 mb-2">
                    <strong>${kb} KB</strong><br>
                    <small class="text-muted">حجم التخزين</small>
                </div>
                <div class="col-6 mb-2">
                    <strong>${window.VELORA.CONFIG.tablesCount}</strong><br>
                    <small class="text-muted">عدد الطاولات</small>
                </div>
                <div class="col-6 mb-2">
                    <strong>LocalStorage</strong><br>
                    <small class="text-muted">نوع التخزين</small>
                </div>
            </div>
        `;

        // Export button
        document.getElementById('exportData').addEventListener('click', () => this.exportData());

        // Import button
        document.getElementById('importData').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });

        document.getElementById('importFile').addEventListener('change', (e) => this.importData(e));

        // Clear all data
        document.getElementById('clearAllData').addEventListener('click', () => this.clearAllData());

        // Settings form
        document.getElementById('restaurantSettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSettings();
        });
    },

    exportData() {
        const data = {
            bookings: this.bookings,
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `velora-bookings-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },

    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.bookings && Array.isArray(data.bookings)) {
                    if (confirm(`سيتم استيراد ${data.bookings.length} حجز. هل تريد المتابعة؟`)) {
                        window.VELORA.Storage.saveBookings(data.bookings);
                        this.loadBookings();
                        this.renderCurrentSection();
                        alert('تم الاستيراد بنجاح');
                    }
                } else {
                    alert('ملف غير صالح');
                }
            } catch (err) {
                alert('خطأ في قراءة الملف');
            }
            event.target.value = '';
        };
        reader.readAsText(file);
    },

    clearAllData() {
        if (confirm('⚠️ تحذير: سيتم حذف جميع الحجوزات نهائياً. لا يمكن التراجع عن هذا الإجراء.\n\nهل أنت متأكد؟')) {
            if (confirm('تأكيد نهائي: اضغط "موافق" للمسح الكامل، أو "إلغاء" للتراجع.')) {
                localStorage.removeItem(window.VELORA.CONFIG.storageKey);
                this.loadBookings();
                this.renderCurrentSection();
                alert('تم مسح جميع البيانات');
            }
        }
    },

    saveSettings() {
        // In a real app, this would save to backend
        // For demo, we just show success
        alert('تم حفظ الإعدادات (في النسخة التجريبية لا يتم الحفظ فعلياً)');
    },

    // ========================================
    // Auto Refresh
    // ========================================

    startAutoRefresh() {
        // Refresh every 30 seconds
        setInterval(() => {
            this.loadBookings();
            if (this.currentSection === 'dashboard') {
                this.renderDashboard();
            } else if (this.currentSection === 'bookings') {
                this.renderBookingsTable();
                this.renderPagination();
            } else if (this.currentSection === 'tables') {
                this.renderTablesGrid();
            } else if (this.currentSection === 'stats') {
                this.renderCharts();
                this.renderMonthlySummary();
            }
        }, 30000);
    }
};

// ========================================
// Helper Functions
// ========================================

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('ar-EG', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

function formatTime(time24) {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours);
    const suffix = h >= 12 ? 'م' : 'ص';
    const displayHour = h > 12 ? h - 12 : h;
    return `${displayHour}:${minutes} ${suffix}`;
}

function formatDateTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('ar-EG', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusLabel(status) {
    const labels = {
        pending: 'قيد التأكيد',
        confirmed: 'مؤكد',
        completed: 'مكتمل',
        cancelled: 'ملغي'
    };
    return labels[status] || status;
}

function getTableStatusLabel(status) {
    const labels = {
        available: 'متاحة',
        occupied: 'مشغولة',
        reserved: 'محجوزة لاحقاً'
    };
    return labels[status] || status;
}

// ========================================
// Initialize
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    AdminState.init();
});

// Make AdminState globally accessible
window.AdminState = AdminState;