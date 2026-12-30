/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // RAVIX Restrained Obsidian Palette
        primary: '#8B5CF6',
        lavender: '#C4B5FD',
        cyan: '#22D3EE',
        pink: '#F472B6',
        dark: '#0B0B0F',
        card: '#12121A',
        surface: '#181822',
        border: '#242433',
        'text-primary': '#EDEDEF',
        'text-muted': '#8E8EA0',
        success: '#22C55E',
        error: '#EF4444',
        warning: '#F59E0B',
      },
      fontFamily: {
        brand: ['Audiowide', 'sans-serif'],
        heading: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        stat: ['Rajdhani', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-purple': 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
        'gradient-cyan': 'linear-gradient(135deg, #22D3EE 0%, #8B5CF6 100%)',
        'gradient-dark': 'linear-gradient(180deg, #0B0B0F 0%, #12121A 100%)',
      },
      boxShadow: {
        'glow-purple': '0 0 0 1px rgba(139, 92, 246, 0.35)',
        'glow-cyan': '0 0 0 1px rgba(34, 211, 238, 0.35)',
        'glow-pink': '0 0 0 1px rgba(244, 114, 182, 0.35)',
        card: '0 1px 2px rgba(0, 0, 0, 0.35)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
