const nav = document.getElementById('site-nav');
const toggle = nav.querySelector('.menu-toggle');

toggle.addEventListener('click', () => {
    const isOpen = NavigationCurrentEntryChangeEvent.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
});

nav.querySelectorAll('.dropdown a').forEach((link) => {
    link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
    });
});