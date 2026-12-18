import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';

function safeWindowFetchPatch(): Plugin {
	return {
		name: 'safe-window-fetch-patch',
		enforce: 'pre',
		transform(code, id) {
			const cleanId = id.split('?')[0].replace(/\\/g, '/');
			if (!cleanId.endsWith('/@sveltejs/kit/src/runtime/client/fetcher.js')) {
				return null;
			}
			if (!/\bwindow\.fetch\s*=(?!=)/.test(code)) {
				return null;
			}
			const helper = `const __safe_fetch_target = { set fetch(fn) { try { window.fetch = fn; } catch {} } };\n`;
			return {
				code: helper + code.replace(/\bwindow\.fetch\s*=(?!=)/g, '__safe_fetch_target.fetch ='),
				map: null
			};
		}
	};
}

export default defineConfig({
	plugins: [safeWindowFetchPatch(), tailwindcss(), sveltekit()],
	server: {
		watch: {
			ignored: ['**/.svelte-kit/generated/shared/error-template.js']
		}
	}
});
