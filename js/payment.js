/**
 * VELORA - Payment Page JavaScript
 * Handles payment processing for Paymob and InstaPay (demo mode)
 */

// ========================================
// Payment State
// ========================================

const PaymentState = {
    booking: null,
    selectedMethod: 'paymob',
    paymobPaid: false,
    instapayPaid: false,

    init() {
        // Get booking ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const bookingId = urlParams.get('booking');

        if (bookingId) {
            this.booking = window.VELORA.Storage.getBooking(bookingId);
        } else {
            // Try to get from sessionStorage
            const saved = sessionStorage.getItem('velora_last_booking');
            if (saved) {
                try {
                    this.booking = JSON.parse(saved);
                } catch (e) {
                    console.error('Error parsing booking:', e);
                }
            }
        }

        if (!this.booking) {
            // Redirect to booking page if no booking found
            window.location.href = 'booking.html';
            return;
        }

        this.renderBookingInfo();
        this.initPaymentMethods();
    },

    renderBookingInfo() {
        const booking = this.booking;

        // Update booking reference
        document.getElementById('bookingRefDisplay').textContent = booking.id;
        document.getElementById('finalBookingRef').textContent = booking.id;

        // Update InstaPay info
        document.getElementById('instapayAmount').textContent = booking.total + ' ج.م';
        document.getElementById('instapayRef').textContent = booking.id;

        // Render summary
        const summaryEl = document.getElementById('paymentSummary');
        summaryEl.innerHTML = `
            <div class="summary-row">
                <span class="summary-label">الاسم</span>
                <span class="summary-value">${booking.fullName}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">الهاتف</span>
                <span class="summary-value">${booking.phone}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">التاريخ</span>
                <span class="summary-value">${formatDate(booking.date)}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">الوقت</span>
                <span class="summary-value">${formatTime(booking.timeSlot)}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">الطاولة</span>
                <span class="summary-value">طاولة رقم ${booking.tableNumber}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">عدد الأشخاص</span>
                <span class="summary-value">${booking.guestsCount}</span>
            </div>
        `;

        document.getElementById('paymentTotal').textContent = booking.total + ' ج.م';
    },

    initPaymentMethods() {
        const paymobRadio = document.getElementById('paymobRadio');
        const instapayRadio = document.getElementById('instapayRadio');
        const payBtn = document.getElementById('payButton');
        const payBtnText = document.getElementById('payButtonText');
        const paySpinner = document.getElementById('paySpinner');

        // Paymob form inputs
        const cardNumber = document.getElementById('cardNumber');
        const cardExpiry = document.getElementById('cardExpiry');
        const cardCvv = document.getElementById('cardCvv');
        const cardName = document.getElementById('cardName');

        // Payment method change
        [paymobRadio, instapayRadio].forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.selectedMethod = e.target.value;
                this.togglePaymentDetails();
                this.updatePayButton();
            });
        });

        // Format card inputs
        if (cardNumber) {
            cardNumber.addEventListener('input', () => {
                window.VELORA.formatCardNumber(cardNumber);
                this.updatePayButton();
            });
        }
        if (cardExpiry) {
            cardExpiry.addEventListener('input', () => {
                window.VELORA.formatCardExpiry(cardExpiry);
                this.updatePayButton();
            });
        }
        if (cardCvv) {
            cardCvv.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
                this.updatePayButton();
            });
        }
        if (cardName) {
            cardName.addEventListener('input', () => this.updatePayButton());
        }

        // Pay button
        payBtn.addEventListener('click', () => this.processPayment());

        // InstaPay simulation
        const simulateBtn = document.getElementById('simulateInstapay');
        if (simulateBtn) {
            simulateBtn.addEventListener('click', () => this.simulateInstapay());
        }

        // Success modal button
        document.getElementById('goToConfirmation').addEventListener('click', () => {
            window.location.href = `admin.html#section-bookings`;
        });

        // Initial button state
        this.updatePayButton();
    },

    togglePaymentDetails() {
        const paymobDetails = document.getElementById('paymobDetails');
        const instapayDetails = document.getElementById('instapayDetails');
        const payBtn = document.getElementById('payButton');
        const payBtnText = document.getElementById('payButtonText');

        if (this.selectedMethod === 'paymob') {
            paymobDetails.style.display = 'block';
            instapayDetails.style.display = 'none';
            payBtnText.textContent = `ادفع ${this.booking.total} ج.م`;
        } else {
            paymobDetails.style.display = 'none';
            instapayDetails.style.display = 'block';
            payBtnText.textContent = this.instapayPaid ? 'تأكيد الحجز' : 'أكمل الدفع عبر إنستاباي ثم اضغط هنا';
        }
    },

    updatePayButton() {
        const payBtn = document.getElementById('payButton');
        const payBtnText = document.getElementById('payButtonText');
        let valid = false;

        if (this.selectedMethod === 'paymob') {
            const cardNumber = document.getElementById('cardNumber')?.value.replace(/\s/g, '') || '';
            const cardExpiry = document.getElementById('cardExpiry')?.value || '';
            const cardCvv = document.getElementById('cardCvv')?.value || '';
            const cardName = document.getElementById('cardName')?.value.trim() || '';

            valid = cardNumber.length >= 16 && cardExpiry.length === 5 && cardCvv.length === 3 && cardName.length > 0;

            if (!valid) {
                payBtnText.textContent = `ادفع ${this.booking.total} ج.م`;
            }
        } else {
            valid = this.instapayPaid;
            payBtnText.textContent = this.instapayPaid ? 'تأكيد الحجز' : 'أكمل الدفع عبر إنستاباي ثم اضغط هنا';
        }

        payBtn.disabled = !valid;
    },

    async processPayment() {
        const payBtn = document.getElementById('payButton');
        const payBtnText = document.getElementById('payButtonText');
        const paySpinner = document.getElementById('paySpinner');

        payBtn.disabled = true;
        paySpinner.classList.remove('d-none');
        payBtnText.textContent = 'جاري المعالجة...';

        // Simulate payment processing
        await this.delay(2000);

        // Generate transaction reference
        const transactionRef = 'TXN-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();

        // Update booking with payment info
        const updatedBooking = window.VELORA.Storage.updateBooking(this.booking.id, {
            paymentStatus: 'paid',
            transactionRef: transactionRef,
            status: 'confirmed',
            paidAt: new Date().toISOString()
        });

        this.booking = updatedBooking;

        paySpinner.classList.add('d-none');
        payBtnText.textContent = 'تم الدفع بنجاح';

        // Show success modal
        document.getElementById('finalBookingRef').textContent = this.booking.id;
        document.getElementById('transactionRef').textContent = transactionRef;

        const modal = new bootstrap.Modal(document.getElementById('paymentSuccessModal'));
        modal.show();

        // Clear session storage
        sessionStorage.removeItem('velora_last_booking');
    },

    simulateInstapay() {
        const btn = document.getElementById('simulateInstapay');
        const originalHTML = btn.innerHTML;

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>جاري المحاكاة...';

        this.delay(1500).then(() => {
            this.instapayPaid = true;
            btn.innerHTML = '<i class="bi bi-check-circle me-2"></i>تم الدفع بنجاح (تجريبي)';
            btn.classList.remove('btn-gold');
            btn.classList.add('btn-success');
            this.updatePayButton();

            // Show success alert
            const alertDiv = document.createElement('div');
            alertDiv.className = 'alert alert-success mt-3';
            alertDiv.innerHTML = '<i class="bi bi-check-circle me-2"></i>تم محاكاة دفع إنستاباي بنجاح! يمكنك الآن تأكيد الحجز.';
            btn.parentNode.insertBefore(alertDiv, btn.nextSibling);

            setTimeout(() => alertDiv.remove(), 5000);
        });
    },

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

// ========================================
// Helper Functions
// ========================================

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours);
    const suffix = h >= 12 ? 'م' : 'ص';
    const displayHour = h > 12 ? h - 12 : h;
    return `${displayHour}:${minutes} ${suffix}`;
}

// ========================================
// Initialize
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    PaymentState.init();
});