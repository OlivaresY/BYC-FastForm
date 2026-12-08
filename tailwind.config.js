/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/features/**/*.{js,jsx,ts,tsx}',
    './src/shared/**/*.{js,jsx,ts,tsx}',
    './.storybook/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],

  theme: {
    extend: {
      colors: {
        // Corporate Color Palette & Tokens
        'primary-dark': '#222222',
        'brand-dark': '#222222',
        'brand-red': '#B91C1C',
        background: '#F7F7F6',
        'brand-bg': '#F7F7F6',
        'brand-beige': '#DEE8E0',
        'brand-green': '#3A5C45',
        'brand-taupe': '#CCC7BD',
        'text-primary': '#111111',
        'text-secondary': '#5A6B80',
        success: '#10B981',
        surface: '#FFFFFF',
        'border-base': '#A39F97',
        'border-subtle': '#D8D3C8',
        // DossierCard Figma Surface Tokens
        'dossier-inner-bg': '#F9F9F8',
        'dossier-inner-border': '#EFEFEC',
        'dossier-outer-bg': '#E9E9E6',
        'dossier-outer-border': '#DFDFDC',
        // DossierCard 4-State Status Tokens
        'dossier-approved-btn-bg': '#E6F4EA',
        'dossier-approved-btn-border': '#A7D7B8',
        'dossier-approved-btn-text': '#2E6B47',
        'dossier-approved-pill-bg': '#DEE8E0',
        'dossier-approved-state': '#2E6B47',
        'dossier-draft-btn-bg': '#EFEFED',
        'dossier-draft-btn-border': '#D5D5D0',
        'dossier-draft-btn-text': '#8C949E',
        'dossier-draft-pill-bg': '#DDE1E4',
        'dossier-draft-state': '#5A6B80',
        'dossier-pending-pill-bg': '#FBEBC8',
        'dossier-pending-state': '#B45309',
        'dossier-rejected-btn-bg': '#FDF2F2',
        'dossier-rejected-btn-border': '#F2B8B8',
        'dossier-rejected-btn-text': '#B91C1C',
        'dossier-rejected-pill-bg': '#F9DFDF',
        'dossier-rejected-state': '#B91C1C',
        // Notification Surface Tokens
        'notification-unread-bg': '#FFF8F8',
        // Status Pill Tokens
        'status-approved-bg': '#DCFCE7',
        'status-approved-border': '#86EFAC',
        'status-approved-text': '#054F31',
        'status-pending-bg': '#FEF3C7',
        'status-pending-border': '#FCD34D',
        'status-pending-text': '#92400E',
        'status-rejected-bg': '#FEE2E2',
        'status-rejected-border': '#FCA5A5',
        'status-rejected-text': '#B91C1C',
      },
    },
  },
  plugins: [],
};
