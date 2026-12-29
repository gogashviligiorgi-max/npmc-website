/* ============================================================
   NPMC — Main JavaScript
   ============================================================ */

// ---- NAV SCROLL EFFECT ----
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ---- MOBILE BURGER MENU ----
const burger = document.getElementById('navBurger');
const navMenu = document.getElementById('navMenu');

// iOS-style card: placed under the burger, soft dimmed page behind, closes on tap outside / Esc.
const navScrim = document.createElement('div');
navScrim.id = 'navScrim';
document.body.appendChild(navScrim);

function placeMenu() {
  const r = burger.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const w = Math.min(340, vw - 20);
  const onRight = r.left + r.width / 2 > vw / 2;          // burger on the right → card hangs from its right edge
  const x = Math.max(10, Math.min(onRight ? r.right - w : r.left, vw - w - 10));
  navMenu.style.setProperty('--menu-x', x + 'px');
  navMenu.style.setProperty('--menu-origin', onRight ? 'top right' : 'top left');
}

function setMenu(open) {
  if (open) placeMenu();
  navMenu.classList.toggle('open', open);
  document.documentElement.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  if (!open) navMenu.querySelectorAll('.sub-open').forEach(li => li.classList.remove('sub-open'));
}

burger.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));
navScrim.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
window.addEventListener('resize', () => { if (navMenu.classList.contains('open')) placeMenu(); });

// "მეთოდები" in the card: first tap opens the list of methods in place.
navMenu.querySelectorAll('.nav__item--drop > .nav__link').forEach(link => {
  link.addEventListener('click', (e) => {
    if (!navMenu.classList.contains('open')) return;   // wide screens: normal link
    e.preventDefault();
    e.stopImmediatePropagation();
    link.parentElement.classList.toggle('sub-open');
  });
});

// Close menu when a link is clicked (mobile fix: manual scroll after menu closes)
navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', (e) => {
    let href = link.getAttribute('href');
    // "/#team" on the home page is the same page: treat it like "#team" (close the menu, scroll).
    try {
      const u = new URL(link.href, location.href);
      if (u.hash && u.pathname === location.pathname) href = u.hash;
    } catch (_) { /* keep href */ }
    if (href && href.startsWith('#')) {
      e.preventDefault();
      setMenu(false);
      setTimeout(() => {
        const target = document.querySelector(href);
        if (target) {
          const navH = (document.getElementById('nav') || {offsetHeight: 70}).offsetHeight;
          const y = target.getBoundingClientRect().top + window.pageYOffset - navH;
          window.scrollTo(0, y);
        }
      }, 80);
    } else {
      setMenu(false);
    }
  });
});

// ---- FADE-UP ANIMATIONS ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

// ---- METHODS TABS ----
const tabs = document.querySelectorAll('.methods__tab');
const panels = document.querySelectorAll('.methods__panel');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;

    tabs.forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    panels.forEach(p => p.classList.remove('active'));

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');

    const panel = document.getElementById('tab-' + target);
    if (panel) {
      panel.classList.add('active');
      window.dispatchEvent(new CustomEvent('npmc-tab-open', { detail: target }));
      // Animate cards inside
      panel.querySelectorAll('.methods__detail-card, .methods__panel-intro').forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(16px)';
        setTimeout(() => {
          el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, i * 80);
      });
    }
  });
});

// ---- FAQ ACCORDION ----
document.querySelectorAll('.faq__question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const answer = item.querySelector('.faq__answer');
    const isOpen = item.classList.contains('open');

    // Close all
    document.querySelectorAll('.faq__item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq__answer').classList.remove('open');
      i.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
    });

    // Open clicked if it was closed
    if (!isOpen) {
      item.classList.add('open');
      answer.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// ---- TEAM MODAL ----
const teamData = {
  gg: {
    initials: 'GG',
    name: 'George Gogashvili',
    role: 'ნეიროფსიქომოდულაციის დირექტორი',
    content: `
      <div class="modal-section">
        <p>ნეიროფსიქომოდულაციის ცენტრის დირექტორი. სპეციალიზება: QEEG ანალიზი, TMS პროტოკოლი, ნეიროფიდბექი. საქართველოში ამ მეთოდის პიონერი. 10+ წლიანი გამოცდილება.</p>
      </div>
      <div class="modal-section">
        <h4>სერტიფიკაციები</h4>
        <ul><li>QEEG სპეციალისტი</li><li>TMS სერტიფიცირებული</li><li>ნეიროფიდბექი</li></ul>
      </div>
    `
  },
  am: {
    initials: 'AM',
    name: 'Dr. Aza Mantasashvili (MD, M.S.)',
    role: 'ნეიროფსიქოთერაპევტი | Mental Azademy-ს დამფუძნებელი',
    content: `
      <div class="modal-section">
        <p>Dr. აზა მანთაშაშვილი წარმოადგენს ნეირომეცნიერებაზე დაფუძნებული ინტეგრაციული მენტალური ჯანმრთელობის მიმართულების წამყვან სპეციალისტს. მისი საქმიანობა აერთიანებს კლასიკურ მედიცინას, ფსიქოლოგიასა და თანამედროვე ნეირომოდულაციურ ტექნოლოგიებს.</p>
        <p><em>მისი პროფესიული ფილოსოფია მარტივია: მენტალური ჯანმრთელობის საფუძველი ტვინის ფუნქციური რეგულაციაა.</em></p>
      </div>
      <div class="modal-section">
        <h4>🛡️ პროფესიული გამოცდილება</h4>
        <ul>
          <li>ექიმი (MD) — თბილისის სახელმწიფო სამედიცინო უნივერსიტეტი</li>
          <li>M.S. კლინიკური მენტალური ჯანმრთელობის კონსულტირებაში — Capella University (USA)</li>
          <li>ნეიროფიდბექის დირექტორი (ნიუ-იორკი)</li>
          <li>Mental Azademy-ს დამფუძნებელი (ნიუ-იორკი და თბილისი)</li>
        </ul>
      </div>
      <div class="modal-section">
        <h4>🧬 მეთოდოლოგია: Neuropsychomodulation Therapy (NPMT)</h4>
        <ul>
          <li>QEEG Brain Mapping — ტვინის ფუნქციური დიაგნოსტიკა და "რუკის" შექმნა</li>
          <li>Neurofeedback — ტვინის თვითრეგულაციის სწავლება და ტრენინგი</li>
          <li>Neuromodulation — არაინვაზიური ტექნოლოგიები: TMS, tDCS და PEMF</li>
          <li>Evidence-based Psychotherapy — მტკიცებულებებზე დაფუძნებული თერაპია (CBT)</li>
        </ul>
      </div>
      <div class="modal-section">
        <h4>📑 კლინიკური ინტერესის სფეროები</h4>
        <ul>
          <li>დეპრესია და შფოთვითი აშლილობები</li>
          <li>ADHD (ყურადღების დეფიციტისა და ჰიპერაქტივობის სინდრომი)</li>
          <li>OCD (ობსესიურ-კომპულსიური აშლილობა)</li>
          <li>ძილის დარღვევები და სტრესული მდგომარეობები</li>
        </ul>
      </div>
      <div class="modal-section">
        <h4>💡 პროფესიული ხედვა</h4>
        <p>„მენტალური ჯანმრთელობის პრობლემები ხშირად ტვინის აქტივობის დისბალანსის შედეგია. ჩვენი მიზანია არა მხოლოდ სიმპტომების შემცირება, არამედ ტვინის ფუნქციური მდგომარეობის ღრმა და მდგრადი ცვლილება ნეიროპლასტიურობის პრინციპების გამოყენებით."</p>
      </div>
      <div class="modal-section">
        <h4>✨ რატომ უნდა აირჩიოთ ჩვენი ცენტრი?</h4>
        <ul>
          <li><strong>ობიექტურობა:</strong> ტვინის აქტივობა არის გაზომვადი (QEEG)</li>
          <li><strong>ინდივიდუალიზმი:</strong> ყოველი მკურნალობის გეგმა იქმნება პაციენტის ტვინის "რუკის" მიხედვით</li>
          <li><strong>ინოვაცია:</strong> თანამედროვე, უსაფრთხო, არაინვაზიური მეთოდები</li>
          <li><strong>საერთაშორისო სტანდარტი:</strong> ამერიკული გამოცდილება და სამეცნიერო მიდგომა</li>
        </ul>
      </div>
      <div class="modal-section">
        <p><em>მომავალი ნეირომეცნიერებაშია.</em></p>
      </div>
    `
  }
};

// ── Fullscreen Overlay (shared for all detail views) ──
const fsOverlay = document.getElementById('fsOverlay');
const fsBody    = document.getElementById('fsBody');
const fsBack    = document.getElementById('fsBack');

function openFs(html) {
  if (!fsOverlay || !fsBody) return;
  fsBody.innerHTML = html;
  fsOverlay.style.cssText = 'position:fixed!important;inset:0!important;z-index:99999!important;display:flex!important;align-items:center;justify-content:center;padding:20px;background:rgba(5,5,12,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);';
  fsBody.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  if (fsBack) fsBack.focus();
}

function closeFs() {
  if (!fsOverlay) return;
  fsOverlay.style.cssText = 'display:none!important;';
  document.body.style.overflow = '';
}

if (fsBack) fsBack.addEventListener('click', closeFs);

if (fsOverlay) fsOverlay.addEventListener('click', e => {
  if (e.target === fsOverlay) closeFs();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && fsOverlay && !fsOverlay.hidden) closeFs();
});

// Buttons wired by data attributes (no inline onclick — the site's CSP blocks inline handlers).
document.addEventListener('click', e => {
  const teamBtn = e.target.closest('[data-team]');
  if (teamBtn) { window.openTeamModal(teamBtn.dataset.team); return; }
  if (e.target.closest('[data-close-fs]')) closeFs();
});

function openTeamModal(key) {
  const d = teamData[key];
  if (!d) return;
  openFs(`
    <div class="modal-header">
      <div class="modal-header__icon" style="font-size:1.4rem;font-weight:700;color:var(--accent)">${d.initials}</div>
      <div>
        <h2>${d.name}</h2>
        <p>${d.role}</p>
      </div>
    </div>
    ${d.content}
    <div class="modal-cta">
      <a href="#contact" class="btn btn--primary" data-close-fs>დაჯავშნე კონსულტაცია</a>
    </div>
  `);
}

// ---- CONDITION MODAL ----
const conditionData = {
  adhd: {
    title: 'ADHD',
    subtitle: 'ყურადღების დეფიციტისა და ჰიპერაქტივობის სინდრომი',
    icon: `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="1.5"/><path d="M12 20c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="currentColor"/></svg>`,
    description: 'ADHD (Attention Deficit Hyperactivity Disorder) — ნეიროგანვითარების აშლილობაა, რომელიც გავლენას ახდენს ყურადღების კონცენტრაციაზე, იმპულსების კონტროლსა და ფიზიკური აქტივობის დონეზე. ის გვხვდება როგორც ბავშვებში, ისე მოზრდილებში. ხშირ შემთხვევაში, მხოლოდ მედიკამენტური მკურნალობა ნაწილობრივ ეფექტურია, რადგან ის სიმპტომებს ნიღბავს, მაგრამ არ ცვლის ტვინის მუშაობის პატერნს.',
    symptoms: ['ფოკუსის შენარჩუნების სირთულე და ყურადღების გაფანტულობა', 'იმპულსური გადაწყვეტილებები და ქცევები', 'ფიზიკური ჰიპერაქტივობა ან შინაგანი მოუსვენრობა', 'დროის მართვისა და ორგანიზების პრობლემები', 'გულმავიწყობა და ყოველდღიური ამოცანების შესრულების სირთულე'],
    qeeg: [
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'ჭარბი აქტივობა ფრონტალურ ზონაში — კლასიკური ADHD ნიმუში' },
      { name: 'Beta', hz: '13–30 Hz', status: 'low', desc: 'დეფიციტი შუბლის წილში, რაც იწვევს ფოკუსირების სირთულეს' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'normal', desc: 'ხშირად ნორმის ფარგლებშია, ზოგჯერ ვლინდება მსუბუქი ასიმეტრია' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'high', desc: 'ზოგჯერ მომატებულია, რაც მიუთითებს ფრონტალურ ჰიპოაქტივაციაზე' }
    ],
    treatment: 'ნეიროფიდბექი — ADHD-ის მკურნალობის ერთ-ერთი ყველაზე კარგად შესწავლილი მეთოდი, 50-წლიანი კვლევითი ბაზით. TMS — ფრონტალური Beta-ტალღების გასაძლიერებლად, გონებრივი სიმკვეთრისა და მობილიზებისთვის. Theta/Beta ratio-ს ობიექტური გაზომვა QEEG-ით — ინდივიდუალური, მიზნობრივი თერაპიის გეგმა.'
  },
  depression: {
    title: 'დეპრესია',
    subtitle: 'კლინიკური დეპრესია და მედიკამენტ-რეზისტენტული ფორმები',
    icon: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 8c-6.6 0-12 5.4-12 12 0 3.5 1.5 6.6 3.8 8.8L10 32h8c.7.2 1.3.3 2 .3 6.6 0 12-5.4 12-12S26.6 8 20 8z" stroke="currentColor" stroke-width="1.5"/></svg>`,
    description: 'კლინიკური დეპრესია არ არის უბრალოდ „ცუდი განწყობა" — ეს არის თავის ტვინის ბიოქიმიური და ელექტრული აქტივობის კომპლექსური დარღვევა. ტრადიციული მიდგომა (ანტიდეპრესანტები) პაციენტების მხოლოდ დაახლოებით 50%-ს ეხმარება. მათთვის კი, ვისზეც მედიკამენტები არ მოქმედებს, აუცილებელია ტვინის ნეირონული ნიმუშების პირდაპირი, მიზნობრივი კორექცია.',
    symptoms: [
      'მუდმივი სევდა, სიცარიელის შეგრძნება და სასოწარკვეთა',
      'ინტერესის დაკარგვა იმ აქტივობების მიმართ, რაც ადრე სიამოვნებას განიჭებდათ',
      'ენერგიის მკვეთრი დაქვეითება და ქრონიკული დაღლილობა',
      'ძილის დარღვევები (ინსომნია ან პირიქით — ზედმეტი ძილიანობა)',
      'კონცენტრაციის სირთულე და გადაწყვეტილების მიღების გაძნელება',
      'სომატური ჩივილები (უხსნელი ტკივილები, სიმძიმე სხეულში)'
    ],
    qeeg: [
      { name: 'Alpha', hz: '8–12 Hz', status: 'high', desc: 'ასიმეტრია: მარჯვენა ფრონტალური აქტივობის სიჭარბე მარცხენასთან შედარებით — კლასიკური დეპრესიის ნიშანი' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'მატება ანტერიორულ (წინა) ზონაში — დაკავშირებულია რუმინაციასთან (ნეგატიური აზრების აკვიატებული ტრიალი)' },
      { name: 'Beta', hz: '13–30 Hz', status: 'low', desc: 'დაბალი აქტივობა, რაც განაპირობებს ენერგიისა და მოტივაციის დეფიციტს' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'normal', desc: 'ძირითადად ნორმაშია, თუ ადგილი არ აქვს ძილის მძიმე, ორგანულ დარღვევებს' }
    ],
    treatment: 'TMS — FDA-ს მიერ დეპრესიის სამკურნალოდ დაშვებული მეთოდი (2008), რომელიც ეფექტურად ებრძვის მედიკამენტ-რეზისტენტულ დეპრესიას. ვახდენთ მარცხენა DLPFC-ის (დორსოლატერალური პრეფრონტალური ქერქის) სტიმულაციას ალფა-ასიმეტრიის გამოსასწორებლად. QEEG-ზე მორგებული პროტოკოლი + ნეიროფიდბექი + მიზნობრივი ფსიქოთერაპია — სინერგია, რომელიც მოქმედებს იქ, სადაც სხვა მეთოდები უძლური აღმოჩნდა.'
  },
  anxiety: {
    title: 'შფოთვა',
    subtitle: 'გენერალიზებული შფოთვითი აშლილობა (GAD) და სოციალური შფოთვა',
    icon: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 6v4M32 20h-4M8 20H4M28.5 11.5l-2.8 2.8M14.3 25.7l-2.8 2.8M28.5 28.5l-2.8-2.8M14.3 14.3l-2.8-2.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="20" cy="20" r="7" stroke="currentColor" stroke-width="1.5"/></svg>`,
    description: 'შფოთვითი აშლილობა არის ტვინის ჰიპერფხიზლური მდგომარეობა. ამიგდალა (ტვინის „შიშის ცენტრი") ქრონიკულად ზეაქტიურია, ხოლო სიმშვიდეზე პასუხისმგებელი ალფა-ტალღების ბარიერი — დასუსტებული. შედეგად, ადამიანი საფრთხეს ხედავს იქაც, სადაც ის რეალურად არ არსებობს, რაც იწვევს მუდმივ შინაგან დაძაბულობას.',
    symptoms: [
      'მუდმივი, უკონტროლო ღელვა და მოუსვენრობა',
      'ქრონიკული კუნთოვანი დაძაბულობა (განსაკუთრებით მხრებისა და კისრის არეში)',
      'ჩაძინების სირთულე ან წყვეტილი ძილი',
      'ფიზიკური გამოვლინებები: გულისცემის აჩქარება, ოფლიანობა, კანკალი',
      'ფოკუსირების სირთულე და „გონების გათიშვის" შეგრძნება'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Hz', status: 'high', desc: 'მატება ფრონტალურ და ცენტრალურ ზონებში — მიუთითებს მუდმივ ჰიპერფხიზლობაზე' },
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'ჭარბი აქტივობა, რაც იწვევს შფოთვით ბლოკირებას და გონების დაბინდვას' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'სიმშვიდის დეფიციტი; ალფა-ბარიერი სუსტია და ტვინი ვეღარ ახერხებს რელაქსაციას' },
      { name: 'Theta', hz: '4–8 Hz', status: 'normal', desc: 'როგორც წესი, ნორმის ფარგლებშია, თუ შფოთვას სხვა აშლილობა არ ახლავს' }
    ],
    treatment: 'ნეიროფიდბექი (ალფა-პროტოკოლი) — ტვინს ვასწავლით ალფა-ტალღების გენერირებას, ვზრდით სტრესის მიმართ მდგრადობას. TMS — ფრონტალურ ზონებში ჭარბი ბეტა-აქტივობის დასაშოშმინებლად. QEEG კონტროლით ალფა/ბეტა თანაფარდობის ნორმალიზება — ნევროლოგიურ დონეზე ქრონიკული შფოთვის დასრულება.'
  },
  panic: {
    title: 'პანიკური შეტევები',
    subtitle: 'მწვავე პანიკური ეპიზოდები და ავტონომიური ნერვული სისტემის დისრეგულაცია',
    icon: `<svg viewBox="0 0 40 40" fill="none"><path d="M8 20h6l3-6 5 12 3-8 3 6h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    description: 'პანიკური შეტევა არის ტვინის ემოციური სისტემის მოულოდნელი „გადატვირთვა". ამდროს ამიგდალა (ტვინის განგაშის ცენტრი) აგზავნის მცდარ სიგნალს საფრთხის შესახებ, ხოლო ფრონტალური კორტექსი (ტვინის რაციონალური ნაწილი) ვერ ახერხებს მის დროულ „ჩაქრობას". ადამიანი გრძნობს ფიზიკურ სიკვდილს — ეს არ არის წარმოსახვა, ეს არის რეალური ბიოქიმიური პროცესი.',
    symptoms: [
      'გულისცემის მოულოდნელი და მკვეთრი აჩქარება',
      'სუნთქვის გაძნელება, ჰაერის უკმარისობის შეგრძნება',
      'სიმძიმე ან ტკივილი გულმკერდის არეში',
      'თავბრუსხვევა, არარეალობის შეგრძნება (დერეალიზაცია)',
      'სიკვდილის ან „ჭკუიდან შეშლის" გაძლიერებული შიში'
    ],
    qeeg: [
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'ამიგდალა ჰიპერაქტიურ მდგომარეობაშია და მუდმივ „განგაშს" გამოსცემს' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'სიმშვიდის რესურსი ბლოკირებულია; ფრონტალური კონტროლი სუსტია' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'ზოგჯერ მომატებულია ამიგდალის პროექციის ზონებში — ემოციური არასტაბილურობა' },
      { name: 'Beta', hz: '13–20 Hz', status: 'high', desc: 'ჭარბი აქტივობა, რომელიც განაპირობებს მუდმივ ჰიპერფხიზლობას' }
    ],
    treatment: 'TMS — ალფა-ტალღების გაძლიერება და „მაღალი ბეტა" (განგაშის) შემცირება; ეხმარება ტვინს კონტროლის დაბრუნებაში. ნეიროფიდბექი (Alpha-Theta პროტოკოლი) — ტვინის ნეირონული წვრთნა ღრმა რელაქსაციისთვის; პაციენტი სწავლობს შფოთვის რეჟიმიდან სიმშვიდის რეჟიმში გადასვლას. QEEG — მდგომარეობის დინამიკის ობიექტური ზომვა ყოველ სესიაში.'
  },
  ocd: {
    title: 'OCD',
    subtitle: 'ობსესიურ-კომპულსიური აშლილობა',
    icon: `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="14" stroke="currentColor" stroke-width="1.5"/><path d="M14 20c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6z" stroke="currentColor" stroke-width="1.5"/></svg>`,
    description: 'OCD — ეს არის თავის ტვინის ფრონტო-სტრიატო-თალამური წრედის ზეაქტიურობა. აკვიატებული აზრები (ობსესიები) ტვინში ქმნის სპეციფიკურ „წრიულ" პატერნს, რომლის შეჩერებასაც პაციენტი საკუთარი ნებით ვერ ახერხებს. ტვინი თითქოს იჭედება ერთსა და იმავე ციკლში. TMS დღეისათვის OCD-ის მკურნალობის ერთ-ერთი ყველაზე კარგად შესწავლილი და FDA-ს მიერ OCD-ის სამკურნალოდ დაშვებული (2018) მეთოდია.',
    symptoms: [
      'განმეორებადი, უკონტროლო აკვიატებული აზრები (ობსესიები)',
      'იძულებითი ქმედებები ან რიტუალები (კომპულსიები)',
      'გადამეტებული სწრაფვა სიმეტრიის, სისუფთავისა და კონტროლისკენ',
      'ძლიერი შფოთვა, თუ რიტუალი რაიმე მიზეზით არ სრულდება',
      'ყოველდღიური ფუნქციონირებისა და ცხოვრების ხარისხის მნიშვნელოვანი გაუარესება'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Hz', status: 'high', desc: 'ჭარბი აქტივობა ფრონტო-ცენტრალურ ზონებში — ასახავს ობსესიურ ციკლს' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'მომატებული მაჩვენებელი მიუთითებს აკვიატებული ფიქრების „ჩაკეტვაზე"' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'სიმშვიდის დეფიციტი; პაციენტს უჭირს აზრების „გაშვება" და გადართვა' },
      { name: 'Gamma', hz: '30–100 Hz', status: 'high', desc: 'ჰიპერ-სინქრონია: ბაზალური განგლიებისა და ფრონტალური ქსელის ზედმეტი აქტივობა' }
    ],
    treatment: 'TMS (FDA-ს მიერ დაშვებულია OCD-ის სამკურნალოდ, 2018) — SMA (Supplementary Motor Area) ზონის სტიმულაციით ვამცირებთ კომპულსიურ ქცევებსა და რიტუალების შესრულების მოთხოვნილებას. ნეიროფიდბექი — ალფა-ტალღების გაძლიერება, ტვინს ვეხმარებით აკვიატებული აზრებისგან გათავისუფლებაში. QEEG კავშირის ანალიზი — ტვინის უბნებს შორის სინქრონიის ზუსტი შეფასება, სტიმულაციის წერტილები სანტიმეტრის სიზუსტით.'
  },
  sleep: {
    title: 'ძილის პრობლემები',
    subtitle: 'ინსომნია, ქრონიკული დაღლილობა და ძილის ხარისხის გაუარესება',
    icon: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 8c-1 4-4 6-6 10a10 10 0 1 0 12 0c-2-4-5-6-6-10z" stroke="currentColor" stroke-width="1.5"/></svg>`,
    description: 'ძილის პრობლემები ხშირად ტვინის ელექტრული ნიმუშების დისბალანსის შედეგია და არა მხოლოდ სტრესის ან მავნე ჩვევის. როდესაც ღრმა ძილის ფაზაში Delta ტალღების დეფიციტია, ხოლო ღამით Beta აქტივობა ჭარბობს, ტვინი ვერ ახერხებს „გამორთვას" და რეგენერაციას. ეს იწვევს მდგომარეობას, როდესაც ადამიანი ფიზიკურად წევს, მაგრამ მისი ტვინი აგრძელებს მუშაობას.',
    symptoms: [
      'დაძინების სირთულე და აზრების მოზღვავება ძილის წინ',
      'ღამის განმავლობაში ხშირი გამოღვიძება',
      'ზედაპირული ძილი და ნაადრევი გაღვიძება',
      'დილით დაღლილობისა და გამოუძინებლობის შეგრძნება',
      'ქრონიკული სისუსტე და „გონების დანისვლა" (Brain Fog) დღის განმავლობაში'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Hz', status: 'high', desc: 'ჭარბი აქტივობა ფრონტალურ ზონაში — „ზეაქტიური" ტვინი, რომელიც ვერ გადადის მოსვენების რეჟიმში' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'low', desc: 'დეფიციტი მიუთითებს იმაზე, რომ ღრმა ძილის ფაზა სუსტია და ორგანიზმი ვერ აღდგება' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'ალფა-დელტა ბარიერის სისუსტე ძილს ხდის ზედაპირულს და ადვილად დარღვევადს' },
      { name: 'Theta', hz: '4–8 Hz', status: 'normal', desc: 'ხშირად ნორმაშია, თუმცა მისი შემცირება აფერხებს ძილბურანის ფაზაში გადასვლას' }
    ],
    treatment: 'ნეიროფიდბექი (Delta/Theta პროტოკოლი) — ღრმა ძილზე პასუხისმგებელი ტალღების გაძლიერება. Alpha-Theta Training — სიღრმისეული რელაქსაციის ნეირონული სწავლება, მშვიდი ჩაძინებისთვის. TMS — ღამის ჭარბი ბეტა-აქტივობის შემცირება, ზედმეტი მენტალური ხმაურის „გამორთვა". PEMF თერაპია — პულსირებული ელექტრომაგნიტური ველი, უჯრედულ დონეზე ხელს უწყობს ორგანიზმის რელაქსაციას.'
  },
  ptsd: {
    title: 'PTSD და ტრავმა',
    subtitle: 'პოსტტრავმული სტრესული აშლილობა',
    icon: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 10l-8 14h16L20 10z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 18v4M20 25v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    description: 'PTSD — ეს არის მდგომარეობა, როდესაც მძიმე ტრავმული მოვლენის შემდეგ ტვინი „იჭედება" საფრთხის რეჟიმში. ამ დროს ამიგდალა (განგაშის ცენტრი) ზეაქტიურია, ხოლო ჰიპოკამპუსი (მეხსიერების ცენტრი) — დასუსტებული. შედეგად, ტრავმული მეხსიერების ჯეროვანი ინტეგრირება ვერ ხერხდება და ადამიანი მას მუდმივად ხელახლა განიცდის. ეს არის ბიოლოგიური პროცესი და ტვინის სტრუქტურული ცვლილება, რაც ნებისყოფის სიმტკიცესთან კავშირში არ არის.',
    symptoms: ['<strong>ინტრუზია:</strong> ფლეშბეკები (მოვლენის ხელახლა განცდა) და კოშმარული სიზმრები', '<strong>ჰიპერფხიზლობა:</strong> მუდმივი დაძაბულობა და მძაფრი რეაქცია მოულოდნელ გამღიზიანებლებზე', '<strong>ემოციური გაუცხოება:</strong> „გაყინვის" შეგრძნება და სოციალური იზოლაცია', '<strong>ანჰედონია:</strong> სიხარულისა და სიამოვნების განცდის უნარის დაკარგვა', '<strong>აცილება:</strong> იმ ადგილებისა თუ მოგონებების თავიდან არიდება, რომლებიც ტრავმას უკავშირდება'],
    qeeg: [
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'ასიმეტრია: მარჯვენა ჰიპოაქტივობა და მარცხენა ჰემისფეროს ჭარბი დატვირთვა — ტრავმის კლასიკური სურათი' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'ჭარბი აქტივობა, რაც განაპირობებს ტრავმული მოგონებების „ჩაკეტვასა" და მათ მუდმივ განმეორებას' },
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'ქრონიკული ჰიპერფხიზლობა — ტვინი მუდმივად ელოდება საფრთხეს' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'normal', desc: 'ძირითადად ნორმაშია, თუმცა შესაძლოა გამოვლინდეს დარღვევები ღრმა ძილის ფაზის დროს' }
    ],
    treatment: 'ნეიროფიდბექი (Alpha-Theta პროტოკოლი) — PTSD-ის მკურნალობის ერთ-ერთი ყველაზე აღიარებული მეთოდი; ეხმარება ტვინს ტრავმული მოგონებების უსაფრთხო გადამუშავებასა და ღრმა ნეიროლოგიური რელაქსაციის მიღწევაში. EMDR + QEEG-ზე მორგებული ფსიქოთერაპია — ტვინის რუკის მონაცემებთან ერთობლივად, თერაპია მიზნობრივი და ზუსტია. TMS — ალფა-ასიმეტრიის გამოსასწორებლად და ემოციური რეგულაციის აღსადგენად. კომპლექსური კურსი — ყველა სტრუქტურულ დარღვევაზე ერთდროულად, მდგრადი და გრძელვადიანი შედეგისთვის.'
  },
  phobia: {
    title: 'ფობიები',
    subtitle: 'სპეციფიკური და სოციალური ფობიები — შიშის სისტემის ნეირობიოლოგიური საფუძველი',
    icon: `<svg viewBox="0 0 40 40" fill="none"><rect x="10" y="8" width="20" height="24" rx="4" stroke="currentColor" stroke-width="1.5"/><path d="M15 16h10M15 21h10M15 26h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    description: 'ფობია არ არის უბრალოდ შიში — ეს არის ამიგდალის (ტვინის შიშის ცენტრის) ჰიპერრეაქტიულობა კონკრეტულ სტიმულზე. ეს „შეცდომითი დასწავლა" ნეირონულ დონეზეა ჩაწერილი, რის გამოც ფრონტალური კორტექსი (ტვინის რაციონალური ნაწილი) ვერ ახერხებს შიშის ლოგიკურ ჩახშობას. QEEG-კვლევა ზუსტად ასახავს, თუ სად ხდება ტვინში ეს გაუცნობიერებელი ჰიპერრეაქცია.',
    symptoms: ['ინტენსიური, უკონტროლო შიში კონკრეტული ობიექტის ან სიტუაციის მიმართ', 'გარიდების ქცევა — სტიმულთან კონტაქტის თავიდან არიდება ნებისმიერ ფასად', 'იმის გაცნობიერება, რომ შიში ირაციონალურია, თუმცა მისი დაძლევის უუნარობა', 'ფიზიკური პანიკის ნიშნები კონტაქტისას — ოფლიანობა, კანკალი, სუნთქვის გახშირება', 'ყოველდღიური ცხოვრებისა და სოციალური არეალის მნიშვნელოვანი შეზღუდვა'],
    qeeg: [
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'ჭარბი აქტივობა ფრონტო-ამიგდალურ ქსელში — სისტემური ჰიპერმგრძნობელობა' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'სიმშვიდის რესურსი ბლოკირებულია; ფრონტალური ინჰიბიტორული მექანიზმი სუსტია' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'ზოგჯერ მომატებულია — შიშის ემოციური მეხსიერების მყარი სტრუქტურა' },
      { name: 'Beta', hz: '13–20 Hz', status: 'high', desc: 'ჭარბი — კონდიცირებულ (დასწავლილ) შფოთვასთან დაკავშირებული ჰიპერაქტივობა' }
    ],
    treatment: 'ნეიროფიდბექი (Alpha-გაძლიერება) — ტვინის „ინჰიბიტორული" სისტემის წვრთნა; ტვინი სწავლობს სიმშვიდის შენარჩუნებას ადრე შიშის გამომწვევ სტიმულებთან. TMS — ამიგდალა-ფრონტალური კავშირების ნორმალიზება, ტვინის რაციონალური ნაწილის კონტროლის აღდგენა. QEEG-ზე მორგებული ექსპოზიციური თერაპია — პაციენტის ფიზიოლოგიური პასუხის ობიექტური კონტროლით, უსაფრთხო და ეფექტური პროცესით.'
  }
};

const conditionData_en = {
  adhd: {
    title: 'ADHD',
    subtitle: 'Attention Deficit Hyperactivity Disorder',
    icon: conditionData.adhd.icon,
    description: 'ADHD (Attention Deficit Hyperactivity Disorder) is a neurodevelopmental condition that affects concentration, impulse control, and physical activity levels. It occurs in both children and adults. In many cases, medication alone provides only partial relief — it masks symptoms but does not change the underlying neural activity patterns in the brain.',
    symptoms: [
      'Difficulty sustaining focus and persistent distractibility',
      'Impulsive decisions and behaviors',
      'Physical hyperactivity or an internal sense of restlessness',
      'Problems with time management and organization',
      'Forgetfulness and difficulty completing everyday tasks'
    ],
    qeeg: [
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'Excess activity in the frontal region — the classic ADHD signature pattern' },
      { name: 'Beta', hz: '13–30 Hz', status: 'low', desc: 'Deficiency in the frontal lobe, causing difficulty with sustained focus and concentration' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'normal', desc: 'Typically within normal range; mild asymmetry may occasionally be present' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'high', desc: 'Sometimes elevated, indicating frontal hypoactivation and reduced cortical arousal' }
    ],
    treatment: 'Neurofeedback — one of the most rigorously studied treatments for ADHD, with over 50 years of research. TMS — to strengthen frontal Beta-wave activity, enhancing mental clarity and cognitive engagement. Objective Theta/Beta ratio measurement via QEEG — enabling an individualized, targeted therapy plan.'
  },
  depression: {
    title: 'Depression',
    subtitle: 'Clinical Depression and Treatment-Resistant Forms',
    icon: conditionData.depression.icon,
    description: 'Clinical depression is not simply "a bad mood" — it is a complex disruption of the brain\'s biochemistry and electrical activity. Conventional treatment (antidepressants) helps only approximately 50% of patients. For those who do not respond to medication, direct, targeted correction of the brain\'s neural patterns becomes essential.',
    symptoms: [
      'Persistent sadness, emptiness, and a pervasive sense of hopelessness',
      'Loss of interest in activities that were once enjoyable',
      'Marked decrease in energy and chronic fatigue',
      'Sleep disturbances (insomnia or, conversely, excessive sleepiness)',
      'Difficulty concentrating and making decisions',
      'Somatic complaints (unexplained pain, heaviness throughout the body)'
    ],
    qeeg: [
      { name: 'Alpha', hz: '8–12 Hz', status: 'high', desc: 'Asymmetry: excess right frontal activity relative to the left — a classic neurological marker of depression' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'Elevated in anterior regions — associated with rumination (repetitive, intrusive negative thinking)' },
      { name: 'Beta', hz: '13–30 Hz', status: 'low', desc: 'Reduced activity, contributing to a deficit in energy and motivation' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'normal', desc: 'Generally within normal limits, unless severe organic sleep disturbances are present' }
    ],
    treatment: 'TMS — a method FDA-cleared for depression (2008) that effectively targets treatment-resistant depression. We stimulate the left DLPFC (dorsolateral prefrontal cortex) to correct alpha asymmetry. QEEG-guided protocol + Neurofeedback + targeted psychotherapy — a synergistic approach that works where other methods have failed.'
  },
  anxiety: {
    title: 'Anxiety',
    subtitle: 'Generalized Anxiety Disorder (GAD) and Social Anxiety',
    icon: conditionData.anxiety.icon,
    description: 'Anxiety disorders represent a state of chronic brain hyperarousal. The amygdala (the brain\'s "fear center") is chronically overactive, while the alpha-wave barrier responsible for calm is weakened. As a result, the individual perceives threat even where none exists, generating a constant state of internal tension.',
    symptoms: [
      'Persistent, uncontrollable worry and restlessness',
      'Chronic muscle tension (especially in the shoulders and neck)',
      'Difficulty falling asleep or disrupted, fragmented sleep',
      'Physical manifestations: racing heart, sweating, trembling',
      'Difficulty focusing and a feeling of mental "shutdown"'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Hz', status: 'high', desc: 'Elevated in frontal and central regions — indicative of persistent hyperarousal' },
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'Excess activity causing anxious mental blocking and cognitive fog' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'Deficit of calm; the alpha barrier is weak and the brain can no longer achieve relaxation' },
      { name: 'Theta', hz: '4–8 Hz', status: 'normal', desc: 'Generally within normal limits, unless anxiety co-occurs with another disorder' }
    ],
    treatment: 'Neurofeedback (Alpha protocol) — we train the brain to generate alpha waves, increasing resilience to stress. TMS — to dampen excess beta activity in frontal regions. QEEG-monitored normalization of the alpha/beta ratio — resolving chronic anxiety at the neurological level.'
  },
  panic: {
    title: 'Panic Attacks',
    subtitle: 'Acute Panic Episodes and Autonomic Nervous System Dysregulation',
    icon: conditionData.panic.icon,
    description: 'A panic attack is a sudden "overload" of the brain\'s emotional regulatory system. The amygdala (the brain\'s alarm center) sends a false threat signal, while the frontal cortex (the rational brain) fails to suppress it in time. The individual experiences a sense of imminent physical death — this is not imagination, it is a real biochemical process.',
    symptoms: [
      'Sudden, intense racing heartbeat (palpitations)',
      'Shortness of breath and a sensation of air hunger',
      'Pressure or pain in the chest area',
      'Dizziness and a feeling of unreality (derealization)',
      'Overwhelming fear of dying or "losing one\'s mind"'
    ],
    qeeg: [
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'The amygdala is in a state of hyperactivation, continuously generating "alarm" signals' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'Calm resources are blocked; frontal regulatory control is weakened' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'Sometimes elevated in amygdala projection zones — reflecting emotional instability' },
      { name: 'Beta', hz: '13–20 Hz', status: 'high', desc: 'Excess activity sustaining a state of persistent hyperarousal' }
    ],
    treatment: 'TMS — amplifies alpha waves and reduces high beta ("alarm") activity; helps the brain reclaim regulatory control. Neurofeedback (Alpha-Theta protocol) — neural training for deep relaxation; patients learn to transition from a state of anxiety to a state of calm. QEEG — objective measurement of progress at every session.'
  },
  ocd: {
    title: 'OCD',
    subtitle: 'Obsessive-Compulsive Disorder',
    icon: conditionData.ocd.icon,
    description: 'OCD is characterized by hyperactivity within the brain\'s fronto-striato-thalamic circuit. Obsessive thoughts create a specific "looping" pattern in the brain that the patient cannot interrupt by will alone — the brain becomes trapped in the same repeating cycle. TMS is currently one of the most well-studied treatment methods for OCD, FDA-cleared for OCD in 2018.',
    symptoms: [
      'Repetitive, uncontrollable intrusive thoughts (obsessions)',
      'Compulsive behaviors or rituals (compulsions)',
      'Excessive striving for symmetry, cleanliness, and control',
      'Intense anxiety when a ritual cannot be completed for any reason',
      'Significant deterioration of daily functioning and quality of life'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Hz', status: 'high', desc: 'Excess activity in fronto-central regions — reflecting the obsessive-compulsive cycle' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'Elevated readings indicate the "locking" of intrusive thoughts in a fixed loop' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'Deficit of calm; patients struggle to "release" thoughts and shift attention' },
      { name: 'Gamma', hz: '30–100 Hz', status: 'high', desc: 'Hypersynchrony: excess activity in basal ganglia and frontal networks' }
    ],
    treatment: 'TMS (FDA-cleared for OCD, 2018) — stimulation of the SMA (Supplementary Motor Area) reduces compulsive behaviors and the urge to perform rituals. Neurofeedback — alpha enhancement helps the brain gain freedom from intrusive thoughts. QEEG connectivity analysis — precise mapping of inter-regional synchrony, with stimulation targets determined to millimeter accuracy.'
  },
  sleep: {
    title: 'Sleep Problems',
    subtitle: 'Insomnia, Chronic Fatigue, and Sleep Quality Deterioration',
    icon: conditionData.sleep.icon,
    description: 'Sleep problems are often the result of an imbalance in the brain\'s electrical patterns — not simply stress or poor habits. When delta waves are deficient during deep sleep stages and beta activity is excessive at night, the brain cannot "switch off" and regenerate. This produces a state in which the body is physically at rest, but the brain continues to operate.',
    symptoms: [
      'Difficulty falling asleep and a flood of thoughts at bedtime',
      'Frequent awakenings throughout the night',
      'Shallow, unrestorative sleep and early morning waking',
      'Waking with a feeling of exhaustion and fatigue',
      'Chronic daytime weakness and persistent mental fog (Brain Fog)'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Hz', status: 'high', desc: 'Elevated frontal activity — an "active" brain that cannot transition into a resting state' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'low', desc: 'Deficiency indicates that deep sleep stages are inadequate and the body cannot fully recover' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'Weakness of the alpha-delta barrier makes sleep shallow and easily disrupted' },
      { name: 'Theta', hz: '4–8 Hz', status: 'normal', desc: 'Often within normal range, though its reduction can impair the transition into hypnagogic sleep' }
    ],
    treatment: 'Neurofeedback (Delta/Theta protocol) — strengthens the brainwave activity responsible for deep sleep. Alpha-Theta Training — neural learning for deep relaxation, supporting peaceful sleep onset. TMS — reduces excessive nighttime beta activity, "switching off" excess mental noise. PEMF Therapy — pulsed electromagnetic field therapy promotes cellular relaxation and recovery.'
  },
  ptsd: {
    title: 'PTSD & Trauma',
    subtitle: 'Post-Traumatic Stress Disorder',
    icon: conditionData.ptsd.icon,
    description: 'PTSD is a condition in which, following a traumatic event, the brain becomes "locked" in a threat-detection mode. The amygdala (the alarm center) is chronically hyperactive, while the hippocampus (the memory center) is weakened. As a result, the traumatic memory cannot be properly integrated, and the individual continues to re-experience it repeatedly. This is a biological process and a structural brain change — it has no connection to willpower or strength of character.',
    symptoms: [
      '<strong>Intrusion:</strong> Flashbacks (re-experiencing the event) and recurring nightmares',
      '<strong>Hyperarousal:</strong> Persistent tension and an exaggerated startle response to sudden stimuli',
      '<strong>Emotional numbing:</strong> A sense of "freezing" and social withdrawal',
      '<strong>Anhedonia:</strong> Loss of the capacity to experience joy and pleasure',
      '<strong>Avoidance:</strong> Deliberately avoiding places or memories associated with the trauma'
    ],
    qeeg: [
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'Asymmetry: right hypoactivity and overload of the left hemisphere — the classic neurological picture of trauma' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'Excess activity underlying the "locking in" of traumatic memories and their continuous replaying' },
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'Chronic hyperarousal — the brain is perpetually on alert, anticipating threat' },
      { name: 'Delta', hz: '0.5–4 Hz', status: 'normal', desc: 'Generally within normal limits, though disruptions during deep sleep stages may occur' }
    ],
    treatment: 'Neurofeedback (Alpha-Theta protocol) — one of the most recognized treatments for PTSD; helps the brain safely process traumatic memories and achieve deep neurological relaxation. EMDR + QEEG-guided psychotherapy — combined with brain mapping data, therapy becomes targeted and precise. TMS — corrects alpha asymmetry and restores emotional regulation. Comprehensive program — addressing all structural disruptions simultaneously for durable, long-term results.'
  },
  phobia: {
    title: 'Phobias',
    subtitle: 'Specific and Social Phobias — Neurobiological Basis of the Fear System',
    icon: conditionData.phobia.icon,
    description: 'A phobia is not simply fear — it is a hyperreactivity of the amygdala (the brain\'s fear center) to a specific stimulus. This "mistaken learning" is encoded at the neural level, which is why the frontal cortex (the rational brain) cannot logically suppress the fear response. QEEG mapping precisely reveals where in the brain this unconscious hyperreactivity is occurring.',
    symptoms: [
      'Intense, uncontrollable fear in response to a specific object or situation',
      'Avoidance behavior — evading contact with the triggering stimulus at any cost',
      'Awareness that the fear is irrational, yet an inability to overcome it',
      'Physical signs of panic upon exposure — sweating, trembling, rapid breathing',
      'Significant restriction of daily life and social engagement'
    ],
    qeeg: [
      { name: 'High Beta', hz: '20–30 Hz', status: 'high', desc: 'Excess activity in the fronto-amygdalar network — systemic hypersensitivity' },
      { name: 'Alpha', hz: '8–12 Hz', status: 'low', desc: 'Calm resources are blocked; the frontal inhibitory mechanism is weakened' },
      { name: 'Theta', hz: '4–8 Hz', status: 'high', desc: 'Sometimes elevated — reflecting a deeply encoded structure of fear-based emotional memory' },
      { name: 'Beta', hz: '13–20 Hz', status: 'high', desc: 'Elevated — hyperactivity associated with conditioned (learned) anxiety responses' }
    ],
    treatment: 'Neurofeedback (Alpha enhancement) — training the brain\'s inhibitory system; the brain learns to maintain calm in the presence of previously feared stimuli. TMS — normalizes amygdala-frontal connectivity, restoring rational brain control over fear responses. QEEG-guided exposure therapy — with objective monitoring of the patient\'s physiological response, for a safe and effective therapeutic process.'
  }
};

const conditionData_ru = {
  adhd: {
    title: 'СДВГ',
    subtitle: 'Синдром дефицита внимания и гиперактивности',
    icon: conditionData.adhd.icon,
    description: 'СДВГ (синдром дефицита внимания и гиперактивности) — это нейроонтогенетическое состояние, влияющее на концентрацию, контроль импульсов и уровень физической активности. Встречается как у детей, так и у взрослых. Во многих случаях только медикаментозное лечение даёт лишь частичное облегчение — оно маскирует симптомы, но не меняет базовые паттерны нейронной активности мозга.',
    symptoms: [
      'Трудность удержания фокуса и постоянная отвлекаемость',
      'Импульсивные решения и поступки',
      'Физическая гиперактивность или внутреннее ощущение беспокойства',
      'Проблемы с управлением временем и организацией',
      'Забывчивость и трудности с выполнением повседневных задач'
    ],
    qeeg: [
      { name: 'Theta', hz: '4–8 Гц', status: 'high', desc: 'Избыток активности во фронтальной зоне — классический паттерн СДВГ' },
      { name: 'Beta', hz: '13–30 Гц', status: 'low', desc: 'Дефицит в лобной доле, вызывающий трудности с устойчивым фокусом и концентрацией' },
      { name: 'Alpha', hz: '8–12 Гц', status: 'normal', desc: 'Обычно в пределах нормы; иногда возможна лёгкая асимметрия' },
      { name: 'Delta', hz: '0.5–4 Гц', status: 'high', desc: 'Иногда повышена, что указывает на фронтальную гипоактивацию и сниженную корковую активацию' }
    ],
    treatment: 'Нейробиоуправление — один из наиболее тщательно изученных методов лечения СДВГ, с более чем 50-летней исследовательской базой. ТМС — для усиления фронтальной Beta-активности, повышения ясности ума и когнитивной вовлечённости. Объективное измерение соотношения Theta/Beta через QEEG — для индивидуального, целенаправленного плана терапии.'
  },
  depression: {
    title: 'Депрессия',
    subtitle: 'Клиническая депрессия и резистентные к лечению формы',
    icon: conditionData.depression.icon,
    description: 'Клиническая депрессия — это не просто «плохое настроение», а сложное нарушение биохимии и электрической активности мозга. Традиционный подход (антидепрессанты) помогает лишь примерно 50% пациентов. Для тех, на кого медикаменты не действуют, необходима прямая, целенаправленная коррекция нейронных паттернов мозга.',
    symptoms: [
      'Постоянная грусть, ощущение пустоты и всепроникающее чувство безнадёжности',
      'Потеря интереса к занятиям, которые раньше приносили удовольствие',
      'Заметное снижение энергии и хроническая усталость',
      'Нарушения сна (бессонница или, наоборот, чрезмерная сонливость)',
      'Трудности с концентрацией и принятием решений',
      'Соматические жалобы (необъяснимые боли, тяжесть во всём теле)'
    ],
    qeeg: [
      { name: 'Alpha', hz: '8–12 Гц', status: 'high', desc: 'Асимметрия: избыток активности в правой лобной доле относительно левой — классический неврологический маркер депрессии' },
      { name: 'Theta', hz: '4–8 Гц', status: 'high', desc: 'Повышена в передних зонах — связана с руминацией (навязчивое прокручивание негативных мыслей)' },
      { name: 'Beta', hz: '13–30 Гц', status: 'low', desc: 'Сниженная активность, способствующая дефициту энергии и мотивации' },
      { name: 'Delta', hz: '0.5–4 Гц', status: 'normal', desc: 'Как правило, в пределах нормы, если нет тяжёлых органических нарушений сна' }
    ],
    treatment: 'ТМС — метод, разрешённый FDA для лечения депрессии (2008), эффективно воздействующий на резистентную к лечению депрессию. Мы стимулируем левый DLPFC (дорсолатеральная префронтальная кора), чтобы скорректировать альфа-асимметрию. Протокол под контролем QEEG + нейробиоуправление + целенаправленная психотерапия — синергетический подход, который работает там, где другие методы не справились.'
  },
  anxiety: {
    title: 'Тревога',
    subtitle: 'Генерализованное тревожное расстройство (ГТР) и социальная тревога',
    icon: conditionData.anxiety.icon,
    description: 'Тревожные расстройства представляют собой состояние хронической гипервозбудимости мозга. Миндалина («центр страха» мозга) хронически перевозбуждена, а альфа-волновой барьер, отвечающий за спокойствие, ослаблен. В результате человек воспринимает угрозу даже там, где её нет, создавая постоянное внутреннее напряжение.',
    symptoms: [
      'Постоянное, неконтролируемое беспокойство и тревожность',
      'Хроническое мышечное напряжение (особенно в плечах и шее)',
      'Трудности с засыпанием или прерывистый, фрагментарный сон',
      'Физические проявления: учащённое сердцебиение, потливость, дрожь',
      'Трудности с концентрацией и ощущение мысленного «отключения»'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Гц', status: 'high', desc: 'Повышена в лобных и центральных зонах — признак стойкой гипервозбудимости' },
      { name: 'High Beta', hz: '20–30 Гц', status: 'high', desc: 'Избыток активности, вызывающий тревожную мысленную блокировку и когнитивный туман' },
      { name: 'Alpha', hz: '8–12 Гц', status: 'low', desc: 'Дефицит спокойствия; альфа-барьер слаб, и мозг больше не может достичь расслабления' },
      { name: 'Theta', hz: '4–8 Гц', status: 'normal', desc: 'Как правило, в пределах нормы, если тревога не сочетается с другим расстройством' }
    ],
    treatment: 'Нейробиоуправление (Alpha-протокол) — мы тренируем мозг генерировать альфа-волны, повышая устойчивость к стрессу. ТМС — для подавления избыточной бета-активности в лобных зонах. Нормализация соотношения альфа/бета под контролем QEEG — устранение хронической тревоги на неврологическом уровне.'
  },
  panic: {
    title: 'Панические атаки',
    subtitle: 'Острые панические эпизоды и дисрегуляция вегетативной нервной системы',
    icon: conditionData.panic.icon,
    description: 'Паническая атака — это внезапная «перегрузка» системы эмоциональной регуляции мозга. Миндалина (центр тревоги мозга) посылает ложный сигнал угрозы, а лобная кора (рациональный мозг) не успевает его подавить. Человек испытывает ощущение неминуемой физической смерти — это не воображение, а реальный биохимический процесс.',
    symptoms: [
      'Внезапное, интенсивное учащённое сердцебиение',
      'Одышка и ощущение нехватки воздуха',
      'Давление или боль в области груди',
      'Головокружение и чувство нереальности (дереализация)',
      'Всепоглощающий страх смерти или «потери рассудка»'
    ],
    qeeg: [
      { name: 'High Beta', hz: '20–30 Гц', status: 'high', desc: 'Миндалина в состоянии гиперактивации, непрерывно генерирует сигналы «тревоги»' },
      { name: 'Alpha', hz: '8–12 Гц', status: 'low', desc: 'Ресурсы спокойствия заблокированы; фронтальный регуляторный контроль ослаблен' },
      { name: 'Theta', hz: '4–8 Гц', status: 'high', desc: 'Иногда повышена в зонах проекции миндалины — отражает эмоциональную нестабильность' },
      { name: 'Beta', hz: '13–20 Гц', status: 'high', desc: 'Избыток активности, поддерживающий состояние стойкой гипервозбудимости' }
    ],
    treatment: 'ТМС — усиливает альфа-волны и снижает активность High Beta («тревога»); помогает мозгу восстановить регуляторный контроль. Нейробиоуправление (Alpha-Theta протокол) — нейронная тренировка глубокого расслабления; пациенты учатся переходить из состояния тревоги в состояние спокойствия. QEEG — объективное измерение прогресса на каждом сеансе.'
  },
  ocd: {
    title: 'ОКР',
    subtitle: 'Обсессивно-компульсивное расстройство',
    icon: conditionData.ocd.icon,
    description: 'ОКР характеризуется гиперактивностью фронто-стриато-таламического контура мозга. Навязчивые мысли создают специфический паттерн «зацикливания» в мозге, который пациент не может прервать одной лишь волей — мозг оказывается в ловушке одного и того же повторяющегося цикла. ТМС сегодня — один из наиболее изученных методов лечения ОКР; разрешён FDA для лечения ОКР в 2018 году.',
    symptoms: [
      'Повторяющиеся, неконтролируемые навязчивые мысли (обсессии)',
      'Компульсивное поведение или ритуалы (компульсии)',
      'Чрезмерное стремление к симметрии, чистоте и контролю',
      'Сильная тревога, когда ритуал по какой-либо причине невозможно завершить',
      'Значительное ухудшение повседневного функционирования и качества жизни'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Гц', status: 'high', desc: 'Избыток активности во фронто-центральных зонах — отражает обсессивно-компульсивный цикл' },
      { name: 'Theta', hz: '4–8 Гц', status: 'high', desc: 'Повышенные показатели указывают на «застревание» навязчивых мыслей в фиксированной петле' },
      { name: 'Alpha', hz: '8–12 Гц', status: 'low', desc: 'Дефицит спокойствия; пациентам трудно «отпускать» мысли и переключать внимание' },
      { name: 'Gamma', hz: '30–100 Гц', status: 'high', desc: 'Гиперсинхрония: избыток активности в базальных ганглиях и лобных сетях' }
    ],
    treatment: 'ТМС (разрешено FDA для лечения ОКР, 2018) — стимуляция SMA (дополнительная моторная область) снижает компульсивное поведение и стремление выполнять ритуалы. Нейробиоуправление — усиление альфа помогает мозгу обрести свободу от навязчивых мыслей. Анализ когерентности QEEG — точное картирование межрегиональной синхронности с определением мишеней стимуляции с миллиметровой точностью.'
  },
  sleep: {
    title: 'Проблемы со сном',
    subtitle: 'Бессонница, хроническая усталость и ухудшение качества сна',
    icon: conditionData.sleep.icon,
    description: 'Проблемы со сном часто являются результатом дисбаланса электрических паттернов мозга — а не просто стресса или плохих привычек. Когда дельта-волны в дефиците на стадиях глубокого сна, а бета-активность избыточна ночью, мозг не может «отключиться» и восстановиться. Возникает состояние, при котором тело физически отдыхает, но мозг продолжает работать.',
    symptoms: [
      'Трудности с засыпанием и наплыв мыслей перед сном',
      'Частые пробуждения в течение ночи',
      'Поверхностный, невосстанавливающий сон и раннее пробуждение',
      'Пробуждение с чувством истощения и усталости',
      'Хроническая дневная слабость и стойкий мысленный туман (Brain Fog)'
    ],
    qeeg: [
      { name: 'Beta', hz: '13–30 Гц', status: 'high', desc: 'Повышенная фронтальная активность — «активный» мозг, не способный перейти в состояние покоя' },
      { name: 'Delta', hz: '0.5–4 Гц', status: 'low', desc: 'Дефицит указывает на недостаточность стадий глубокого сна и невозможность полного восстановления' },
      { name: 'Alpha', hz: '8–12 Гц', status: 'low', desc: 'Слабость альфа-дельта-барьера делает сон поверхностным и легко прерываемым' },
      { name: 'Theta', hz: '4–8 Гц', status: 'normal', desc: 'Часто в пределах нормы, хотя её снижение может ухудшать переход в гипнагогический сон' }
    ],
    treatment: 'Нейробиоуправление (Delta/Theta протокол) — укрепляет волновую активность, отвечающую за глубокий сон. Alpha-Theta тренинг — нейронное обучение глубокому расслаблению, способствующее спокойному засыпанию. ТМС — снижает избыточную ночную бета-активность, «отключая» лишний мысленный шум. PEMF-терапия — импульсное электромагнитное поле способствует клеточному расслаблению и восстановлению.'
  },
  ptsd: {
    title: 'ПТСР и травма',
    subtitle: 'Посттравматическое стрессовое расстройство',
    icon: conditionData.ptsd.icon,
    description: 'ПТСР — это состояние, при котором после травмирующего события мозг «застревает» в режиме обнаружения угрозы. Миндалина (центр тревоги) хронически гиперактивна, а гиппокамп (центр памяти) ослаблен. В результате травматическое воспоминание не может быть правильно интегрировано, и человек продолжает переживать его снова и снова. Это биологический процесс и структурное изменение мозга — оно не связано с силой воли или характером.',
    symptoms: [
      '<strong>Вторжение:</strong> флешбэки (повторное переживание события) и повторяющиеся кошмары',
      '<strong>Гипервозбудимость:</strong> постоянное напряжение и преувеличенная реакция вздрагивания на внезапные стимулы',
      '<strong>Эмоциональное оцепенение:</strong> ощущение «застывания» и социальная отстранённость',
      '<strong>Ангедония:</strong> утрата способности испытывать радость и удовольствие',
      '<strong>Избегание:</strong> намеренное избегание мест или воспоминаний, связанных с травмой'
    ],
    qeeg: [
      { name: 'Alpha', hz: '8–12 Гц', status: 'low', desc: 'Асимметрия: правая гипоактивность и перегрузка левого полушария — классическая неврологическая картина травмы' },
      { name: 'Theta', hz: '4–8 Гц', status: 'high', desc: 'Избыток активности, лежащий в основе «застревания» травматических воспоминаний и их постоянного переигрывания' },
      { name: 'High Beta', hz: '20–30 Гц', status: 'high', desc: 'Хроническая гипервозбудимость — мозг постоянно настороже, ожидая угрозы' },
      { name: 'Delta', hz: '0.5–4 Гц', status: 'normal', desc: 'Как правило, в пределах нормы, хотя возможны нарушения на стадиях глубокого сна' }
    ],
    treatment: 'Нейробиоуправление (Alpha-Theta протокол) — один из наиболее признанных методов лечения ПТСР; помогает мозгу безопасно переработать травматические воспоминания и достичь глубокого неврологического расслабления. EMDR + психотерапия под контролем QEEG — в сочетании с данными карты мозга терапия становится целенаправленной и точной. ТМС — корректирует альфа-асимметрию и восстанавливает эмоциональную регуляцию. Комплексная программа — устранение всех структурных нарушений одновременно для устойчивого, долгосрочного результата.'
  },
  phobia: {
    title: 'Фобии',
    subtitle: 'Специфические и социальные фобии — нейробиологическая основа системы страха',
    icon: conditionData.phobia.icon,
    description: 'Фобия — это не просто страх, а гиперреактивность миндалины (центра страха мозга) на определённый стимул. Это «ошибочное научение» закодировано на нейронном уровне, поэтому лобная кора (рациональный мозг) не может логически подавить реакцию страха. Картирование QEEG точно выявляет, где именно в мозге происходит эта бессознательная гиперреактивность.',
    symptoms: [
      'Интенсивный, неконтролируемый страх в ответ на определённый объект или ситуацию',
      'Избегающее поведение — уклонение от контакта с провоцирующим стимулом любой ценой',
      'Осознание того, что страх иррационален, но неспособность его преодолеть',
      'Физические признаки паники при столкновении — потливость, дрожь, учащённое дыхание',
      'Значительное ограничение повседневной жизни и социальной активности'
    ],
    qeeg: [
      { name: 'High Beta', hz: '20–30 Гц', status: 'high', desc: 'Избыток активности во фронто-амигдалярной сети — системная гиперчувствительность' },
      { name: 'Alpha', hz: '8–12 Гц', status: 'low', desc: 'Ресурсы спокойствия заблокированы; фронтальный тормозной механизм ослаблен' },
      { name: 'Theta', hz: '4–8 Гц', status: 'high', desc: 'Иногда повышена — отражает глубоко закодированную структуру эмоциональной памяти страха' },
      { name: 'Beta', hz: '13–20 Гц', status: 'high', desc: 'Повышена — гиперактивность, связанная с условными (выученными) реакциями тревоги' }
    ],
    treatment: 'Нейробиоуправление (усиление Alpha) — тренировка тормозной системы мозга; мозг учится сохранять спокойствие в присутствии ранее пугающих стимулов. ТМС — нормализует связность миндалины и лобной коры, восстанавливая рациональный контроль мозга над реакциями страха. Экспозиционная терапия под контролем QEEG — с объективным мониторингом физиологической реакции пациента, для безопасного и эффективного терапевтического процесса.'
  }
};

function openConditionModal(key) {
  const lang = document.documentElement.lang;
  const d = (lang === 'ru' && conditionData_ru[key]) ? conditionData_ru[key]
          : (lang === 'en' && conditionData_en[key]) ? conditionData_en[key]
          : conditionData[key];
  if (!d) return;

  const isEn = lang === 'en';
  const LBL = {
    ka: { high: '↑ მომატებული', low: '↓ შემცირებული', normal: '✓ ნორმა', whatIs: 'რა არის?', symptoms: 'ძირითადი სიმპტომები', qeeg: 'QEEG სურათი — ტვინში რას ვხედავთ', treatment: 'მკურნალობა NPMC-ში', book: 'დაჯავშნე კონსულტაცია', pricing: 'ნახე ფასები' },
    en: { high: '↑ Elevated', low: '↓ Reduced', normal: '✓ Normal', whatIs: 'What is it?', symptoms: 'Key Symptoms', qeeg: 'QEEG Profile — What We See in the Brain', treatment: 'Treatment at NPMC', book: 'Book a Consultation', pricing: 'View Pricing' },
    ru: { high: '↑ Повышено', low: '↓ Понижено', normal: '✓ Норма', whatIs: 'Что это?', symptoms: 'Основные симптомы', qeeg: 'Профиль QEEG — что мы видим в мозге', treatment: 'Лечение в NPMC', book: 'Записаться на консультацию', pricing: 'Посмотреть цены' },
  };
  const lbl = LBL[lang] || LBL.ka;

  const wavesHTML = d.qeeg.map(w => `
    <div class="modal-wave-row">
      <span class="modal-wave-name">${w.name}</span>
      <span class="modal-wave-hz">${w.hz}</span>
      <span class="modal-wave-status modal-wave-status--${w.status}">${w.status === 'high' ? lbl.high : w.status === 'low' ? lbl.low : lbl.normal}</span>
      <span class="modal-wave-desc">${w.desc}</span>
    </div>
  `).join('');

  const symptomsHTML = d.symptoms.map(s => `<li>${s}</li>`).join('');

  const BRAIN_MAP_CONFIG_EN = {
    adhd:       { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff8800)', label: 'Theta ↑ Frontal' },
      { grad: 'linear-gradient(90deg,#ffdd00,#00ee88)', label: 'Normal' },
      { grad: 'linear-gradient(90deg,#0088ff,#0044cc)', label: 'Beta ↓ Parietal/Occipital' },
    ]},
    depression: { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff8800)', label: 'Alpha ↑ Right Frontal (asymmetry)' },
      { grad: 'linear-gradient(90deg,#ffdd00,#44cc88)', label: 'Left Frontal / Central' },
      { grad: 'linear-gradient(90deg,#0088ff,#0044cc)', label: 'Beta ↓ Parietal/Occipital' },
    ]},
    anxiety:    { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'Beta/High Beta ↑ Frontal/Central' },
      { grad: 'linear-gradient(90deg,#ffcc00,#ffee44)', label: 'Temporal/Parietal — Elevated' },
      { grad: 'linear-gradient(90deg,#0066ff,#0044cc)', label: 'Alpha ↓ — Calm Deficit' },
    ]},
    panic:      { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff0000,#ff4400)', label: 'High Beta ↑ Frontal + Temporal (amygdala)' },
      { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Beta ↑ Central/Parietal' },
      { grad: 'linear-gradient(90deg,#0055ff,#0033cc)', label: 'Alpha ↓ Blocked' },
    ]},
    ocd:        { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'Beta+Theta ↑ Med. Frontal/SMA (loop)' },
      { grad: 'linear-gradient(90deg,#ff9900,#ffcc00)', label: 'Lat. Frontal/Central — Elevated' },
      { grad: 'linear-gradient(90deg,#0066ff,#0044cc)', label: 'Alpha ↓ — Difficulty Releasing Thoughts' },
    ]},
    sleep:      { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff3300,#ff7700)', label: 'Beta ↑ Frontal — "Active" Brain' },
      { grad: 'linear-gradient(90deg,#ffaa00,#ffdd44)', label: 'Central/Temporal — Moderate' },
      { grad: 'linear-gradient(90deg,#0044ff,#002299)', label: 'Delta+Alpha ↓ Parietal/Occipital' },
    ]},
    ptsd:       { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'High Beta ↑ Bilat. Frontal — Hyperarousal' },
      { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Theta ↑ Temporal/Central — Trauma Loop' },
      { grad: 'linear-gradient(90deg,#0055ff,#0033bb)', label: 'Alpha ↓ Right Parietal/Occipital — Asymmetry' },
    ]},
    phobia:     { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff0000,#ff5500)', label: 'High Beta ↑ Temporal (amygdala) + Frontal' },
      { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Beta ↑ Central — Conditioned Anxiety' },
      { grad: 'linear-gradient(90deg,#0066ff,#0033cc)', label: 'Alpha ↓ — Inhibitory Mechanism Blocked' },
    ]},
  };

  const BRAIN_MAP_CONFIG_RU = {
    adhd:       { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff8800)', label: 'Theta ↑ Фронтальный' },
      { grad: 'linear-gradient(90deg,#ffdd00,#00ee88)', label: 'Норма' },
      { grad: 'linear-gradient(90deg,#0088ff,#0044cc)', label: 'Beta ↓ Париет./Окципит.' },
    ]},
    depression: { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff8800)', label: 'Alpha ↑ Правый фронт. (асимметрия)' },
      { grad: 'linear-gradient(90deg,#ffdd00,#44cc88)', label: 'Левый фронт. / Центр.' },
      { grad: 'linear-gradient(90deg,#0088ff,#0044cc)', label: 'Beta ↓ Париет./Окципит.' },
    ]},
    anxiety:    { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'Beta/High Beta ↑ Фронт./Центр.' },
      { grad: 'linear-gradient(90deg,#ffcc00,#ffee44)', label: 'Темпор./Париет. — повышено' },
      { grad: 'linear-gradient(90deg,#0066ff,#0044cc)', label: 'Alpha ↓ — дефицит спокойствия' },
    ]},
    panic:      { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff0000,#ff4400)', label: 'High Beta ↑ Фронт. + Темпор. (амигд.)' },
      { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Beta ↑ Центр./Париет.' },
      { grad: 'linear-gradient(90deg,#0055ff,#0033cc)', label: 'Alpha ↓ заблокирован' },
    ]},
    ocd:        { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'Beta+Theta ↑ Мед. фронт./SMA (цикл)' },
      { grad: 'linear-gradient(90deg,#ff9900,#ffcc00)', label: 'Лат. фронт./центр. — повышено' },
      { grad: 'linear-gradient(90deg,#0066ff,#0044cc)', label: 'Alpha ↓ — трудность «отпускания»' },
    ]},
    sleep:      { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff3300,#ff7700)', label: 'Beta ↑ Фронт. — «активный» мозг' },
      { grad: 'linear-gradient(90deg,#ffaa00,#ffdd44)', label: 'Центр./Темпор. — умеренно' },
      { grad: 'linear-gradient(90deg,#0044ff,#002299)', label: 'Delta+Alpha ↓ Париет./Окципит.' },
    ]},
    ptsd:       { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'High Beta ↑ Билат. фронт. — гипервозбудимость' },
      { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Theta ↑ Темпор./Центр. — травматический цикл' },
      { grad: 'linear-gradient(90deg,#0055ff,#0033bb)', label: 'Alpha ↓ Правый париет./окципит. — асимметрия' },
    ]},
    phobia:     { canvasId: 'conditionBrainMap', legend: [
      { grad: 'linear-gradient(90deg,#ff0000,#ff5500)', label: 'High Beta ↑ Темпор. (амигд.) + Фронт.' },
      { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Beta ↑ Центр. — условная тревога' },
      { grad: 'linear-gradient(90deg,#0066ff,#0033cc)', label: 'Alpha ↓ — тормозной механизм заблокирован' },
    ]},
  };

  const BRAIN_MAP_CONFIG = {
    adhd: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff2200,#ff8800)', label: 'Theta ↑ ფრონტალური' },
        { grad: 'linear-gradient(90deg,#ffdd00,#00ee88)', label: 'ნორმა' },
        { grad: 'linear-gradient(90deg,#0088ff,#0044cc)', label: 'Beta ↓ პარიეტ./ოქციპ.' },
      ],
    },
    depression: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff2200,#ff8800)', label: 'Alpha ↑ მარჯვ. ფრონტ. (ასიმეტრია)' },
        { grad: 'linear-gradient(90deg,#ffdd00,#44cc88)', label: 'მარცხ. ფრონტ. / ცენტრ.' },
        { grad: 'linear-gradient(90deg,#0088ff,#0044cc)', label: 'Beta ↓ პარიეტ./ოქციპ.' },
      ],
    },
    anxiety: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'Beta/High Beta ↑ ფრონტ./ცენტრ.' },
        { grad: 'linear-gradient(90deg,#ffcc00,#ffee44)', label: 'ტემპ./პარიეტ. — ამაღლებული' },
        { grad: 'linear-gradient(90deg,#0066ff,#0044cc)', label: 'Alpha ↓ — სიმშვიდის დეფიციტი' },
      ],
    },
    panic: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff0000,#ff4400)', label: 'High Beta ↑ ფრონტ. + ტემპ. (ამიგდ.)' },
        { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Beta ↑ ცენტრ./პარიეტ.' },
        { grad: 'linear-gradient(90deg,#0055ff,#0033cc)', label: 'Alpha ↓ ბლოკირებული' },
      ],
    },
    ocd: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'Beta+Theta ↑ მედ. ფრონტ./SMA (ციკლი)' },
        { grad: 'linear-gradient(90deg,#ff9900,#ffcc00)', label: 'ლატ. ფრონტ./ცენტრ. — ამაღლებული' },
        { grad: 'linear-gradient(90deg,#0066ff,#0044cc)', label: 'Alpha ↓ — „გაუშვების" სიძნელე' },
      ],
    },
    sleep: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff3300,#ff7700)', label: 'Beta ↑ ფრონტ. — „ჩართული" ტვინი' },
        { grad: 'linear-gradient(90deg,#ffaa00,#ffdd44)', label: 'ცენტრ./ტემპ. — ზომიერი' },
        { grad: 'linear-gradient(90deg,#0044ff,#002299)', label: 'Delta+Alpha ↓ პარიეტ./ოქციპ.' },
      ],
    },
    ptsd: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff2200,#ff6600)', label: 'High Beta ↑ ბილატ. ფრონტ. — ჰიპერფხიზლობა' },
        { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Theta ↑ ტემპ./ცენტრ. — ტრავმის „ჩარჩება"' },
        { grad: 'linear-gradient(90deg,#0055ff,#0033bb)', label: 'Alpha ↓ მარჯვ. პარიეტ./ოქციპ. — ასიმეტრია' },
      ],
    },
    phobia: {
      canvasId: 'conditionBrainMap',
      legend: [
        { grad: 'linear-gradient(90deg,#ff0000,#ff5500)', label: 'High Beta ↑ ტემპ. (ამიგდ.) + ფრონტ.' },
        { grad: 'linear-gradient(90deg,#ff8800,#ffcc00)', label: 'Beta ↑ ცენტრ. — კონდიცირებული შფოთვა' },
        { grad: 'linear-gradient(90deg,#0066ff,#0033cc)', label: 'Alpha ↓ — ინჰიბიტ. მექანიზმი ბლოკირებული' },
      ],
    },
  };
  const bmCfgMap = lang === 'ru' ? BRAIN_MAP_CONFIG_RU : isEn ? BRAIN_MAP_CONFIG_EN : BRAIN_MAP_CONFIG;
  const bmCfg = bmCfgMap[key];
  const brainMapHTML = bmCfg ? `
    <div class="modal-brain-wrap">
      <div class="modal-brain-map-box">
        <canvas id="${bmCfg.canvasId}" width="420" height="420"></canvas>
        <div class="modal-brain-rec"><span class="modal-brain-dot"></span>LIVE EEG</div>
      </div>
      <div class="modal-brain-legend">
        ${bmCfg.legend.map(l => `<div class="modal-brain-legend-row"><span class="modal-brain-swatch" style="background:${l.grad}"></span>${l.label}</div>`).join('')}
      </div>
    </div>
  ` : '';

  openFs(`
    <div class="modal-header">
      <div class="modal-header__icon">${d.icon}</div>
      <div>
        <h2>${d.title}</h2>
        <p>${d.subtitle}</p>
      </div>
    </div>
    <div class="modal-section">
      <h4>${lbl.whatIs}</h4>
      <p>${d.description}</p>
    </div>
    <div class="modal-section">
      <h4>${lbl.symptoms}</h4>
      <ul>${symptomsHTML}</ul>
    </div>
    <div class="modal-qeeg">
      <h4>${lbl.qeeg}</h4>
      ${brainMapHTML}
      ${wavesHTML}
    </div>
    <div class="modal-section">
      <h4>${lbl.treatment}</h4>
      <p>${d.treatment}</p>
    </div>
    <div class="modal-cta">
      <a href="#contact" class="btn btn--primary" data-close-fs>${lbl.book}</a>
    </div>
  `);

  if (bmCfg) startConditionBrainMap(bmCfg.canvasId, key);
}

function closeConditionModal() { closeFs(); }

document.querySelectorAll('.condition-card--clickable').forEach(card => {
  card.addEventListener('click', () => openConditionModal(card.dataset.condition));
});

// ---- CONTACT FORM → WHATSAPP ----
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = document.getElementById('name').value.trim();
    const phone   = document.getElementById('phone').value.trim();
    const service = document.getElementById('service').value.trim();
    const message = document.getElementById('message').value.trim();

    let text = `🏥 *NPMC — ახალი მომართვა*\n\n`;
    text += `👤 სახელი: ${name}\n`;
    text += `📞 ტელეფონი: ${phone}\n`;
    if (service) text += `🔬 სერვისი: ${service}\n`;
    if (message) text += `💬 შეტყობინება: ${message}\n`;

    const url = `https://wa.me/995511440099?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');

    form.style.display = 'none';
    formSuccess.classList.add('visible');
  });
}

// ---- SMOOTH ACTIVE NAV LINK ----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { rootMargin: '-50% 0px -50% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// ---- COUNTER ANIMATION ----
function animateCounter(el, target, suffix = '') {
  const duration = 1600;
  const start = performance.now();
  const isDecimal = target.toString().includes(',');

  function update(time) {
    const elapsed = time - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(ease * parseFloat(target.toString().replace(',', '.')));
    el.textContent = isDecimal ? value.toLocaleString() + suffix : value + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const nums = entry.target.querySelectorAll('.stats__number');
      nums.forEach(num => {
        const text = num.textContent;
        if (text.includes('+')) {
          animateCounter(num, text.replace('+', ''), '+');
        }
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.stats');
if (statsSection) statsObserver.observe(statsSection);

// ---- EEG WAVE ANIMATIONS ----
(function () {
  const waves = [
    { id: 'wave-delta', color: '#7b6ff0', freq: 1.8,  amp: 16, speed: 0.4 },
    { id: 'wave-theta', color: '#4fa8e8', freq: 4.0,  amp: 13, speed: 0.9 },
    { id: 'wave-alpha', color: '#3fcca0', freq: 8.0,  amp: 11, speed: 1.6 },
    { id: 'wave-beta',  color: '#e8c94f', freq: 18.0, amp: 8,  speed: 3.2 },
    { id: 'wave-gamma', color: '#e85a5a', freq: 35.0, amp: 5,  speed: 6.0 },
  ];

  const offsets = {};
  let running = false;

  waves.forEach(w => { offsets[w.id] = 0; });

  function drawAll() {
    waves.forEach(w => {
      const canvas = document.getElementById(w.id);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      const cy = H / 2;

      ctx.clearRect(0, 0, W, H);

      // glow effect
      ctx.shadowColor = w.color;
      ctx.shadowBlur = 6;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      for (let x = 0; x <= W; x++) {
        const angle = ((x + offsets[w.id]) / W) * Math.PI * 2 * w.freq;
        const y = cy + Math.sin(angle) * w.amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      offsets[w.id] += w.speed;
    });

    requestAnimationFrame(drawAll);
  }

  // Start only when QEEG tab is visible
  const qeegPanel = document.getElementById('tab-qeeg');
  if (qeegPanel) {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !running) {
        running = true;
        drawAll();
      }
    }, { threshold: 0.1, rootMargin: '400px 0px' });
    observer.observe(qeegPanel);
  } else {
    drawAll();
  }
})();

/* ============================================================
   QEEG TWO-PANEL VISUAL
   Left:  EEG head recording animation
   Right: Topographic brain map (IDW colour interpolation)
   ============================================================ */
(function () {

  /* shared electrode layout */
  const ELEC_DEF = [
    {n:'Fp1',x:-.28,y:-.85,ph:0.00,fr:.72},
    {n:'Fp2',x: .28,y:-.85,ph:0.80,fr:.72},
    {n:'F7', x:-.72,y:-.52,ph:1.60,fr:.65},
    {n:'F3', x:-.38,y:-.46,ph:2.30,fr:.68},
    {n:'Fz', x: .00,y:-.50,ph:3.00,fr:.70},
    {n:'F4', x: .38,y:-.46,ph:3.70,fr:.68},
    {n:'F8', x: .72,y:-.52,ph:4.40,fr:.65},
    {n:'T3', x:-.96,y: .02,ph:1.20,fr:.60},
    {n:'C3', x:-.50,y: .00,ph:2.00,fr:.75},
    {n:'Cz', x: .00,y: .00,ph:2.70,fr:.80},
    {n:'C4', x: .50,y: .00,ph:3.40,fr:.75},
    {n:'T4', x: .96,y: .02,ph:0.50,fr:.60},
    {n:'T5', x:-.78,y: .55,ph:1.80,fr:.62},
    {n:'P3', x:-.38,y: .44,ph:4.20,fr:.78},
    {n:'Pz', x: .00,y: .44,ph:0.30,fr:.82},
    {n:'P4', x: .38,y: .44,ph:1.10,fr:.78},
    {n:'T6', x: .78,y: .55,ph:2.60,fr:.62},
    {n:'O1', x:-.24,y: .86,ph:3.30,fr:.90},
    {n:'O2', x: .24,y: .86,ph:4.00,fr:.90},
  ];

  /* ── LEFT: EEG head ── */
  const headCv = document.getElementById('qeegEegHead');
  if (headCv) {
    const hx   = headCv.getContext('2d');
    const HW   = 200, HH = 200;
    const hCX  = 100, hCY = 100, hRX = 82, hRY = 88;
    const elecs = ELEC_DEF.map(e => ({
      ...e,
      px: hCX + e.x * hRX * 0.93,
      py: hCY + e.y * hRY * 0.93,
    }));

    window._drawQeegHead = function(t) {
      hx.clearRect(0, 0, HW, HH);

      /* head fill */
      const bg = hx.createRadialGradient(hCX, hCY-10, 10, hCX, hCY, 96);
      bg.addColorStop(0, 'rgba(22,18,50,.95)');
      bg.addColorStop(1, 'rgba(8,8,20,.98)');
      hx.save();
      hx.beginPath(); hx.ellipse(hCX, hCY, hRX, hRY, 0, 0, Math.PI*2);
      hx.fillStyle = bg; hx.fill(); hx.restore();

      /* connection lines */
      const rows = [
        ['Fp1','F3','C3','P3','O1'],['Fp2','F4','C4','P4','O2'],
        ['F7','T3','T5'],['F8','T4','T6'],['Fz','Cz','Pz'],
      ];
      hx.save();
      hx.beginPath(); hx.ellipse(hCX, hCY, hRX, hRY, 0, 0, Math.PI*2); hx.clip();
      rows.forEach(r => {
        const pts = r.map(n => elecs.find(e => e.n===n)).filter(Boolean);
        if (pts.length < 2) return;
        hx.beginPath(); hx.moveTo(pts[0].px, pts[0].py);
        pts.slice(1).forEach(p => hx.lineTo(p.px, p.py));
        hx.strokeStyle = 'rgba(100,120,200,.10)';
        hx.lineWidth = 1; hx.stroke();
      });
      hx.restore();

      /* head outline */
      hx.beginPath(); hx.ellipse(hCX, hCY, hRX, hRY, 0, 0, Math.PI*2);
      hx.strokeStyle = 'rgba(201,169,110,.5)'; hx.lineWidth = 2; hx.stroke();

      /* nose */
      hx.beginPath();
      hx.moveTo(hCX-7, hCY-hRY+2);
      hx.quadraticCurveTo(hCX, hCY-hRY-14, hCX+7, hCY-hRY+2);
      hx.strokeStyle = 'rgba(201,169,110,.3)'; hx.lineWidth = 1.5; hx.stroke();

      /* ears */
      [-1,1].forEach(s => {
        hx.beginPath(); hx.ellipse(hCX+s*(hRX+5), hCY+4, 6, 11, 0, 0, Math.PI*2);
        const eg = hx.createRadialGradient(hCX+s*(hRX+5), hCY+4, 0, hCX+s*(hRX+5), hCY+4, 12);
        eg.addColorStop(0,'rgba(22,18,50,1)'); eg.addColorStop(1,'rgba(8,8,20,1)');
        hx.fillStyle = eg; hx.fill();
        hx.strokeStyle = 'rgba(201,169,110,.3)'; hx.lineWidth = 1.5; hx.stroke();
      });

      /* animated electrode dots */
      elecs.forEach((e, i) => {
        const act   = Math.sin(t * e.fr + e.ph) * .5 + .5;
        const pulse = Math.sin(t * 1.1 + i * 1.3);
        if (pulse > .6) {
          const rr = (pulse - .6) * 16;
          hx.beginPath(); hx.arc(e.px, e.py, 3 + rr, 0, Math.PI*2);
          hx.strokeStyle = `rgba(99,179,237,${(1-rr/16)*.28})`; hx.lineWidth=1; hx.stroke();
        }
        const col = `hsl(${200+act*70},85%,${40+act*30}%)`;
        hx.shadowColor = col; hx.shadowBlur = 8;
        hx.beginPath(); hx.arc(e.px, e.py, 3, 0, Math.PI*2);
        hx.fillStyle = col; hx.fill(); hx.shadowBlur = 0;
      });
    };
  }

  /* ── RIGHT: Topo map ── */
  const cv = document.getElementById('qeegTopoMap');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = 200, H = 200;
  const CX = 100, CY = 100, HR = 90;

  const ELEC = ELEC_DEF.map(e => ({
    ...e,
    px: CX + e.x * HR * 0.94,
    py: CY + e.y * HR * 0.94,
  }));

  function topoRGB(v) {
    v = Math.max(0, Math.min(1, v));
    if (v < .20) { const u=v/.20;        return [Math.round(u*10),   Math.round(u*90),   220]; }
    if (v < .40) { const u=(v-.20)/.20;  return [0, Math.round(90+u*165), Math.round(220*(1-u))]; }
    if (v < .60) { const u=(v-.40)/.20;  return [Math.round(u*255), 240, 0]; }
    if (v < .80) { const u=(v-.60)/.20;  return [255, Math.round(240-u*240), 0]; }
    return [255, 0, 0];
  }

  /* offscreen canvas for IDW render (half-res for speed) */
  const OS = 110;
  const oc = document.createElement('canvas');
  oc.width = oc.height = OS;
  const ox = oc.getContext('2d');
  const scale = (HR * 2 * 1.02) / OS;
  const ox0 = CX - HR * 1.02;
  const oy0 = CY - HR * 1.02;

  function renderMap(acts) {
    const imgd = ox.createImageData(OS, OS);
    const d = imgd.data;
    for (let row = 0; row < OS; row++) {
      for (let col = 0; col < OS; col++) {
        const cpx = ox0 + col * scale;
        const cpy = oy0 + row * scale;
        const dx0 = cpx - CX, dy0 = cpy - CY;
        if (dx0*dx0 + dy0*dy0 > HR*HR) continue;
        let wSum = 0, vSum = 0;
        for (let i = 0; i < ELEC.length; i++) {
          const dx = cpx - ELEC[i].px, dy = cpy - ELEC[i].py;
          const d2 = dx*dx + dy*dy;
          const w = d2 < 1 ? 1e6 : 1 / d2;
          wSum += w; vSum += w * acts[i];
        }
        const v = wSum > 0 ? vSum / wSum : 0.5;
        const [r, g, b] = topoRGB(v);
        const idx = (row * OS + col) * 4;
        d[idx]=r; d[idx+1]=g; d[idx+2]=b; d[idx+3]=255;
      }
    }
    ox.putImageData(imgd, 0, 0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const acts = ELEC.map(e => 0.5 + 0.46 * Math.sin(t * e.fr + e.ph));
    renderMap(acts);

    /* colour map clipped to circle */
    ctx.save();
    ctx.beginPath(); ctx.arc(CX, CY, HR, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(oc, ox0, oy0, HR*2*1.02, HR*2*1.02);
    ctx.restore();

    /* head outline + ears + nose */
    [[-1], [1]].forEach(([sx]) => {
      ctx.beginPath();
      ctx.ellipse(CX + sx*(HR+4), CY+8, 7, 12, 0, 0, Math.PI*2);
      ctx.strokeStyle = 'rgba(200,185,175,0.80)';
      ctx.lineWidth = 2; ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(CX-9, CY-HR+4);
    ctx.quadraticCurveTo(CX, CY-HR-15, CX+9, CY-HR+4);
    ctx.strokeStyle = 'rgba(200,185,175,0.80)';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(CX, CY, HR, 0, Math.PI*2);
    ctx.strokeStyle = 'rgba(200,185,175,0.88)'; ctx.lineWidth = 2; ctx.stroke();

    /* electrode dots */
    ELEC.forEach(e => {
      ctx.beginPath(); ctx.arc(e.px, e.py, 2.5, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(0,0,0,0.70)'; ctx.fill();
      ctx.beginPath(); ctx.arc(e.px, e.py, 1.5, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill();
    });
  }

  let running = false;
  let startTime = null;
  function loop(ts) {
    if (!startTime) startTime = ts;
    const t = (ts - startTime) / 1000;
    draw(t);
    if (window._drawQeegHead) window._drawQeegHead(t);
    requestAnimationFrame(loop);
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !running) {
      running = true;
      requestAnimationFrame(loop);
    }
  }, { threshold: 0.1, rootMargin: '400px 0px' });
  obs.observe(cv);
})();

/* ── Condition Brain Maps ── */
const CONDITION_BRAIN_PARAMS = {
  sleep: {
    /* Beta HIGH frontal (can't switch off), Delta+Alpha LOW parietal/occipital */
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.78,0.04,0.09,0.04,0.00], Fp2:[0.79,0.04,0.09,0.04,0.30],
    F7: [0.74,0.05,0.08,0.04,0.65], F3: [0.80,0.04,0.09,0.03,1.05],
    Fz: [0.82,0.04,0.09,0.03,1.45], F4: [0.80,0.04,0.09,0.03,1.85],
    F8: [0.73,0.05,0.08,0.04,2.25],
    T3: [0.56,0.04,0.05,0.04,2.65], C3: [0.60,0.04,0.06,0.04,3.05],
    Cz: [0.58,0.04,0.06,0.03,3.45], C4: [0.60,0.04,0.06,0.04,3.85],
    T4: [0.55,0.04,0.05,0.04,4.25],
    T5: [0.34,0.03,0.04,0.04,4.65], P3: [0.20,0.02,0.04,0.04,5.05],
    Pz: [0.18,0.02,0.04,0.03,5.45], P4: [0.21,0.02,0.04,0.04,5.85],
    T6: [0.33,0.03,0.04,0.04,6.25],
    O1: [0.12,0.01,0.05,0.03,0.05], O2: [0.13,0.01,0.05,0.03,0.45],
  },
  ocd: {
    /* Medial frontal (Fz) + central (Cz) hottest — SMA/frontostriatal loop.
       Lateral frontal also elevated. Alpha suppressed everywhere. */
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.72,0.06,0.08,0.04,0.00], Fp2:[0.73,0.06,0.08,0.04,0.30],
    F7: [0.75,0.06,0.08,0.04,0.65], F3: [0.82,0.06,0.08,0.03,1.05],
    Fz: [0.92,0.05,0.08,0.03,1.45], F4: [0.81,0.06,0.08,0.03,1.85],
    F8: [0.74,0.06,0.08,0.04,2.25],
    T3: [0.55,0.04,0.05,0.04,2.65], C3: [0.80,0.05,0.08,0.04,3.05],
    Cz: [0.88,0.05,0.08,0.03,3.45], C4: [0.79,0.05,0.08,0.04,3.85],
    T4: [0.54,0.04,0.05,0.04,4.25],
    T5: [0.38,0.03,0.04,0.04,4.65], P3: [0.30,0.03,0.04,0.04,5.05],
    Pz: [0.28,0.02,0.04,0.03,5.45], P4: [0.31,0.03,0.04,0.04,5.85],
    T6: [0.37,0.03,0.04,0.04,6.25],
    O1: [0.18,0.02,0.05,0.04,0.05], O2: [0.19,0.02,0.05,0.04,0.45],
  },
  panic: {
    /* High Beta extreme frontal + temporal (amygdala), Alpha blocked everywhere */
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.92,0.05,0.07,0.04,0.00], Fp2:[0.93,0.05,0.07,0.04,0.30],
    F7: [0.88,0.05,0.07,0.04,0.65], F3: [0.90,0.04,0.07,0.03,1.05],
    Fz: [0.91,0.04,0.07,0.03,1.45], F4: [0.89,0.04,0.07,0.03,1.85],
    F8: [0.87,0.05,0.07,0.04,2.25],
    T3: [0.84,0.05,0.06,0.04,2.65], C3: [0.72,0.04,0.07,0.04,3.05],
    Cz: [0.70,0.04,0.07,0.03,3.45], C4: [0.71,0.04,0.07,0.04,3.85],
    T4: [0.83,0.05,0.06,0.04,4.25],
    T5: [0.55,0.03,0.05,0.04,4.65], P3: [0.38,0.03,0.05,0.04,5.05],
    Pz: [0.35,0.02,0.05,0.03,5.45], P4: [0.40,0.03,0.05,0.04,5.85],
    T6: [0.53,0.03,0.05,0.04,6.25],
    O1: [0.22,0.02,0.06,0.04,0.05], O2: [0.23,0.02,0.06,0.04,0.45],
  },
  anxiety: {
    /* Beta/High Beta HIGH frontal+central (red/orange), Alpha LOW posterior (blue) */
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.82,0.03,0.10,0.04,0.00], Fp2:[0.83,0.03,0.10,0.04,0.35],
    F7: [0.80,0.03,0.09,0.04,0.70], F3: [0.86,0.02,0.10,0.03,1.10],
    Fz: [0.88,0.02,0.10,0.03,1.50], F4: [0.85,0.02,0.10,0.03,1.90],
    F8: [0.79,0.03,0.09,0.04,2.30],
    T3: [0.62,0.03,0.07,0.04,2.70], C3: [0.76,0.02,0.09,0.04,3.10],
    Cz: [0.78,0.02,0.09,0.03,3.50], C4: [0.75,0.02,0.09,0.04,3.90],
    T4: [0.60,0.03,0.07,0.04,4.30],
    T5: [0.44,0.03,0.05,0.04,4.70], P3: [0.30,0.02,0.05,0.04,5.10],
    Pz: [0.28,0.02,0.05,0.03,5.50], P4: [0.32,0.02,0.05,0.04,5.90],
    T6: [0.42,0.03,0.05,0.04,6.30],
    O1: [0.18,0.01,0.06,0.04,0.10], O2: [0.19,0.01,0.06,0.04,0.50],
  },
  adhd: {
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.88,0.09,0.01,0.03,0.00], Fp2:[0.87,0.09,0.01,0.03,0.30],
    F7: [0.82,0.10,0.01,0.03,0.70], F3: [0.86,0.10,0.01,0.03,1.10],
    Fz: [0.90,0.08,0.01,0.02,1.50], F4: [0.85,0.10,0.01,0.03,1.90],
    F8: [0.81,0.10,0.01,0.03,2.30],
    T3: [0.55,0.04,0.03,0.04,2.60], C3: [0.50,0.03,0.04,0.04,3.00],
    Cz: [0.48,0.03,0.04,0.03,3.40], C4: [0.50,0.03,0.04,0.04,3.80],
    T4: [0.54,0.04,0.03,0.04,0.90],
    T5: [0.32,0.02,0.05,0.04,4.20], P3: [0.22,0.02,0.06,0.04,4.60],
    Pz: [0.20,0.01,0.06,0.03,5.00], P4: [0.23,0.02,0.06,0.04,5.40],
    T6: [0.33,0.02,0.05,0.04,5.80],
    O1: [0.14,0.01,0.07,0.04,6.20], O2: [0.15,0.01,0.07,0.04,6.60],
  },
  phobia: {
    /* T3/T4 (amygdala) very HIGH, frontal elevated, posterior Alpha blocked (blue) */
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.82,0.05,0.09,0.04,0.00], Fp2:[0.83,0.05,0.09,0.04,0.35],
    F7: [0.80,0.05,0.09,0.04,0.70], F3: [0.79,0.04,0.09,0.03,1.10],
    Fz: [0.80,0.04,0.09,0.03,1.50], F4: [0.78,0.04,0.09,0.03,1.90],
    F8: [0.81,0.05,0.09,0.04,2.30],
    T3: [0.90,0.05,0.07,0.04,2.70], C3: [0.66,0.04,0.08,0.04,3.10],
    Cz: [0.60,0.04,0.07,0.03,3.50], C4: [0.65,0.04,0.08,0.04,3.90],
    T4: [0.89,0.05,0.07,0.04,4.30],
    T5: [0.48,0.03,0.06,0.04,4.70], P3: [0.28,0.02,0.05,0.04,5.10],
    Pz: [0.24,0.02,0.05,0.03,5.50], P4: [0.30,0.02,0.05,0.04,5.90],
    T6: [0.46,0.03,0.06,0.04,6.30],
    O1: [0.20,0.01,0.06,0.04,0.10], O2: [0.21,0.01,0.06,0.04,0.50],
  },
  ptsd: {
    /* High Beta bilateral frontal (hypervigilance) + Theta elevated.
       Right parieto-occipital Alpha LOW (classic PTSD asymmetry) */
    //        base  tAmp  bAmp  nAmp  ph
    Fp1:[0.88,0.06,0.08,0.04,0.00], Fp2:[0.89,0.06,0.08,0.04,0.35],
    F7: [0.84,0.06,0.08,0.04,0.70], F3: [0.86,0.05,0.09,0.03,1.10],
    Fz: [0.88,0.05,0.09,0.03,1.50], F4: [0.87,0.05,0.09,0.03,1.90],
    F8: [0.83,0.06,0.08,0.04,2.30],
    T3: [0.75,0.05,0.07,0.04,2.70], C3: [0.64,0.04,0.07,0.04,3.10],
    Cz: [0.60,0.04,0.07,0.03,3.50], C4: [0.65,0.04,0.07,0.04,3.90],
    T4: [0.78,0.05,0.07,0.04,4.30],
    T5: [0.38,0.03,0.05,0.04,4.70], P3: [0.32,0.02,0.05,0.04,5.10],
    Pz: [0.26,0.02,0.05,0.03,5.50], P4: [0.22,0.02,0.06,0.04,5.90],
    T6: [0.24,0.03,0.06,0.04,6.30],
    O1: [0.28,0.02,0.05,0.04,0.10], O2: [0.20,0.02,0.06,0.04,0.50],
  },
  depression: {
    /* Alpha asymmetry: right frontal HIGH, left frontal mid, posterior LOW */
    //        base  tAmp  bAmp  nAmp  ph
    Fp2:[0.90,0.07,0.01,0.03,0.00], Fp1:[0.52,0.05,0.02,0.03,0.40],
    F8: [0.86,0.08,0.01,0.03,0.80], F4: [0.88,0.08,0.01,0.03,1.20],
    Fz: [0.70,0.06,0.02,0.03,1.60], F3: [0.50,0.05,0.02,0.03,2.00],
    F7: [0.46,0.05,0.02,0.03,2.40],
    T4: [0.58,0.04,0.03,0.04,2.80], C4: [0.52,0.03,0.03,0.04,3.20],
    Cz: [0.48,0.03,0.03,0.03,3.60], C3: [0.44,0.03,0.03,0.04,4.00],
    T3: [0.48,0.04,0.03,0.04,4.40],
    T6: [0.38,0.02,0.04,0.04,4.80], P4: [0.26,0.02,0.05,0.04,5.20],
    Pz: [0.22,0.01,0.05,0.03,5.60], P3: [0.24,0.02,0.05,0.04,6.00],
    T5: [0.34,0.02,0.04,0.04,6.40],
    O2: [0.18,0.01,0.06,0.04,0.20], O1: [0.16,0.01,0.06,0.04,0.60],
  },

  /* ---- AFTER-TREATMENT PATTERNS ---- */
  depression_after: {
    /* Alpha symmetry restored, posterior alpha recovered */
    Fp2:[0.55,0.04,0.04,0.02,0.00], Fp1:[0.56,0.04,0.04,0.02,0.40],
    F8: [0.52,0.03,0.04,0.02,0.80], F4: [0.53,0.03,0.04,0.02,1.20],
    Fz: [0.52,0.03,0.04,0.02,1.60], F3: [0.54,0.03,0.04,0.02,2.00],
    F7: [0.51,0.03,0.04,0.02,2.40],
    T4: [0.50,0.02,0.04,0.03,2.80], C4: [0.53,0.02,0.04,0.02,3.20],
    Cz: [0.52,0.02,0.04,0.02,3.60], C3: [0.53,0.02,0.04,0.02,4.00],
    T3: [0.50,0.02,0.04,0.03,4.40],
    T6: [0.56,0.02,0.04,0.02,4.80], P4: [0.60,0.01,0.04,0.02,5.20],
    Pz: [0.63,0.01,0.03,0.02,5.60], P3: [0.61,0.01,0.04,0.02,6.00],
    T5: [0.57,0.02,0.04,0.02,6.40],
    O2: [0.66,0.01,0.03,0.02,0.20], O1: [0.65,0.01,0.03,0.02,0.60],
  },
  adhd_after: {
    /* Theta reduced frontally, beta-alpha ratio normalized */
    Fp1:[0.52,0.03,0.05,0.02,0.00], Fp2:[0.52,0.03,0.05,0.02,0.30],
    F7: [0.50,0.03,0.05,0.02,0.70], F3: [0.53,0.02,0.05,0.02,1.10],
    Fz: [0.54,0.02,0.05,0.02,1.50], F4: [0.53,0.02,0.05,0.02,1.90],
    F8: [0.50,0.03,0.05,0.02,2.30],
    T3: [0.49,0.02,0.04,0.03,2.70], C3: [0.53,0.02,0.05,0.02,3.10],
    Cz: [0.54,0.02,0.05,0.02,3.50], C4: [0.53,0.02,0.05,0.02,3.90],
    T4: [0.49,0.02,0.04,0.03,0.50],
    T5: [0.57,0.02,0.04,0.02,4.30], P3: [0.61,0.01,0.04,0.02,4.70],
    Pz: [0.63,0.01,0.03,0.02,5.10], P4: [0.61,0.01,0.04,0.02,5.50],
    T6: [0.58,0.02,0.04,0.02,5.90],
    O1: [0.65,0.01,0.03,0.02,6.30], O2: [0.66,0.01,0.03,0.02,6.70],
  },
  anxiety_after: {
    /* Beta reduced frontally, alpha restored posteriorly */
    Fp1:[0.50,0.02,0.05,0.02,0.00], Fp2:[0.50,0.02,0.05,0.02,0.35],
    F7: [0.49,0.02,0.04,0.02,0.70], F3: [0.51,0.02,0.05,0.02,1.10],
    Fz: [0.52,0.02,0.05,0.02,1.50], F4: [0.51,0.02,0.05,0.02,1.90],
    F8: [0.49,0.02,0.04,0.02,2.30],
    T3: [0.50,0.02,0.04,0.02,2.70], C3: [0.52,0.02,0.04,0.02,3.10],
    Cz: [0.53,0.02,0.04,0.02,3.50], C4: [0.52,0.02,0.04,0.02,3.90],
    T4: [0.50,0.02,0.04,0.02,4.30],
    T5: [0.57,0.02,0.04,0.02,4.70], P3: [0.61,0.01,0.03,0.02,5.10],
    Pz: [0.63,0.01,0.03,0.02,5.50], P4: [0.61,0.01,0.03,0.02,5.90],
    T6: [0.56,0.02,0.04,0.02,6.30],
    O1: [0.66,0.01,0.03,0.02,0.10], O2: [0.67,0.01,0.03,0.02,0.50],
  },
  panic_after: {
    /* High Beta frontal & temporal calmed; posterior Alpha fully recovered */
    Fp1:[0.52,0.02,0.04,0.02,0.00], Fp2:[0.51,0.02,0.04,0.02,0.30],
    F7: [0.50,0.02,0.04,0.02,0.65], F3: [0.53,0.02,0.04,0.02,1.05],
    Fz: [0.54,0.02,0.04,0.02,1.45], F4: [0.53,0.02,0.04,0.02,1.85],
    F8: [0.50,0.02,0.04,0.02,2.25],
    T3: [0.51,0.02,0.04,0.02,2.65], C3: [0.53,0.02,0.04,0.02,3.05],
    Cz: [0.54,0.02,0.04,0.02,3.45], C4: [0.52,0.02,0.04,0.02,3.85],
    T4: [0.51,0.02,0.04,0.02,4.25],
    T5: [0.59,0.02,0.03,0.02,4.65], P3: [0.63,0.01,0.03,0.02,5.05],
    Pz: [0.65,0.01,0.03,0.02,5.45], P4: [0.63,0.01,0.03,0.02,5.85],
    T6: [0.58,0.02,0.03,0.02,6.25],
    O1: [0.67,0.01,0.03,0.02,0.05], O2: [0.68,0.01,0.03,0.02,0.45],
  },
  ocd_after: {
    /* Medial frontal (Fz) & central loop calmed; Alpha-Gamma normalised */
    Fp1:[0.51,0.02,0.04,0.02,0.00], Fp2:[0.51,0.02,0.04,0.02,0.30],
    F7: [0.50,0.02,0.04,0.02,0.65], F3: [0.52,0.02,0.04,0.02,1.05],
    Fz: [0.52,0.02,0.04,0.02,1.45], F4: [0.52,0.02,0.04,0.02,1.85],
    F8: [0.50,0.02,0.04,0.02,2.25],
    T3: [0.49,0.02,0.04,0.02,2.65], C3: [0.52,0.02,0.04,0.02,3.05],
    Cz: [0.53,0.02,0.04,0.02,3.45], C4: [0.52,0.02,0.04,0.02,3.85],
    T4: [0.49,0.02,0.04,0.02,4.25],
    T5: [0.58,0.02,0.03,0.02,4.65], P3: [0.62,0.01,0.03,0.02,5.05],
    Pz: [0.64,0.01,0.03,0.02,5.45], P4: [0.62,0.01,0.03,0.02,5.85],
    T6: [0.57,0.02,0.03,0.02,6.25],
    O1: [0.66,0.01,0.03,0.02,0.05], O2: [0.67,0.01,0.03,0.02,0.45],
  },
  ptsd_after: {
    /* Bilateral frontal hypervigilance resolved; Alpha asymmetry corrected */
    Fp1:[0.52,0.02,0.04,0.02,0.00], Fp2:[0.52,0.02,0.04,0.02,0.35],
    F7: [0.50,0.02,0.04,0.02,0.70], F3: [0.53,0.02,0.04,0.02,1.10],
    Fz: [0.54,0.02,0.04,0.02,1.50], F4: [0.53,0.02,0.04,0.02,1.90],
    F8: [0.51,0.02,0.04,0.02,2.30],
    T3: [0.51,0.02,0.04,0.02,2.70], C3: [0.53,0.02,0.04,0.02,3.10],
    Cz: [0.54,0.02,0.04,0.02,3.50], C4: [0.53,0.02,0.04,0.02,3.90],
    T4: [0.51,0.02,0.04,0.02,4.30],
    T5: [0.59,0.02,0.03,0.02,4.70], P3: [0.62,0.01,0.03,0.02,5.10],
    Pz: [0.64,0.01,0.03,0.02,5.50], P4: [0.64,0.01,0.03,0.02,5.90],
    T6: [0.60,0.02,0.03,0.02,6.30],
    O1: [0.65,0.01,0.03,0.02,0.10], O2: [0.66,0.01,0.03,0.02,0.50],
  },
  phobia_after: {
    /* Amygdala (T3/T4) dramatically calmed; frontal balanced; Alpha recovered */
    Fp1:[0.51,0.02,0.04,0.02,0.00], Fp2:[0.51,0.02,0.04,0.02,0.35],
    F7: [0.50,0.02,0.04,0.02,0.70], F3: [0.52,0.02,0.04,0.02,1.10],
    Fz: [0.53,0.02,0.04,0.02,1.50], F4: [0.52,0.02,0.04,0.02,1.90],
    F8: [0.50,0.02,0.04,0.02,2.30],
    T3: [0.51,0.02,0.04,0.02,2.70], C3: [0.53,0.02,0.04,0.02,3.10],
    Cz: [0.54,0.02,0.04,0.02,3.50], C4: [0.52,0.02,0.04,0.02,3.90],
    T4: [0.51,0.02,0.04,0.02,4.30],
    T5: [0.58,0.02,0.03,0.02,4.70], P3: [0.62,0.01,0.03,0.02,5.10],
    Pz: [0.64,0.01,0.03,0.02,5.50], P4: [0.63,0.01,0.03,0.02,5.90],
    T6: [0.57,0.02,0.03,0.02,6.30],
    O1: [0.67,0.01,0.03,0.02,0.10], O2: [0.68,0.01,0.03,0.02,0.50],
  },
};

const ELEC_POS = [
  {n:'Fp1',x:-.18,y:-.92},{n:'Fp2',x:.18,y:-.92},
  {n:'F7',x:-.72,y:-.52},{n:'F3',x:-.38,y:-.46},
  {n:'Fz',x:.00,y:-.50},{n:'F4',x:.38,y:-.46},
  {n:'F8',x:.72,y:-.52},
  {n:'T3',x:-.96,y:.02},{n:'C3',x:-.50,y:.00},
  {n:'Cz',x:.00,y:.00},{n:'C4',x:.50,y:.00},
  {n:'T4',x:.96,y:.02},
  {n:'T5',x:-.78,y:.55},{n:'P3',x:-.38,y:.44},
  {n:'Pz',x:.00,y:.44},{n:'P4',x:.38,y:.44},
  {n:'T6',x:.78,y:.55},
  {n:'O1',x:-.24,y:.86},{n:'O2',x:.24,y:.86},
];

function startConditionBrainMap(canvasId, conditionKey) {
  const cv = document.getElementById(canvasId);
  if (!cv) return;
  const params = CONDITION_BRAIN_PARAMS[conditionKey];
  if (!params) return;

  const ctx = cv.getContext('2d');
  const W=420, H=420, CX=210, CY=210, HR=190, OS=240;

  const elecs = ELEC_POS.map(e => ({
    ...e, params: params[e.n] || [0.5,0.03,0.03,0.03,0],
    noise: Math.random()*Math.PI*2,
    px: CX + e.x*HR*0.93,
    py: CY + e.y*HR*0.93,
  }));

  const oc = document.createElement('canvas');
  oc.width = oc.height = OS;
  const ox = oc.getContext('2d');
  const sc = (HR*2*1.02)/OS;
  const ox0 = CX-HR*1.02, oy0 = CY-HR*1.02;

  function topoRGB(v) {
    v = Math.max(0,Math.min(1,v));
    if(v<.20){const u=v/.20;return[Math.round(u*10),Math.round(u*90),220];}
    if(v<.40){const u=(v-.20)/.20;return[0,Math.round(90+u*165),Math.round(220*(1-u))];}
    if(v<.60){const u=(v-.40)/.20;return[Math.round(u*255),240,0];}
    if(v<.80){const u=(v-.60)/.20;return[255,Math.round(240-u*240),0];}
    return[255,0,0];
  }

  function renderMap(acts) {
    const imgd=ox.createImageData(OS,OS); const d=imgd.data;
    for(let row=0;row<OS;row++){
      for(let col=0;col<OS;col++){
        const cpx=ox0+col*sc, cpy=oy0+row*sc;
        const dx0=cpx-CX, dy0=cpy-CY;
        if(dx0*dx0+dy0*dy0>HR*HR) continue;
        let wS=0,vS=0;
        for(let i=0;i<elecs.length;i++){
          const dx=cpx-elecs[i].px, dy=cpy-elecs[i].py;
          const d2=dx*dx+dy*dy; const w=d2<1?1e6:1/d2;
          wS+=w; vS+=w*acts[i];
        }
        const v=wS>0?vS/wS:0.5;
        const[r,g,b]=topoRGB(v); const idx=(row*OS+col)*4;
        d[idx]=r;d[idx+1]=g;d[idx+2]=b;d[idx+3]=255;
      }
    }
    ox.putImageData(imgd,0,0);
  }

  function loop(ts) {
    const t=ts/1000;
    elecs.forEach(e=>{e.noise+=0.008+Math.random()*0.004;});
    const acts=elecs.map(e=>{
      const[base,tA,bA,nA,ph]=e.params;
      return Math.max(0,Math.min(1,
        base+tA*Math.sin(t*0.75*Math.PI*2+ph)
            +bA*Math.sin(t*2.1*Math.PI*2+ph*1.3)
            +nA*Math.sin(e.noise)
      ));
    });
    renderMap(acts);
    ctx.clearRect(0,0,W,H);
    ctx.save();
    ctx.beginPath();ctx.arc(CX,CY,HR,0,Math.PI*2);ctx.clip();
    ctx.drawImage(oc,ox0,oy0,HR*2*1.02,HR*2*1.02);
    ctx.restore();
    [[-1],[1]].forEach(([sx])=>{
      ctx.beginPath();
      ctx.ellipse(CX+sx*(HR+9),CY+18,14,23,0,0,Math.PI*2);
      ctx.strokeStyle='rgba(200,185,175,.7)';ctx.lineWidth=3.5;ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(CX-18,CY-HR+7);
    ctx.quadraticCurveTo(CX,CY-HR-28,CX+18,CY-HR+7);
    ctx.strokeStyle='rgba(200,185,175,.7)';ctx.lineWidth=3.5;ctx.stroke();
    ctx.beginPath();ctx.arc(CX,CY,HR,0,Math.PI*2);
    ctx.strokeStyle='rgba(200,185,175,.8)';ctx.lineWidth=3.5;ctx.stroke();
    elecs.forEach(e=>{
      ctx.beginPath();ctx.arc(e.px,e.py,5.5,0,Math.PI*2);
      ctx.fillStyle='rgba(0,0,0,.65)';ctx.fill();
      ctx.beginPath();ctx.arc(e.px,e.py,3,0,Math.PI*2);
      ctx.fillStyle='rgba(255,255,255,.88)';ctx.fill();
    });
    if(document.getElementById(canvasId)) requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
(function () {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  window.addEventListener('scroll', function () {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const pct = total > 0 ? (scrolled / total) * 100 : 0;
    bar.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', Math.round(pct));
  }, { passive: true });
})();

/* ============================================================
   STICKY MOBILE CTA
   ============================================================ */
(function () {
  const cta = document.getElementById('stickyCta');
  if (!cta) return;
  const hero = document.querySelector('.hero');
  const contact = document.getElementById('contact');

  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.target === hero) {
        if (!entry.isIntersecting) {
          cta.classList.add('visible');
          cta.setAttribute('aria-hidden', 'false');
        } else {
          cta.classList.remove('visible');
          cta.setAttribute('aria-hidden', 'true');
        }
      }
      if (entry.target === contact && entry.isIntersecting) {
        cta.classList.remove('visible');
        cta.setAttribute('aria-hidden', 'true');
      }
    });
  }, { threshold: 0.1 });

  if (hero) io.observe(hero);
  if (contact) io.observe(contact);
})();

/* ============================================================
   BEFORE / AFTER QEEG BRAIN MAP SLIDER
   ============================================================ */
(function () {
  const slider   = document.getElementById('bcSlider');
  const handle   = document.getElementById('bcHandle');
  const afterSide = document.getElementById('bcAfterSide');
  const note     = document.getElementById('bcNote');
  if (!slider || !handle || !afterSide) return;

  const NOTES_KA = {
    depression: 'Alpha ასიმეტრია — მარჯვ. ფრონტ. გადაჭარბებული. TMS + ნეიროფიდბექი ასწორებს ბალანსს.',
    adhd:       'Theta ↑ ფრონტ. / Beta ↓ — კოგნიტური "ნისლი". ნეიროფიდბექი Theta/Beta ratio-ს ნორმალიზებს.',
    anxiety:    'High Beta ↑ ფრონტ. / Alpha ↓ — ქრონიკული ჰიპერფხიზლობა. TMS + Alpha training ხსნის ბლოკს.',
    panic:      'Extreme High Beta ↑↑ ფრონტ. + T3/T4 (ამიგდალა) — "განგაშის" რეჟიმი. Alpha-Theta training + TMS ამშვიდებს.',
    ocd:        'Fz/Cz ჰიპერ-სინქრონია (ფრონტო-სტრიატო-თალ. წრედი) — ობსეს. ციკლი. TMS SMA + ნეიროფიდბექი ჭრის წრეს.',
    ptsd:       'ბილატ. High Beta ↑ + Theta ↑ + Alpha ასიმეტრია — "გაყინული" ტვინი. Alpha-Theta + TMS = ტრავმის ინტეგრაცია.',
    phobia:     'T3/T4 (ამიგდალა) ↑↑ + ფრონტ. ბეტა ↑ — შიშის ჰიპერრეაქცია. TMS + Alpha training = ინჰიბიტ. კონტროლი.',
  };
  const NOTES_EN = {
    depression: 'Alpha asymmetry — excess right frontal. TMS + Neurofeedback restore the balance.',
    adhd:       'Theta ↑ frontal / Beta ↓ — cognitive "fog". Neurofeedback normalizes the Theta/Beta ratio.',
    anxiety:    'High Beta ↑ frontal / Alpha ↓ — chronic hyperarousal. TMS + Alpha training release the block.',
    panic:      'Extreme High Beta ↑↑ frontal + T3/T4 (amygdala) — "alarm" mode. Alpha-Theta training + TMS calm it down.',
    ocd:        'Fz/Cz hyper-synchrony (fronto-striato-thalamic circuit) — obsessive loop. TMS SMA + Neurofeedback break the loop.',
    ptsd:       'Bilateral High Beta ↑ + Theta ↑ + Alpha asymmetry — a "frozen" brain. Alpha-Theta + TMS = trauma integration.',
    phobia:     'T3/T4 (amygdala) ↑↑ + frontal Beta ↑ — fear hyperreaction. TMS + Alpha training = inhibitory control.',
  };
  const NOTES_RU = {
    depression: 'Асимметрия Alpha — избыток в правой лобной. TMS + нейробиоуправление восстанавливают баланс.',
    adhd:       'Theta ↑ лобн. / Beta ↓ — когнитивный «туман». Нейробиоуправление нормализует соотношение Theta/Beta.',
    anxiety:    'High Beta ↑ лобн. / Alpha ↓ — хроническая гипервозбудимость. TMS + Alpha-тренинг снимают блок.',
    panic:      'Экстремальный High Beta ↑↑ лобн. + T3/T4 (миндалина) — режим «тревоги». Alpha-Theta тренинг + TMS успокаивают.',
    ocd:        'Гиперсинхрония Fz/Cz (фронто-стриато-таламический контур) — обсессивный цикл. TMS SMA + нейробиоуправление разрывают цикл.',
    ptsd:       'Билат. High Beta ↑ + Theta ↑ + асимметрия Alpha — «замороженный» мозг. Alpha-Theta + TMS = интеграция травмы.',
    phobia:     'T3/T4 (миндалина) ↑↑ + лобн. Beta ↑ — гиперреакция страха. TMS + Alpha-тренинг = тормозной контроль.',
  };
  function getNotes() {
    const l = document.documentElement.lang;
    return l === 'ru' ? NOTES_RU : l === 'en' ? NOTES_EN : NOTES_KA;
  }

  let currentBefore = 'depression';
  let currentAfter  = 'depression_after';
  let animBefore = null;
  let animAfter  = null;

  /* ---- stop a running animation by replacing its canvas ---- */
  function resetCanvas(id) {
    const old = document.getElementById(id);
    if (!old) return;
    const neo = document.createElement('canvas');
    neo.id = id;
    neo.width  = 420;
    neo.height = 420;
    old.parentNode.replaceChild(neo, old);
  }

  function launchMaps(condBefore, condAfter) {
    resetCanvas('bcBefore');
    resetCanvas('bcAfter');
    if (typeof startConditionBrainMap === 'function') {
      startConditionBrainMap('bcBefore', condBefore);
      startConditionBrainMap('bcAfter',  condAfter);
    }
  }

  /* ---- tab switching ---- */
  document.querySelectorAll('.bc-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.bc-tab').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentBefore = btn.dataset.condition;
      currentAfter  = btn.dataset.after;
      if (note) note.textContent = getNotes()[currentBefore] || '';
      launchMaps(currentBefore, currentAfter);
      setSlider(0.5);
    });
  });

  /* Let the language switcher refresh the caption in the active language */
  window.__bcUpdateNote = function () {
    if (note) note.textContent = getNotes()[currentBefore] || '';
  };

  /* ---- slider drag ---- */
  let dragging = false;

  function setSlider(frac) {
    frac = Math.max(0.02, Math.min(0.98, frac));
    const pct = frac * 100;
    // "Before" stays on the left and "after" on the right, as the labels above say.
    afterSide.style.clipPath = 'inset(0 0 0 ' + pct.toFixed(1) + '%)';
    handle.style.left = pct.toFixed(1) + '%';
    handle.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  function getX(e) {
    const touch = e.touches ? e.touches[0] : e;
    const rect  = slider.getBoundingClientRect();
    return (touch.clientX - rect.left) / rect.width;
  }

  slider.addEventListener('pointerdown', function (e) {
    dragging = true;
    slider.setPointerCapture(e.pointerId);
    setSlider(getX(e));
  });
  slider.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    setSlider(getX(e));
  });
  slider.addEventListener('pointerup',   function () { dragging = false; });
  slider.addEventListener('pointercancel', function () { dragging = false; });
  handle.addEventListener('keydown', function (e) {
    const now = Number(handle.getAttribute('aria-valuenow')) / 100;
    const to = { ArrowLeft: now - 0.05, ArrowDown: now - 0.05, ArrowRight: now + 0.05, ArrowUp: now + 0.05, Home: 0, End: 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setSlider(to);
  });

  /* ---- init: try immediately, then watch for scroll ---- */
  function tryInit() {
    launchMaps(currentBefore, currentAfter);
    setSlider(0.5);
  }

  const section = document.getElementById('before-after');
  if (section) {
    let initiated = false;
    const initObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !initiated) {
        initiated = true;
        tryInit();
      }
    }, { threshold: 0.01, rootMargin: '100px 0px' });
    initObs.observe(section);
  }

  /* also init on load in case section is already visible */
  if (document.readyState === 'complete') {
    setTimeout(tryInit, 300);
  } else {
    window.addEventListener('load', function () { setTimeout(tryInit, 300); }, { once: true });
  }
})();
