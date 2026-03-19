/**
 * Reusable Framer Motion Variants
 * 
 * Clean, modern, subtle, professional animations (Apple/Stripe style).
 * Optimized for 60fps, utilizing GPU-accelerated properties (opacity, transform).
 */

// 1. Page Transitions (Smooth fade & slight slide)
export const pageTransitionVariants = {
    initial: {
        opacity: 0,
        y: 10,
    },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.4,
            ease: [0.25, 0.1, 0.25, 1], // ease-out-cubic
            when: "beforeChildren",
            staggerChildren: 0.1,
        },
    },
    exit: {
        opacity: 0,
        y: -10,
        transition: {
            duration: 0.3,
            ease: [0.25, 0.1, 0.25, 1],
        },
    },
};

// 2. Navbar Slide Down
export const navbarSlideDown = {
    initial: {
        opacity: 0,
        y: -20,
    },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.6,
            ease: [0.22, 1, 0.36, 1], // easeOutQuint for snappy arrival
        },
    },
};

// 3. Mobile Menu / Dropdown (Smooth staggered slide-in)
export const dropdownVariants = {
    initial: {
        opacity: 0,
        y: 10,
        scale: 0.95,
    },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.2,
            ease: [0.25, 0.1, 0.25, 1],
        }
    },
    exit: {
        opacity: 0,
        y: 10,
        scale: 0.95,
        transition: {
            duration: 0.15,
            ease: [0.25, 0.1, 0.25, 1],
        }
    }
};

export const mobileMenuVariants = {
    initial: {
        opacity: 0,
        x: '100%',
    },
    animate: {
        opacity: 1,
        x: 0,
        transition: {
            type: 'spring',
            damping: 25,
            stiffness: 200,
        }
    },
    exit: {
        opacity: 0,
        x: '100%',
        transition: {
            type: 'spring',
            damping: 25,
            stiffness: 200,
        }
    }
};

export const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

// 4. Portfolio Stagger & Shared Layout
export const portfolioStagger = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
            delayChildren: 0.1
        }
    }
}

export const portfolioItem = {
    hidden: { opacity: 0, y: 20 },
    show: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1]
        }
    }
}

// 4. Global Card/List Stagger (Fade + Slide Up)
export const cardVariants = {
    initial: {
        opacity: 0,
        y: 30
    },
    animate: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1], // Smooth ease-out
        }
    },
};

// 5. Buttons (Microinteractions)
export const buttonInteraction = {
    hover: {
        scale: 1.03,
        transition: { duration: 0.2, ease: "easeOut" }
    },
    tap: {
        scale: 0.97,
        transition: { duration: 0.1, ease: "easeIn" }
    }
};

// 6. Navigation Link Underline 
export const navLinkHover = {
    hover: {
        scale: 1.05,
        transition: { duration: 0.2, ease: "easeOut" }
    },
    tap: {
        scale: 0.95,
        transition: { duration: 0.1, ease: "easeIn" }
    }
};
