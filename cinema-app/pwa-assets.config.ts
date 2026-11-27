import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Genera favicon, icone PWA (64/192/512, maskable) e apple-touch-icon da public/logo.svg.
// Eseguire con `npm run generate:icons` dopo aver modificato il logo; i PNG generati sono versionati.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#0b0b10' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#0b0b10' } },
  },
  images: ['public/logo.svg'],
});
