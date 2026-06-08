// Инициализация AOS
document.addEventListener('DOMContentLoaded', function () {
    if (window.AOS) {
        AOS.init({
            duration: 600,
            easing: 'ease-out',
            once: true,
            offset: 60
        });
    }

    initThemeToggle();
    initBackToTop();
    initIntersectionFade();
    initPdfDownload();
});

/**
 * Переключатель темы (светлая/темная)
 */
function initThemeToggle() {
    const themeSwitch = document.getElementById('themeSwitch');
    const savedTheme = localStorage.getItem('yu_theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeSwitch) {
            themeSwitch.checked = true;
        }
    }

    if (themeSwitch) {
        themeSwitch.addEventListener('change', function () {
            if (this.checked) {
                document.body.classList.add('dark-theme');
                localStorage.setItem('yu_theme', 'dark');
            } else {
                document.body.classList.remove('dark-theme');
                localStorage.setItem('yu_theme', 'light');
            }
        });
    }
}

/**
 * Кнопка наверх с плавным скроллом
 */
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/**
 * IntersectionObserver для fade-in/slide-up секций
 */
function initIntersectionFade() {
    const sections = document.querySelectorAll('.fade-section');
    if (!('IntersectionObserver' in window) || sections.length === 0) {
        sections.forEach((el) => {
            el.classList.add('visible');
        });
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.2
        }
    );

    sections.forEach((section) => observer.observe(section));
}

/**
 * Экспорт визитки в PDF через html2canvas + jsPDF
 */
function initPdfDownload() {
    const btn = document.getElementById('downloadPdfBtn');
    const card = document.getElementById('business-card');
    if (!btn || !card || !window.html2canvas || !window.jspdf) return;

    btn.addEventListener('click', async () => {
        btn.disabled = true;
        btn.classList.remove('pulse-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Подготовка PDF...';

        try {
            const backToTopBtn = document.getElementById('backToTop');
            if (backToTopBtn) {
                backToTopBtn.style.display = 'none';
            }
            const themeToggle = document.querySelector('.theme-toggle');
            if (themeToggle) {
                themeToggle.style.display = 'none';
            }

            const scale = 2;
            const canvas = await html2canvas(card, {
                scale: scale,
                useCORS: true,
                backgroundColor: null,
                scrollX: 0,
                scrollY: -window.scrollY,
                windowWidth: document.documentElement.clientWidth,
                windowHeight: document.documentElement.clientHeight
            });

            const imgData = canvas.toDataURL('image/png');

            const pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const imgWidth = pageWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            if (imgHeight <= pageHeight) {
                pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            } else {
                let heightLeft = imgHeight;
                let position = 0;

                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;

                while (heightLeft > 0) {
                    position = heightLeft - imgHeight;
                    pdf.addPage();
                    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                    heightLeft -= pageHeight;
                }
            }

            pdf.save('Юр_Интуиция_электронная_визитка.pdf');
        } catch (error) {
            console.error('Ошибка генерации PDF:', error);
            alert('Не удалось сформировать PDF. Попробуйте еще раз.');
        } finally {
            const backToTopBtn = document.getElementById('backToTop');
            if (backToTopBtn) {
                backToTopBtn.style.display = '';
            }
            const themeToggle = document.querySelector('.theme-toggle');
            if (themeToggle) {
                themeToggle.style.display = '';
            }

            btn.disabled = false;
            btn.innerHTML = originalText;
            btn.classList.add('pulse-btn');
        }
    });
}