/**
 * VELORA - Main JavaScript
 * يحتوي على الإعدادات المشتركة وبيانات المنيو
 */

// ========================================
// Shared Data & Configuration (يُعرف مرة واحدة فقط)
// ========================================

const VELORA_CONFIG = {
    tablesCount: 30,
    maxGuestsPerTable: 8,
    openTime: '13:00',
    closeTime: '22:00',
    slotDuration: 90, // minutes
    timeSlots: ['13:00', '14:30', '16:00', '17:30', '19:00', '20:30'],
    storageKey: 'velora_bookings',
    adminKey: 'velora_admin_data'
};

// Menu Data - All items as requested
const MENU_DATA = {
    appetizers: [
        { id: 'app_1', name: 'Dynamite Shrimp', nameAr: 'ديناميت شريمب', description: 'جمبري مقلي بصلصة حارة كريمية', price: 180, image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&h=300&fit=crop' },
        { id: 'app_2', name: 'Mozzarella Sticks', nameAr: 'أصابع موتزاريلا', description: 'أصابع موتزاريلا مقرمشة مع صلصة مارينارا', price: 150, image: 'https://images.unsplash.com/photo-1548340748-6d9b4b7e9b8a?w=400&h=300&fit=crop' },
        { id: 'app_3', name: 'Truffle Fries', nameAr: 'بطاطس كمأة', description: 'بطاطس مقلية بزيت الكمأة وجبن بارميزان', price: 140, image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=400&h=300&fit=crop' },
        { id: 'app_4', name: 'Chicken Wings', nameAr: 'أجنحة دجاج', description: 'أجنحة دجاج متبلة بصلصة باربيكيو مدخنة', price: 160, image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400&h=300&fit=crop' },
        { id: 'app_5', name: 'Garlic Bread', nameAr: 'خبز ثوم', description: 'خبز طازج بالثوم والأعشاب والزبدة', price: 100, image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400&h=300&fit=crop' }
    ],
    mains: [
        { id: 'main_1', name: 'Grilled Ribeye Steak', nameAr: 'ستيك ريب آي مشوي', description: 'ستيك ريب آي مشوي بدرجة النضج المثالية', price: 480, image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop' },
        { id: 'main_2', name: 'Chicken Mushroom', nameAr: 'دجاج بالفطر', description: 'صدر دجاج بكريمة الفطر والطماطم المجففة', price: 320, image: 'https://images.unsplash.com/photo-1603360946369-a79b882bb57b?w=400&h=300&fit=crop' },
        { id: 'main_3', name: 'Beef Fillet', nameAr: 'فيليه بقري', description: 'فيليه بقري طري مع صلصة الفلفل الأخضر', price: 520, image: 'https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=300&fit=crop' },
        { id: 'main_4', name: 'Grilled Salmon', nameAr: 'سلمون مشوي', description: 'سلمون مشوي بجلسة الليمون والأعشاب', price: 420, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop' },
        { id: 'main_5', name: 'Chicken Alfredo', nameAr: 'دجاج ألفريدو', description: 'دجاج مشوي بصلصة ألفريدو الكريمية', price: 340, image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop' }
    ],
    pasta: [
        { id: 'pasta_1', name: 'Fettuccine Alfredo', nameAr: 'فيتوتشيني ألفريدو', description: 'فيتوتشيني بصلصة ألفريدو الكريمية الكلاسيكية', price: 280, image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop' },
        { id: 'pasta_2', name: 'Penne Arrabbiata', nameAr: 'بيني أرابياتا', description: 'بيني بصلصة طماطم حارة وفلفل أحمر', price: 260, image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&h=300&fit=crop' },
        { id: 'pasta_3', name: 'Shrimp Pasta', nameAr: 'باستا جمبري', description: 'لينجويني بجمبري طازج وثوم وزيت زيتون', price: 340, image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&h=300&fit=crop' },
        { id: 'pasta_4', name: 'Truffle Pasta', nameAr: 'باستا كمأة', description: 'تاجلياتيلي بصلصة الكمأة الفاخرة', price: 380, image: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=400&h=300&fit=crop' }
    ],
    desserts: [
        { id: 'des_1', name: 'Molten Chocolate Cake', nameAr: 'كيك شوكولاتة سائل', description: 'كيك شوكولاتة سائل بقلب دافئ مع آيس كريم فانيليا', price: 180, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop' },
        { id: 'des_2', name: 'Tiramisu', nameAr: 'تيراميسو', description: 'تيراميسو إيطالي أصيل بقهوة إسبريسو وماسكاربوني', price: 160, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=300&fit=crop' },
        { id: 'des_3', name: 'New York Cheesecake', nameAr: 'تشيز كيك نيويورك', description: 'تشيز كيك نيويورك الكريمي مع صلصة التوت', price: 170, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&h=300&fit=crop' }
    ],
    drinks: [
        { id: 'drink_1', name: 'Espresso', nameAr: 'إسبريسو', description: '', price: 60, image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&h=300&fit=crop' },
        { id: 'drink_2', name: 'Doppio Espresso', nameAr: 'دوبليو إسبريسو', description: '', price: 90, image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&h=300&fit=crop' },
        { id: 'drink_3', name: 'Cappuccino', nameAr: 'كابتشينو', description: '', price: 80, image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&h=300&fit=crop' },
        { id: 'drink_4', name: 'Caffè Latte', nameAr: 'كافيه لاتيه', description: '', price: 85, image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&h=300&fit=crop' },
        { id: 'drink_5', name: 'Caffè Macchiato', nameAr: 'كافيه ماكياتو', description: '', price: 75, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ef0e?w=400&h=300&fit=crop' },
        { id: 'drink_6', name: 'Caffè Shakerato', nameAr: 'كافيه شيكيراتو', description: '', price: 95, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&h=300&fit=crop' },
        { id: 'drink_7', name: 'Affogato', nameAr: 'أفوجاتو', description: '', price: 110, image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&h=300&fit=crop' }
    ]
};

// Category labels in Arabic
const CATEGORY_LABELS = {
    appetizers: 'المقبلات',
    mains: 'الأطباق الرئيسية',
    pasta: 'الباستا',
    desserts: 'الحلويات',
    drinks: 'المشروبات'
};

// ========================================
// Storage Utilities
// ========================================

const Storage = {
    getBookings() {
        try {
            const data = localStorage.getItem(VELORA_CONFIG.storageKey);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Error reading bookings:', e);
            return [];
        }
    },

    saveBookings(bookings) {
        try {
            localStorage.setItem(VELORA_CONFIG.storageKey, JSON.stringify(bookings));
        } catch (e) {
            console.error('Error saving bookings:', e);
        }
    },

    addBooking(booking) {
        const bookings = this.getBookings();
        bookings.push(booking);
        this.saveBookings(bookings);
        return booking;
    },

    updateBooking(bookingId, updates) {
        const bookings = this.getBookings();
        const index = bookings.findIndex(b => b.id === bookingId);
        if (index !== -1) {
            bookings[index] = { ...bookings[index], ...updates };
            this.saveBookings(bookings);
            return bookings[index];
        }
        return null;
    },

    getBooking(bookingId) {
        const bookings = this.getBookings();
        return bookings.find(b => b.id === bookingId) || null;
    },

    deleteBooking(bookingId) {
        const bookings = this.getBookings();
        const filtered = bookings.filter(b => b.id !== bookingId);
        this.saveBookings(filtered);
    },

    isTableBooked(tableNumber, date, timeSlot) {
        const bookings = this.getBookings();
        return bookings.some(b =>
            b.tableNumber === tableNumber &&
            b.date === date &&
            b.timeSlot === timeSlot &&
            ['pending', 'confirmed'].includes(b.status)
        );
    },

    getBookingsByDate(date) {
        const bookings = this.getBookings();
        return bookings.filter(b => b.date === date);
    },

    getTodayBookingsCount() {
        const today = new Date().toISOString().split('T')[0];
        return this.getBookingsByDate(today).length;
    },

    getMonthBookingsCount() {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
        const bookings = this.getBookings();
        return bookings.filter(b => b.date >= monthStart && b.date <= monthEnd).length;
    },

    generateBookingId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `VEL-${timestamp}-${random}`.toUpperCase();
    }
};

// ========================================
// Navigation & Scroll Effects
// ========================================

function initNavigation() {
    const navbar = document.getElementById('mainNav');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offset = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - navbar.offsetHeight - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// ========================================
// Hero Stats Counter Animation
// ========================================

function initHeroStats() {
    const statNumbers = document.querySelectorAll('.stat-number[data-count]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.dataset.count);
                animateCounter(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    statNumbers.forEach(el => observer.observe(el));
}

function animateCounter(element, target) {
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        element.textContent = current;
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    requestAnimationFrame(update);
}

// ========================================
// Menu Tabs
// ========================================

function initMenuTabs() {
    const tabs = document.querySelectorAll('.menu-tab');
    const panels = document.querySelectorAll('.menu-panel');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            tabs.forEach(t => t.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(target)?.classList.add('active');
        });
    });
}

// ========================================
// Scroll Animations
// ========================================

function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll, .service-card, .menu-item, .contact-item, .social-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    animatedElements.forEach(el => observer.observe(el));
    document.querySelectorAll('.service-card, .menu-item, .contact-item, .social-card').forEach((el, i) => {
        el.classList.add('animate-on-scroll');
        el.style.transitionDelay = `${i * 100}ms`;
    });
}

// ========================================
// Form Validation Helper
// ========================================

function initFormValidation() {
    const forms = document.querySelectorAll('.needs-validation');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });
}

// ========================================
// Phone Input Formatting
// ========================================

function initPhoneInput() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.startsWith('20')) {
                value = '+' + value;
            } else if (value.startsWith('0')) {
                value = '+2' + value;
            } else if (value && !value.startsWith('+')) {
                value = '+20' + value;
            }
            if (value.length > 3) {
                const parts = [];
                parts.push(value.substring(0, 3));
                const rest = value.substring(3);
                for (let i = 0; i < rest.length; i += 3) {
                    parts.push(rest.substring(i, i + 3));
                }
                value = parts.join(' ');
            }
            e.target.value = value.trim();
        });
    });
}

// ========================================
// Card Number Formatting
// ========================================

function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    let formatted = '';
    for (let i = 0; i < value.length; i += 4) {
        formatted += value.substring(i, i + 4) + ' ';
    }
    input.value = formatted.trim().substring(0, 19);
}

function formatCardExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value.substring(0, 5);
}

// ========================================
// Initialize on DOM Ready
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initHeroStats();
    initMenuTabs();
    initScrollAnimations();
    initFormValidation();
    initPhoneInput();

    const cardNumber = document.getElementById('cardNumber');
    const cardExpiry = document.getElementById('cardExpiry');
    const cardCvv = document.getElementById('cardCvv');

    if (cardNumber) {
        cardNumber.addEventListener('input', () => formatCardNumber(cardNumber));
    }
    if (cardExpiry) {
        cardExpiry.addEventListener('input', () => formatCardExpiry(cardExpiry));
    }
    if (cardCvv) {
        cardCvv.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
        });
    }

    const heroElements = document.querySelectorAll('.hero-badge, .hero-title, .hero-subtitle, .hero-actions, .hero-stats');
    heroElements.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.8s ease';
        el.style.transitionDelay = `${i * 150}ms`;
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 100);
    });
});

// ========================================
// Export for use in other scripts
// ========================================

window.VELORA = {
    CONFIG: VELORA_CONFIG,
    MENU_DATA,
    CATEGORY_LABELS,
    Storage,
    formatCardNumber,
    formatCardExpiry
};
