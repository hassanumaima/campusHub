// The one place for animation settings, so everything on the site moves the same way.
// Usage: <m.ul {...staggerInView}> with <m.li variants={fadeUp}> inside.

// Fast at the start and soft at the end.
const ease = [0.22, 1, 0.36, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
};

// The parent of fadeUp children: it starts them one after another.
const staggerChildren = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

// Plays as soon as the element appears.
export const staggerOnLoad = { variants: staggerChildren, initial: 'hidden', animate: 'visible' };

// Plays once, when the element is scrolled into view.
const inView = { initial: 'hidden', whileInView: 'visible', viewport: { once: true, margin: '0px 0px -60px' } };
export const staggerInView = { variants: staggerChildren, ...inView };
export const revealInView = { variants: fadeUp, ...inView };

// A quick fade for each new page. The old page is not faded out, so clicks never wait.
export const pageEnter = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.2, ease },
};

// For the marker that slides between tabs and navbar links.
export const slide = { type: 'spring', stiffness: 500, damping: 40 };
