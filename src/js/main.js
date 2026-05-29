/* ─── NovaCore — Master Logic Module ─── */

document.addEventListener('DOMContentLoaded', () => {

    /* ═══════════════════════════════════
       1. LOADING SCREEN
    ═══════════════════════════════════ */
    const isSubPage = window.location.pathname.includes('/pages/') || window.location.pathname.includes('/auth/');
    const isDeepPage = window.location.pathname.includes('/user/') || window.location.pathname.includes('/admin/');
    const pathPrefix = isDeepPage ? '../../' : (isSubPage ? '../' : '');

    const loaderHTML = `
        <div id="loader" style="position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;transition:opacity 0.8s;">
            <div style="text-align:center;">
                <img src="${pathPrefix}assets/icon/novacore-logo.svg" width="70" style="margin-bottom:20px; filter: drop-shadow(0 0 10px #C9A227); animation: pulse 1.5s infinite;">
                <div style="color: #444; font-size: 0.75rem; letter-spacing: 3px; text-transform: uppercase;">Initializing</div>
            </div>
        </div>
    `;

    if (!document.getElementById('loader')) {
        document.body.insertAdjacentHTML('afterbegin', loaderHTML);
    }

    window.addEventListener('load', () => {
        setTimeout(() => {
            const loaderEl = document.getElementById('loader');
            if (loaderEl) {
                loaderEl.style.opacity = '0';
                setTimeout(() => loaderEl.remove(), 800);
            }
        }, 600);
    });


    /* ═══════════════════════════════════
       2. STICKY HEADER WITH GLASSMORPHISM
    ═══════════════════════════════════ */
    const header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', () => {
            header.classList.toggle('scrolled', window.scrollY > 50);
        });
    }


    /* ═══════════════════════════════════
       3. SCROLL REVEAL (Intersection Observer)
    ═══════════════════════════════════ */
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        revealElements.forEach(el => revealObserver.observe(el));
    }


    /* ═══════════════════════════════════
       4. PARALLAX HERO
    ═══════════════════════════════════ */
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        window.addEventListener('scroll', () => {
            if (window.innerWidth > 768) {
                const scroll = window.scrollY;
                heroBg.style.transform = `scale(${1.1 + scroll * 0.0005}) translateY(${scroll * 0.3}px)`;
            }
        });
    }


    /* ═══════════════════════════════════
       5. MOBILE HAMBURGER MENU
    ═══════════════════════════════════ */
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('open');
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : 'auto';
        });

        // Close mobile menu on link click
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.classList.remove('open');
                document.body.style.overflow = 'auto';
            });
        });
    }


    /* ═══════════════════════════════════
       6. SMOOTH SCROLL for anchor links
    ═══════════════════════════════════ */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });


    /* ═══════════════════════════════════
       7. HERO BANNER SLIDER
    ═══════════════════════════════════ */
    const slides = document.querySelectorAll('.slide');
    if (slides.length > 1) {
        let currentSlide = 0;
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 5000);
    }


    /* ═══════════════════════════════════
       8. CART SYSTEM (localStorage)
       - addToCart()
       - updateCartCount()
       - showToast()
    ═══════════════════════════════════ */

    /**
     * Add item to cart with quantity tracking.
     * Shows quantity count feedback when item is added.
     */
    window.addToCart = function (name, price, image) {
        let cart = JSON.parse(localStorage.getItem('novaCart')) || [];
        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity += 1;
            showToast(`${name} quantity: ${existingItem.quantity}`);
        } else {
            cart.push({ name, price, image, quantity: 1 });
            showToast(`Added ${name} to cart`);
        }

        localStorage.setItem('novaCart', JSON.stringify(cart));
        updateCartCount();

        // Animate the cart icon for visual feedback
        const cartBtn = document.querySelector('[aria-label="Cart"]');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.3)';
            setTimeout(() => { cartBtn.style.transform = 'scale(1)'; }, 300);
        }
    };

    /**
     * Update all cart count badges across the page.
     * Shows total quantity of items.
     */
    window.updateCartCount = function () {
        const cart = JSON.parse(localStorage.getItem('novaCart')) || [];
        const count = cart.reduce((acc, item) => acc + item.quantity, 0);
        const badges = document.querySelectorAll('.cart-badge, #cart-count');
        badges.forEach(badge => {
            badge.innerText = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        });
    };

    /**
     * Toast notification system with auto-dismiss.
     */
    function showToast(msg) {
        // Remove existing toast
        const existing = document.querySelector('.nova-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'nova-toast';
        toast.style.cssText = `
            position: fixed; bottom: 30px; right: 30px; 
            padding: 16px 28px; z-index: 10000;
            background: rgba(10,10,10,0.95); backdrop-filter: blur(20px);
            border: 1px solid rgba(201,162,39,0.3);
            border-radius: 12px;
            color: #FFF; font-weight: 500; font-size: 0.9rem;
            display: flex; align-items: center; gap: 12px;
            box-shadow: 0 15px 40px rgba(0,0,0,0.5);
            animation: toastIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        `;
        toast.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A227" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            ${msg}
        `;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(15px)';
            toast.style.transition = 'all 0.4s';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // Inject toast animation keyframes
    if (!document.getElementById('nova-toast-styles')) {
        const style = document.createElement('style');
        style.id = 'nova-toast-styles';
        style.textContent = `
            @keyframes toastIn {
                from { opacity: 0; transform: translateY(20px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
        `;
        document.head.appendChild(style);
    }

    // Initialize cart count on page load
    updateCartCount();


    /* ═══════════════════════════════════
       9. PASSWORD VISIBILITY TOGGLE
    ═══════════════════════════════════ */
    document.querySelectorAll('.password-toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            const input = toggle.parentElement.querySelector('input[type="password"], input[type="text"]');
            if (input) {
                const isPw = input.type === 'password';
                input.type = isPw ? 'text' : 'password';
                toggle.innerHTML = isPw
                    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
                    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
            }
        });
    });


    /* ═══════════════════════════════════
       10. FORM VALIDATION HELPER
    ═══════════════════════════════════ */
    window.validateForm = function (formId) {
        const form = document.getElementById(formId);
        if (!form) return false;

        let isValid = true;
        const inputs = form.querySelectorAll('input[required]');

        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.borderColor = '#ff4444';
                isValid = false;
            } else {
                input.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });

        return isValid;
    };

});
