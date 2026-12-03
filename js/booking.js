/**
 * VELORA - Booking Page JavaScript
 * يستخدم VELORA_CONFIG من main.js دون إعادة تعريفه
 */

// ========================================
// Booking State Management
// ========================================

const BookingState = {
    currentStep: 1,
    formData: {
        fullName: '',
        phone: '',
        selectedItems: [],
        guestsCount: '',
        date: '',
        timeSlot: '',
        tableNumber: '',
        paymentMethod: 'paymob'
    },

    init() {
        const saved = sessionStorage.getItem('velora_booking_draft');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.formData = { ...this.formData, ...data };
                if (data.timeSlot || data.tableNumber) this.currentStep = 3;
                else if (data.selectedItems?.length) this.currentStep = 2;
            } catch (e) {
                console.error('Error restoring booking draft:', e);
            }
        }
        this.updateDateMin();
    },

    saveDraft() {
        sessionStorage.setItem('velora_booking_draft', JSON.stringify(this.formData));
    },

    clearDraft() {
        sessionStorage.removeItem('velora_booking_draft');
    },

    update(key, value) {
        this.formData[key] = value;
        this.saveDraft();
    },

    getTotal() {
        return this.formData.selectedItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    },

    updateDateMin() {
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('bookingDate');
        if (dateInput) {
            dateInput.min = today;
            if (!this.formData.date) {
                this.formData.date = today;
                dateInput.value = today;
            }
        }
    }
};

// ========================================
// DOM Elements
// ========================================

const Elements = {
    steps: {
        1: document.getElementById('step-1'),
        2: document.getElementById('step-2'),
        3: document.getElementById('step-3')
    },
    progressSteps: document.querySelectorAll('.progress-step'),
    progressLines: document.querySelectorAll('.progress-line'),

    // Step 1
    personalForm: document.getElementById('personalForm'),
    fullName: document.getElementById('fullName'),
    phone: document.getElementById('phone'),
    orderTabs: document.querySelectorAll('.order-tab-btn'),
    orderPanels: document.querySelectorAll('.order-category-panel'),
    nextStep1: document.getElementById('nextStep1'),
    selectedSummary: document.getElementById('selectedSummary'),
    selectedItemsList: document.getElementById('selectedItemsList'),

    // Step 2
    tableTimeForm: document.getElementById('tableTimeForm'),
    guestsCount: document.getElementById('guestsCount'),
    bookingDate: document.getElementById('bookingDate'),
    timeSlotsGrid: document.getElementById('timeSlotsGrid'),
    tablesGrid: document.getElementById('tablesGrid'),
    selectedTime: document.getElementById('selectedTime'),
    selectedTable: document.getElementById('selectedTable'),
    timeError: document.getElementById('timeError'),
    tableError: document.getElementById('tableError'),
    prevStep2: document.getElementById('prevStep2'),
    nextStep2: document.getElementById('nextStep2'),

    // Step 3
    paymentMethods: document.querySelectorAll('input[name="paymentMethod"]'),
    bookingSummary: document.getElementById('bookingSummary'),
    totalAmount: document.getElementById('totalAmount'),
    prevStep3: document.getElementById('prevStep3'),
    confirmBooking: document.getElementById('confirmBooking')
};

// ========================================
// Step Navigation
// ========================================

function showStep(step) {
    Object.values(Elements.steps).forEach(s => {
        if (s) s.style.display = 'none';
    });
    if (Elements.steps[step]) {
        Elements.steps[step].style.display = 'block';
        Elements.steps[step].classList.add('active');
    }
    Elements.progressSteps.forEach((ps, index) => {
        const stepNum = index + 1;
        ps.classList.remove('active', 'completed');
        if (stepNum < step) {
            ps.classList.add('completed');
        } else if (stepNum === step) {
            ps.classList.add('active');
        }
    });
    Elements.progressLines.forEach((pl, index) => {
        pl.classList.remove('completed');
        if (index < step - 1) {
            pl.classList.add('completed');
        }
    });
    BookingState.currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep1() {
    const form = Elements.personalForm;
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return false;
    }
    if (BookingState.formData.selectedItems.length === 0) {
        alert('الرجاء اختيار عنصر واحد على الأقل من المنيو');
        return false;
    }
    BookingState.update('fullName', Elements.fullName.value.trim());
    BookingState.update('phone', Elements.phone.value.trim());
    return true;
}

function validateStep2() {
    const form = Elements.tableTimeForm;
    let valid = true;
    if (!BookingState.formData.guestsCount) {
        Elements.guestsCount.classList.add('is-invalid');
        valid = false;
    } else {
        Elements.guestsCount.classList.remove('is-invalid');
    }
    if (!BookingState.formData.date) {
        Elements.bookingDate.classList.add('is-invalid');
        valid = false;
    } else {
        Elements.bookingDate.classList.remove('is-invalid');
    }
    if (!BookingState.formData.timeSlot) {
        Elements.timeError.style.display = 'block';
        valid = false;
    } else {
        Elements.timeError.style.display = 'none';
    }
    if (!BookingState.formData.tableNumber) {
        Elements.tableError.style.display = 'block';
        valid = false;
    } else {
        Elements.tableError.style.display = 'none';
    }
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        valid = false;
    }
    return valid;
}

// ========================================
// Step 1: Personal Info & Menu Selection
// ========================================

function initStep1() {
    Elements.fullName.addEventListener('input', (e) => {
        BookingState.update('fullName', e.target.value.trim());
    });
    Elements.phone.addEventListener('input', (e) => {
        BookingState.update('phone', e.target.value.trim());
    });
    Elements.orderTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const category = tab.dataset.category;
            Elements.orderTabs.forEach(t => t.classList.remove('active'));
            Elements.orderPanels.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`cat-${category}`)?.classList.add('active');
        });
    });
    renderMenuItems();
    Elements.nextStep1.addEventListener('click', () => {
        if (validateStep1()) {
            showStep(2);
            initStep2();
        }
    });
    restoreSelectedItems();
}

function renderMenuItems() {
    Object.entries(window.VELORA.MENU_DATA).forEach(([category, items]) => {
        const container = document.getElementById(`${category}-items`);
        if (!container) return;
        container.innerHTML = items.map(item => `
            <div class="col-md-6 col-lg-4">
                <div class="order-item-card" data-id="${item.id}" data-category="${category}" data-price="${item.price}" data-name="${item.nameAr || item.name}">
                    <div class="order-item-header">
                        <div>
                            <div class="order-item-name">${item.nameAr || item.name}</div>
                            ${item.description ? `<div class="order-item-desc">${item.description}</div>` : ''}
                        </div>
                        <div class="order-item-price">${item.price} ج.م</div>
                    </div>
                    <div class="order-item-check"><i class="bi bi-check"></i></div>
                </div>
            </div>
        `).join('');
    });
    document.querySelectorAll('.order-item-card').forEach(card => {
        card.addEventListener('click', () => toggleItemSelection(card));
    });
}

function toggleItemSelection(card) {
    const id = card.dataset.id;
    const category = card.dataset.category;
    const price = parseInt(card.dataset.price);
    const name = card.dataset.name;
    const existingIndex = BookingState.formData.selectedItems.findIndex(item => item.id === id);
    if (existingIndex >= 0) {
        BookingState.formData.selectedItems.splice(existingIndex, 1);
        card.classList.remove('selected');
    } else {
        BookingState.formData.selectedItems.push({ id, category, name, price, quantity: 1 });
        card.classList.add('selected');
    }
    BookingState.saveDraft();
    updateSelectedSummary();
}

function restoreSelectedItems() {
    BookingState.formData.selectedItems.forEach(item => {
        const card = document.querySelector(`.order-item-card[data-id="${item.id}"]`);
        if (card) card.classList.add('selected');
    });
    updateSelectedSummary();
}

function updateSelectedSummary() {
    const items = BookingState.formData.selectedItems;
    if (items.length === 0) {
        Elements.selectedSummary.style.display = 'none';
        return;
    }
    Elements.selectedSummary.style.display = 'block';
    Elements.selectedItemsList.innerHTML = items.map(item => `
        <li>
            <span>${item.name} (${window.VELORA.CATEGORY_LABELS[item.category]})</span>
            <span>${item.price} ج.م</span>
        </li>
    `).join('');
}

// ========================================
// Step 2: Table & Time Selection
// ========================================

function initStep2() {
    Elements.guestsCount.addEventListener('change', (e) => {
        BookingState.update('guestsCount', e.target.value);
        renderTables();
    });
    Elements.bookingDate.addEventListener('change', (e) => {
        BookingState.update('date', e.target.value);
        renderTimeSlots();
        renderTables();
    });
    if (!BookingState.formData.date) {
        const today = new Date().toISOString().split('T')[0];
        Elements.bookingDate.value = today;
        BookingState.update('date', today);
    }
    renderTimeSlots();
    renderTables();
    Elements.prevStep2.addEventListener('click', () => showStep(1));
    Elements.nextStep2.addEventListener('click', () => {
        if (validateStep2()) {
            showStep(3);
            initStep3();
        }
    });
}

function renderTimeSlots() {
    const date = BookingState.formData.date;
    if (!date) return;
    const slots = window.VELORA.CONFIG.timeSlots;
    const bookedSlots = new Set();
    slots.forEach(slot => {
        let allBooked = true;
        for (let t = 1; t <= window.VELORA.CONFIG.tablesCount; t++) {
            if (!window.VELORA.Storage.isTableBooked(t, date, slot)) {
                allBooked = false;
                break;
            }
        }
        if (allBooked) bookedSlots.add(slot);
    });
    Elements.timeSlotsGrid.innerHTML = slots.map(slot => `
        <button type="button" class="time-slot-btn ${bookedSlots.has(slot) ? 'disabled' : ''} ${BookingState.formData.timeSlot === slot ? 'selected' : ''}"
                data-slot="${slot}"
                ${bookedSlots.has(slot) ? 'disabled' : ''}>
            ${formatTime(slot)}
        </button>
    `).join('');
    document.querySelectorAll('.time-slot-btn:not(.disabled)').forEach(btn => {
        btn.addEventListener('click', () => selectTimeSlot(btn.dataset.slot));
    });
    if (BookingState.formData.timeSlot && bookedSlots.has(BookingState.formData.timeSlot)) {
        BookingState.update('timeSlot', '');
        Elements.selectedTime.value = '';
    }
}

function selectTimeSlot(slot) {
    BookingState.update('timeSlot', slot);
    Elements.selectedTime.value = slot;
    Elements.timeError.style.display = 'none';
    document.querySelectorAll('.time-slot-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.slot === slot);
    });
    renderTables();
}

function renderTables() {
    const date = BookingState.formData.date;
    const timeSlot = BookingState.formData.timeSlot;
    const guestsCount = parseInt(BookingState.formData.guestsCount) || 1;
    if (!date || !timeSlot) {
        Elements.tablesGrid.innerHTML = '<div class="col-12 text-center text-muted py-4">اختر التاريخ والوقت أولاً</div>';
        return;
    }
    const tables = [];
    for (let i = 1; i <= window.VELORA.CONFIG.tablesCount; i++) {
        const isBooked = window.VELORA.Storage.isTableBooked(i, date, timeSlot);
        const capacity = getTableCapacity(i);
        tables.push({ number: i, booked: isBooked, capacity });
    }
    Elements.tablesGrid.innerHTML = tables.map(table => `
        <button type="button" class="table-btn ${table.booked ? 'disabled' : ''} ${BookingState.formData.tableNumber == table.number ? 'selected' : ''}"
                data-table="${table.number}"
                ${table.booked || table.capacity < guestsCount ? 'disabled' : ''}
                title="${table.booked ? 'محجوز' : (table.capacity < guestsCount ? `لا تتسع لـ ${guestsCount} أشخاص` : 'متاحة')}">
            ${table.number}
        </button>
    `).join('');
    document.querySelectorAll('.table-btn:not(.disabled)').forEach(btn => {
        btn.addEventListener('click', () => selectTable(parseInt(btn.dataset.table)));
    });
    if (BookingState.formData.tableNumber) {
        const selectedTable = tables.find(t => t.number === BookingState.formData.tableNumber);
        if (selectedTable && (selectedTable.booked || selectedTable.capacity < guestsCount)) {
            BookingState.update('tableNumber', '');
            Elements.selectedTable.value = '';
        }
    }
}

function getTableCapacity(tableNumber) {
    if (tableNumber <= 10) return 2;
    if (tableNumber <= 20) return 4;
    return 8;
}

function selectTable(tableNumber) {
    BookingState.update('tableNumber', tableNumber);
    Elements.selectedTable.value = tableNumber;
    Elements.tableError.style.display = 'none';
    document.querySelectorAll('.table-btn').forEach(btn => {
        btn.classList.toggle('selected', parseInt(btn.dataset.table) === tableNumber);
    });
}

function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours);
    const suffix = h >= 12 ? 'م' : 'ص';
    const displayHour = h > 12 ? h - 12 : h;
    return `${displayHour}:${minutes} ${suffix}`;
}

// ========================================
// Step 3: Payment
// ========================================

function initStep3() {
    Elements.paymentMethods.forEach(radio => {
        radio.addEventListener('change', (e) => {
            BookingState.update('paymentMethod', e.target.value);
            updatePayButton();
        });
    });
    const savedMethod = BookingState.formData.paymentMethod || 'paymob';
    const radio = document.querySelector(`input[name="paymentMethod"][value="${savedMethod}"]`);
    if (radio) radio.checked = true;
    renderBookingSummary();
    Elements.prevStep3.addEventListener('click', () => showStep(2));
    Elements.confirmBooking.addEventListener('click', confirmBooking);
}

function renderBookingSummary() {
    const items = BookingState.formData.selectedItems;
    const total = BookingState.getTotal();
    Elements.bookingSummary.innerHTML = `
        <div class="summary-row">
            <span class="summary-label">الاسم</span>
            <span class="summary-value">${BookingState.formData.fullName}</span>
        </div>
        <div class="summary-row">
            <span class="summary-label">الهاتف</span>
            <span class="summary-value">${BookingState.formData.phone}</span>
        </div>
        <div class="summary-row">
            <span class="summary-label">التاريخ</span>
            <span class="summary-value">${formatDate(BookingState.formData.date)}</span>
        </div>
        <div class="summary-row">
            <span class="summary-label">الوقت</span>
            <span class="summary-value">${formatTime(BookingState.formData.timeSlot)}</span>
        </div>
        <div class="summary-row">
            <span class="summary-label">الطاولة</span>
            <span class="summary-value">طاولة رقم ${BookingState.formData.tableNumber}</span>
        </div>
        <div class="summary-row">
            <span class="summary-label">عدد الأشخاص</span>
            <span class="summary-value">${BookingState.formData.guestsCount}</span>
        </div>
        <hr>
        <div class="summary-row">
            <span class="summary-label">الطلب (${items.length} أصناف)</span>
            <span class="summary-value">${total} ج.م</span>
        </div>
    `;
    Elements.totalAmount.textContent = total + ' ج.م';
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function confirmBooking() {
    const method = document.querySelector('input[name="paymentMethod"]:checked');
    if (!method) {
        alert('الرجاء اختيار طريقة الدفع');
        return;
    }
    BookingState.update('paymentMethod', method.value);
    const booking = {
        id: window.VELORA.Storage.generateBookingId(),
        fullName: BookingState.formData.fullName,
        phone: BookingState.formData.phone,
        items: BookingState.formData.selectedItems,
        guestsCount: parseInt(BookingState.formData.guestsCount),
        date: BookingState.formData.date,
        timeSlot: BookingState.formData.timeSlot,
        tableNumber: parseInt(BookingState.formData.tableNumber),
        total: BookingState.getTotal(),
        paymentMethod: BookingState.formData.paymentMethod,
        paymentStatus: 'paid',
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };
    window.VELORA.Storage.addBooking(booking);
    BookingState.clearDraft();
    window.location.href = `payment.html?booking=${booking.id}`;
}

// ========================================
// Initialize
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    BookingState.init();
    initStep1();
});

window.BookingState = BookingState;