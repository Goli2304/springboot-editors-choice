/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                theme: {
                    bg: 'var(--bg-main)',
                    text: 'var(--text-main)',
                    muted: 'var(--text-muted)',
                    border: 'var(--border-color)',
                    surface: 'var(--surface)',
                    'surface-hover': 'var(--surface-hover)',
                },
                lavender: {
                    DEFAULT: 'var(--lavender-main)',
                    light: 'var(--lavender-light)',
                    dark: 'var(--lavender-dark)',
                }
            },
            fontFamily: {
                inter: ['Inter', 'sans-serif'],
                poppins: ['Poppins', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
