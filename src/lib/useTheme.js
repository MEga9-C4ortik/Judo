import { useState } from 'react';

const THEME_COLORS = {
    light: '#f5f0e8',
    dark: '#151210',
};

function syncThemeMeta(theme) {
    if (typeof document === 'undefined') return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && THEME_COLORS[theme]) {
        meta.setAttribute('content', THEME_COLORS[theme]);
    }
}

export function useTheme() {
    const [theme, setTheme] = useState(() => {
        if (typeof document === 'undefined') return 'light';
        return document.documentElement.dataset.theme || 'light';
    });

    function toggle() {
        const next = theme === 'dark' ? 'light' : 'dark';

        if (typeof document !== 'undefined') {
            document.documentElement.dataset.theme = next;
            syncThemeMeta(next);
        }

        try {
            localStorage.setItem('theme', next);
        } catch (e) {
            console.warn('Could not save theme', e);
        }

        setTheme(next);
    }

    return [theme, toggle];
}