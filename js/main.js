/**
 * Breakpoints (min-width, px). Keep in sync with the media queries in css/base.css.
 * Anything below the smallest value is "phone".
 */
const BREAKPOINTS = {
    tablet: 768,
    desktop: 990,
    wide: 1280,
};

/**
 * Small breakpoint helper, exposed as `window.site`.
 *
 *   site.breakpoint                 -> "phone" | "tablet" | "desktop" | "wide"
 *   site.isAtLeast("desktop")       -> boolean
 *   site.onBreakpointChange(fn)     -> fn(current, previous); returns an unsubscribe function
 */
const site = (() => {
    const queries = Object.entries(BREAKPOINTS).map(([name, min]) => ({
        name,
        mql: window.matchMedia(`(min-width: ${min}px)`),
    }));
    const listeners = new Set();

    const getBreakpoint = () =>
        queries.reduce((current, q) => (q.mql.matches ? q.name : current), 'phone');

    let current = getBreakpoint();

    const handleChange = () => {
        const next = getBreakpoint();
        if (next === current) return;
        const previous = current;
        current = next;
        listeners.forEach((fn) => fn(current, previous));
    };

    queries.forEach((q) => q.mql.addEventListener('change', handleChange));

    return {
        get breakpoint() {
            return current;
        },
        isAtLeast(name) {
            return name === 'phone' || queries.some((q) => q.name === name && q.mql.matches);
        },
        onBreakpointChange(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        },
    };
})();

window.site = site;

/* Site menu ----------------------------------------------------------------
 * One list. When its links fit in the header row it shows inline (.is-wide).
 * When they don't, it's a drawer: a manual popover with role="dialog" that
 * slides in from the right. Without the Popover API it stays inline.
 */

const header = document.querySelector('.site-header');
const menu = document.getElementById('site-menu');

if (header && menu && 'showPopover' in menu) {
    const inner = header.querySelector('.site-header__inner');
    const toggle = header.querySelector('.menu-toggle');
    const scroller = menu.querySelector('.site-menu__scroller');
    const sheet = menu.querySelector('.site-menu__sheet');
    const closeButton = menu.querySelector('.site-menu__close');
    const list = sheet.querySelector('ul');

    const isOpen = () => menu.matches(':popover-open');
    let returnFocus = true;

    // Everything outside the drawer, made inert while it's open (a popover isn't modal).
    const outside = () => [
        ...[...document.body.children].filter((el) => !el.contains(menu)),
        ...[...inner.children].filter((el) => el !== menu),
    ];

    function openMenu() {
        menu.showPopover();
        outside().forEach((el) => { el.inert = true; });
        toggle.setAttribute('aria-expanded', 'true');
        returnFocus = true;
        closeButton.focus({ preventScroll: true });
        // 'auto' follows the CSS scroll-behavior: smooth unless reduced motion is preferred.
        scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'auto' });
    }

    // Slide the sheet out. The observer below closes the popover once it's off screen.
    function closeMenu() {
        scroller.scrollTo({ left: 0, behavior: 'auto' });
    }

    function finishClose() {
        if (!isOpen()) return;
        menu.hidePopover();
        outside().forEach((el) => { el.inert = false; });
        toggle.setAttribute('aria-expanded', 'false');
        if (returnFocus) toggle.focus();
    }

    // However the sheet left (swipe, button, Escape, tap outside), close when it's gone.
    const visible = 1 / window.innerWidth;
    new IntersectionObserver(
        (entries) => {
            if (entries.at(-1).intersectionRatio < visible) finishClose();
        },
        { root: menu, threshold: [visible, 1] },
    ).observe(sheet);

    toggle.addEventListener('click', openMenu);
    closeButton.addEventListener('click', closeMenu);

    menu.addEventListener('click', (event) => {
        if (!sheet.contains(event.target)) {
            closeMenu(); // tap on the dimmed area
        } else if (event.target.closest('a')) {
            returnFocus = false; // let in-page links keep their target
            closeMenu();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen()) closeMenu();
    });

    // Browsers without scroll-driven animations: fade the backdrop from script.
    if (!CSS.supports('animation-timeline: scroll()')) {
        scroller.addEventListener('scroll', () => {
            menu.style.setProperty('--menu-backdrop', scroller.scrollLeft / sheet.offsetWidth);
        });
    }

    function setLayout(wide) {
        header.classList.toggle('is-wide', wide);
        if (wide) {
            if (isOpen()) {
                returnFocus = false;
                finishClose();
            }
            menu.removeAttribute('popover');
            menu.removeAttribute('role');
            menu.removeAttribute('aria-label');
        } else if (!menu.hasAttribute('popover')) {
            menu.setAttribute('popover', 'manual');
            menu.setAttribute('role', 'dialog');
            menu.setAttribute('aria-label', 'Site menu');
        }
    }

    // Show the row inline and check whether it overflows. While collapsed, only
    // re-check when the header has grown, so shrinking doesn't thrash the layout.
    let lastWidth = 0;
    function measure() {
        const width = inner.clientWidth;
        const grew = width > lastWidth;
        lastWidth = width;
        if (!header.classList.contains('is-wide') && !grew) return;

        header.classList.add('is-wide', 'is-measuring');
        setLayout(inner.scrollWidth <= inner.clientWidth);
        requestAnimationFrame(() => header.classList.remove('is-measuring'));
    }

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(header);
    resizeObserver.observe(list);
}

/* Footer year ------------------------------------------------------------- */

document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
});
