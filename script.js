/**
 * Achievers IAS Academy - Main Script
 * Handles: Preloader, Theme Toggle, Canvas Particles, 3D Card Tilt,
 * Scroll Reveals, Stats Counter, Testimonials Slider, Mobile Menu
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. PRELOADER HANDLER
       ========================================================================== */
    const preloader = document.getElementById('preloader');
    
    window.addEventListener('load', () => {
        // Give a slight delay for a premium feel
        setTimeout(() => {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
            
            // Trigger animation for hero elements once preloader completes
            document.querySelectorAll('.hero-section .reveal-fade-up, .hero-section .reveal-fade-right').forEach(el => {
                el.classList.add('active');
            });
        }, 1200);
    });

    // Fallback: in case window load event doesn't fire soon
    setTimeout(() => {
        if (preloader.style.opacity !== '0') {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
        }
    }, 4000);


    /* ==========================================================================
       2. LIGHT/DARK THEME TOGGLE
       ========================================================================== */
    const themeBtn = document.getElementById('theme-toggle-btn');
    const htmlTag = document.documentElement;

    // Check existing choice or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        htmlTag.setAttribute('data-theme', savedTheme);
    } else {
        htmlTag.setAttribute('data-theme', systemPrefersDark ? 'dark' : 'light');
    }

    themeBtn.addEventListener('click', () => {
        const currentTheme = htmlTag.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlTag.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Slightly re-initialize canvas to match mode
        initCanvasParticles();
    });


    /* ==========================================================================
       3. STICKY NAVBAR & ACTIVE NAVIGATION LINK
       ========================================================================== */
    const header = document.querySelector('.main-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.scroll-section');

    const handleScroll = () => {
        const scrollY = window.scrollY;

        // Sticky Nav shrink and blur
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Active link tracking
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);


    /* ==========================================================================
       4. MOBILE HAMBURGER MENU
       ========================================================================== */
    const hamburger = document.getElementById('hamburger-menu');
    const navMenu = document.getElementById('nav-menu');

    const toggleMenu = () => {
        hamburger.classList.toggle('open');
        navMenu.classList.toggle('open');
    };

    hamburger.addEventListener('click', toggleMenu);

    // Close menu when link clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('open')) {
                toggleMenu();
            }
        });
    });


    /* ==========================================================================
       5. CANVAS FLOATING PARTICLES (Anti-Gravity Effect)
       ========================================================================== */
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    
    let particlesArray = [];
    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height + canvas.height; // Spawn below screen
            this.size = Math.random() * 3 + 1; // Size 1 to 4px
            this.speedY = Math.random() * 0.5 + 0.1; // Float speed upwards
            this.driftX = Math.random() * 0.2 - 0.1; // Random side drift
            this.baseAlpha = Math.random() * 0.4 + 0.1;
            this.alpha = this.baseAlpha;
        }

        draw() {
            const isDark = htmlTag.getAttribute('data-theme') === 'dark';
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            
            // Gold particles or soft white/blue particles
            if (Math.random() > 0.7) {
                ctx.fillStyle = `rgba(245, 166, 35, ${this.alpha})`; // gold accent
            } else {
                ctx.fillStyle = isDark ? `rgba(255, 255, 255, ${this.alpha})` : `rgba(30, 60, 114, ${this.alpha})`;
            }
            
            ctx.shadowBlur = this.size * 2;
            ctx.shadowColor = ctx.fillStyle;
            ctx.fill();
            ctx.restore();
        }

        update() {
            this.y -= this.speedY; // Floating up
            this.x += this.driftX; // Drift side to side

            // Inertia-based Mouse displacement
            if (mouse.x && mouse.y) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    // Displace slightly away from mouse
                    this.x -= dx * force * 0.03;
                    this.y -= dy * force * 0.03;
                }
            }

            // Reset when floating off-screen
            if (this.y < -10) {
                this.y = canvas.height + 10;
                this.x = Math.random() * canvas.width;
                this.alpha = this.baseAlpha;
            }
            if (this.x < -10) this.x = canvas.width + 10;
            if (this.x > canvas.width + 10) this.x = -10;
        }
    }

    const initCanvasParticles = () => {
        particlesArray = [];
        const isMobile = window.innerWidth < 768;
        const numberOfParticles = isMobile ? 35 : 80;
        
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    };

    const animateParticles = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particlesArray.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animateParticles);
    };

    initCanvasParticles();
    animateParticles();


    /* ==========================================================================
       6. 3D HOVER TILT EFFECT (Inertia-based Transformation)
       ========================================================================= */
    const tiltCards = document.querySelectorAll('.tilt-card');

    tiltCards.forEach(card => {
        let isHovered = false;
        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        card.addEventListener('mousemove', (e) => {
            isHovered = true;
            const rect = card.getBoundingClientRect();
            
            // Mouse coords relative to card bounds
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            // Calculate deviation from center (-1 to 1)
            const xPercent = (mouseX / rect.width - 0.5) * 2;
            const yPercent = (mouseY / rect.height - 0.5) * 2;
            
            // Max degrees tilt
            targetX = yPercent * -12; // tilt around X axis (looks up/down)
            targetY = xPercent * 12;  // tilt around Y axis (looks left/right)
        });

        card.addEventListener('mouseleave', () => {
            isHovered = false;
            targetX = 0;
            targetY = 0;
        });

        // Loop tilt rendering using requestAnimationFrame for butter-smooth inertia
        const renderTilt = () => {
            if (isHovered || currentX !== 0 || currentY !== 0) {
                // Apply spring interpolation
                currentX += (targetX - currentX) * 0.12;
                currentY += (targetY - currentY) * 0.12;

                // Threshold to snap back completely
                if (!isHovered && Math.abs(currentX) < 0.05 && Math.abs(currentY) < 0.05) {
                    currentX = 0;
                    currentY = 0;
                }

                card.style.transform = `perspective(1000px) rotateX(${currentX}deg) rotateY(${currentY}deg) scale3d(1.03, 1.03, 1.03)`;
            } else {
                card.style.transform = '';
            }
            requestAnimationFrame(renderTilt);
        };
        
        // Start individual spring loop for each card
        renderTilt();
    });


    /* ==========================================================================
       7. SCROLL-REVEAL OBSERVING
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal-fade-up, .reveal-fade-left, .reveal-fade-right');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Read custom delay attribute if exists
                const delayAttr = entry.target.getAttribute('data-delay');
                if (delayAttr) {
                    const delayMs = parseInt(delayAttr) * 120;
                    setTimeout(() => {
                        entry.target.classList.add('active');
                    }, delayMs);
                } else {
                    entry.target.classList.add('active');
                }
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));


    /* ==========================================================================
       8. ANIMATED STATS COUNTER
       ========================================================================== */
    const statsSection = document.querySelector('.stats-grid');
    const statNumbers = document.querySelectorAll('.stat-number');
    let counterStarted = false;

    const startCounters = () => {
        statNumbers.forEach(num => {
            const target = parseInt(num.getAttribute('data-target'));
            let count = 0;
            const duration = 1500; // 1.5s animation duration
            const increment = target / (duration / 16); // ~60fps
            
            const updateCounter = () => {
                count += increment;
                if (count < target) {
                    num.innerText = Math.ceil(count);
                    requestAnimationFrame(updateCounter);
                } else {
                    num.innerText = target + (num.parentElement.classList.contains('mini-stat-item') || num.getAttribute('data-target') === '12' ? '' : '+');
                }
            };
            
            updateCounter();
        });
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !counterStarted) {
                counterStarted = true;
                startCounters();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    if (statsSection) {
        statsObserver.observe(statsSection);
    }


    /* ==========================================================================
       9. TESTIMONIAL CAROUSEL/SLIDER
       ========================================================================== */
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.getElementById('prev-testimonial');
    const nextBtn = document.getElementById('next-testimonial');
    const indicators = document.querySelectorAll('.indicator');
    
    let currentSlide = 0;
    let autoSlideInterval;

    const showSlide = (n) => {
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(ind => ind.classList.remove('active'));
        
        currentSlide = (n + slides.length) % slides.length;
        
        slides[currentSlide].classList.add('active');
        indicators[currentSlide].classList.add('active');
    };

    const nextSlide = () => {
        showSlide(currentSlide + 1);
    };

    const prevSlide = () => {
        showSlide(currentSlide - 1);
    };

    const startAutoSlide = () => {
        clearInterval(autoSlideInterval);
        autoSlideInterval = setInterval(nextSlide, 6000); // Shift every 6 seconds
    };

    if (slides.length > 0) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            startAutoSlide(); // reset timer on manual click
        });

        nextBtn.addEventListener('click', () => {
            nextSlide();
            startAutoSlide();
        });

        indicators.forEach((ind, idx) => {
            ind.addEventListener('click', () => {
                showSlide(idx);
                startAutoSlide();
            });
        });

        startAutoSlide();
    }


    const contactForm = document.getElementById('contact-form');
    const formSuccessMsg = document.getElementById('form-success-msg');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const phone = document.getElementById('form-phone').value;
            const courseSelect = document.getElementById('form-course');
            const course = courseSelect.options[courseSelect.selectedIndex].text;
            const message = document.getElementById('form-message').value;

            // Format message for WhatsApp
            const formattedMessage = `Hello Achievers IAS Academy,\n\nI would like to make an enrollment inquiry. Here are my details:\n\n*Name*: ${name}\n*Email*: ${email}\n*Phone*: ${phone}\n*Program*: ${course}\n*Message*: ${message}`;
            const encodedText = encodeURIComponent(formattedMessage);
            const whatsappUrl = `https://wa.me/916309755808?text=${encodedText}`;

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            
            submitBtn.innerText = "Redirecting to WhatsApp...";
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';

            setTimeout(() => {
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                
                // Show Success
                formSuccessMsg.innerText = "✓ Redirecting to WhatsApp to complete your inquiry...";
                formSuccessMsg.style.display = 'block';
                
                // Open WhatsApp
                window.open(whatsappUrl, '_blank');
                
                contactForm.reset();

                // Fade away after 5 seconds
                setTimeout(() => {
                    formSuccessMsg.style.display = 'none';
                }, 5000);
            }, 1000);
        });
    }




    /* ==========================================================================
       11. MOUSE-BASED PARALLAX DEPTH (Hero background shift)
       ========================================================================== */
    const heroSection = document.getElementById('home');
    const parallaxLayers = document.querySelectorAll('.parallax-layer');

    if (heroSection && window.innerWidth > 991) {
        heroSection.addEventListener('mousemove', (e) => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            // Calculate deviation from center
            const devX = e.clientX - width / 2;
            const devY = e.clientY - height / 2;

            parallaxLayers.forEach(layer => {
                const speed = parseFloat(layer.getAttribute('data-speed'));
                // Shift opposite to mouse to increase depth
                const xVal = (devX * speed * -0.07).toFixed(2);
                const yVal = (devY * speed * -0.07).toFixed(2);
                layer.style.transform = `translate3d(${xVal}px, ${yVal}px, 0)`;
            });
        });
    }
});
