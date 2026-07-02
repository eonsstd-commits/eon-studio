/* ============================================================
   EON STUDIO — script.js
   İçerik:
   1) Navbar scroll durumu (arka plan/blur)
   2) Mobil hamburger menü
   3) Akıcı kaydırma (smooth scroll) — menü linkleri
   4) Scroll ile ortaya çıkma animasyonu (Intersection Observer)
   5) Yukarı çık butonu
   6) İletişim formu (client-side doğrulama + demo gönderim)
   ============================================================ */

/* ---------------------------------------------------------
   0) YÜKLEME EKRANI (Preloader) — sayfa tamamen yüklenince gizle
   Not: DOMContentLoaded'dan bağımsız, en erken noktada dinleniyor.
--------------------------------------------------------- */
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  // Kullanıcı çok hızlı bağlantıda olsa bile amblemin
  // fark edilmesi için minik bir minimum gösterim süresi
  setTimeout(() => {
    preloader.classList.add('is-hidden');
  }, 500);
});

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     1) NAVBAR — sayfa kaydırıldığında görünümü değiştir
  --------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  const handleNavbarScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  };

  handleNavbarScroll();
  window.addEventListener('scroll', handleNavbarScroll, { passive: true });


  /* ---------------------------------------------------------
     2) MOBİL HAMBURGER MENÜ
  --------------------------------------------------------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const navMenu = document.getElementById('navMenu');

  const closeMenu = () => {
    navMenu.classList.remove('is-open');
    burgerBtn.classList.remove('is-active');
    burgerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  const toggleMenu = () => {
    const isOpen = navMenu.classList.toggle('is-open');
    burgerBtn.classList.toggle('is-active', isOpen);
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  burgerBtn.addEventListener('click', toggleMenu);

  // Bir menü linkine tıklanınca mobil menüyü kapat
  document.querySelectorAll('.navbar__link, .navbar__cta').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // ESC tuşu ile menüyü kapat
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });


  /* ---------------------------------------------------------
     3) AKICI KAYDIRMA (Smooth Scroll)
     Not: CSS'te "scroll-behavior: smooth" zaten tanımlı,
     ancak sabit navbar yüksekliğini telafi etmek için
     JS ile hassas kontrol sağlıyoruz.
  --------------------------------------------------------- */
  const navbarOffset = () => navbar.offsetHeight + 12;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length <= 1) return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navbarOffset();

      window.scrollTo({
        top,
        behavior: 'smooth'
      });
    });
  });


  /* ---------------------------------------------------------
     4) SCROLL REVEAL — [data-reveal] öğeleri görünür olunca canlansın
  --------------------------------------------------------- */
  const revealTargets = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Aynı bölümdeki öğeler için hafif kademeli gecikme
        const delay = (index % 4) * 90;
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
  });

  revealTargets.forEach((el) => revealObserver.observe(el));


  /* ---------------------------------------------------------
     4b) SSS AKORDEONU — tek seferde bir soru açık kalır
  --------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const questionBtn = item.querySelector('.faq-item__question');

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        questionBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });


  /* ---------------------------------------------------------
     5) YUKARI ÇIK BUTONU
  --------------------------------------------------------- */
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  const handleScrollTopVisibility = () => {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add('is-visible');
    } else {
      scrollTopBtn.classList.remove('is-visible');
    }
  };

  handleScrollTopVisibility();
  window.addEventListener('scroll', handleScrollTopVisibility, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ---------------------------------------------------------
     6) İLETİŞİM FORMU — EmailJS ile GERÇEK e-posta gönderimi
     ---------------------------------------------------------
     Bu form, sayfa yeniden yüklenmeden (AJAX) e-postayı doğrudan
     eonsstd@gmail.com adresine iletir. Bunun çalışması için AŞAĞIDAKİ
     3 DEĞERİ kendi ücretsiz EmailJS hesabınızdan almanız gerekir:

     1) https://www.emailjs.com adresinde ÜCRETSİZ hesap açın.
     2) "Email Services" > "Add New Service" > Gmail'i seçip
        eonsstd@gmail.com hesabıyla bağlanın. Size bir SERVICE ID verir
        (örn. "service_abc1234").
     3) "Email Templates" > "Create New Template" ile bir şablon oluşturun.
        Şablon içinde şu değişkenleri kullanın: {{from_name}}, {{from_email}},
        {{message}}. Şablonun "To email" alanına eonsstd@gmail.com yazın.
        Size bir TEMPLATE ID verir (örn. "template_xyz789").
     4) "Account" > "General" sayfasından PUBLIC KEY'inizi kopyalayın.
     5) Aşağıdaki EMAILJS_CONFIG içindeki 3 alanı kendi değerlerinizle
        değiştirin. Kaydedip sayfayı yenileyin — form artık gerçekten
        eonsstd@gmail.com adresine e-posta gönderecektir.
  --------------------------------------------------------- */
  const EMAILJS_CONFIG = {
    publicKey: '5syye-i92Zr4tfV-_',     // EmailJS > Account > General
    serviceId: 'service_q19oqy1',     // EmailJS > Email Services (Gmail: eonsstd@gmail.com)
    templateId: 'template_my3hbg2'    // EmailJS > Email Templates
  };

  const isEmailjsConfigured = () =>
    typeof emailjs !== 'undefined' &&
    EMAILJS_CONFIG.publicKey !== 'YOUR_PUBLIC_KEY' &&
    EMAILJS_CONFIG.serviceId !== 'YOUR_SERVICE_ID' &&
    EMAILJS_CONFIG.templateId !== 'YOUR_TEMPLATE_ID';

  if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.publicKey !== 'YOUR_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
  }

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  const setStatus = (message, isError = false) => {
    formStatus.textContent = message;
    formStatus.style.color = isError ? '#ff6b6b' : 'var(--lila)';
  };

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
      setStatus('Lütfen tüm alanları doldurun.', true);
      return;
    }

    if (!emailPattern.test(email)) {
      setStatus('Lütfen geçerli bir e-posta adresi girin.', true);
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalLabel = submitBtn.querySelector('.btn__label').textContent;

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn__label').textContent = 'Gönderiliyor...';

    // EmailJS henüz yapılandırılmadıysa kullanıcıyı ve geliştiriciyi net şekilde bilgilendir
    if (!isEmailjsConfigured()) {
      console.warn(
        '[EON Studio] E-posta gönderimi aktif değil: script.js dosyasındaki ' +
        'EMAILJS_CONFIG alanlarını (publicKey, serviceId, templateId) kendi ' +
        'EmailJS hesabınızın bilgileriyle doldurmanız gerekiyor. ' +
        'Adımlar için script.js içindeki yorum satırlarına bakın.'
      );
      setStatus('E-posta gönderimi henüz yapılandırılmadı. Lütfen script.js içindeki kurulum adımlarını tamamlayın.', true);
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn__label').textContent = originalLabel;
      return;
    }

    emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
      from_name: name,
      from_email: email,
      message: message,
      to_email: 'eonsstd@gmail.com'
    })
      .then(() => {
        setStatus(`Teşekkürler ${name}, mesajınız eonsstd@gmail.com adresine iletildi! En kısa sürede dönüş yapacağız.`);
        contactForm.reset();
      })
      .catch((error) => {
        console.error('[EON Studio] E-posta gönderim hatası:', error);
        setStatus('Mesaj gönderilirken bir sorun oluştu. Lütfen tekrar deneyin veya info@eonstudio.com adresinden bize ulaşın.', true);
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn__label').textContent = originalLabel;
      });
  });


  /* ---------------------------------------------------------
     Footer'daki yıl bilgisini otomatik güncelle
  --------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
