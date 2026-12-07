
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import type { ComponentType } from 'react';

const pages = import.meta.glob('./Pages/**/*.tsx');

createInertiaApp({
    title: (title) => `${title} - Hotline`,

    resolve: async (name) => {
        const path = `./Pages/${name}.tsx`;
        const pageLoader = pages[path];

        if (!pageLoader) {
            throw new Error(`Page not found: ${name}`);
        }

        const module = await pageLoader() as {
            default: ComponentType<any>;
        };

        return module.default;
    },

    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },

    progress: {
        color: '#0057c6',
    },
});
