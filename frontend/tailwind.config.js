/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',

  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],

  theme: {
    extend: {
      colors: {
        /*
        |--------------------------------------------------------------------------
        | Existing Brand Colors
        |--------------------------------------------------------------------------
        */
        primary: {
          50: '#f0f4ff',
          100: '#dbe4ff',
          200: '#bcd0ff',
          300: '#8db1ff',
          400: '#5688ff',
          500: '#3665f3',
          600: '#2347e8',
          700: '#1c37d4',
          800: '#1e30ac',
          900: '#1e2f88',
          950: '#171d54',
        },

        accent: {
          purple: '#8b5cf6',
          pink: '#ec4899',
          orange: '#f97316',
          emerald: '#10b981',
          cyan: '#06b6d4',
        },

        /*
        |--------------------------------------------------------------------------
        | Theme Tokens
        |--------------------------------------------------------------------------
        | These automatically change according to light/dark mode.
        |--------------------------------------------------------------------------
        */
        theme: {
          bg: 'var(--background)',
          surface: 'var(--surface)',
          'surface-secondary': 'var(--surface-secondary)',
          'surface-tertiary': 'var(--surface-tertiary)',

          card: 'var(--card-bg)',
          'card-hover': 'var(--card-hover)',

          border: 'var(--border)',
          'border-strong': 'var(--border-strong)',

          text: 'var(--text-primary)',
          'text-secondary': 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          subtle: 'var(--text-subtle)',

          accent: 'var(--accent)',
          'accent-hover': 'var(--accent-hover)',
          'accent-soft': 'var(--accent-soft)',

          sidebar: 'var(--sidebar-bg)',
          'sidebar-hover': 'var(--sidebar-hover)',
          'sidebar-active': 'var(--sidebar-active)',

          input: 'var(--input-bg)',
        },
      },

      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },

      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in-down': 'fadeInDown 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-left': 'slideInLeft 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'bounce-in': 'bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        shimmer: 'shimmer 3s linear infinite',
        'gradient-x': 'gradient-x 15s ease infinite',
        'gradient-y': 'gradient-y 15s ease infinite',
        blob: 'blob 7s infinite',
        'spin-slow': 'spin 8s linear infinite',
      },

      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },

        fadeInUp: {
          '0%': {
            transform: 'translateY(30px)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },

        fadeInDown: {
          '0%': {
            transform: 'translateY(-30px)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },

        slideInRight: {
          '0%': {
            transform: 'translateX(50px)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateX(0)',
            opacity: '1',
          },
        },

        slideInLeft: {
          '0%': {
            transform: 'translateX(-50px)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateX(0)',
            opacity: '1',
          },
        },

        scaleIn: {
          '0%': {
            transform: 'scale(0.9)',
            opacity: '0',
          },
          '100%': {
            transform: 'scale(1)',
            opacity: '1',
          },
        },

        bounceIn: {
          '0%': {
            transform: 'scale(0.3)',
            opacity: '0',
          },
          '50%': {
            transform: 'scale(1.05)',
          },
          '70%': {
            transform: 'scale(0.9)',
          },
          '100%': {
            transform: 'scale(1)',
            opacity: '1',
          },
        },

        float: {
          '0%, 100%': {
            transform: 'translateY(0) translateX(0)',
          },
          '50%': {
            transform: 'translateY(-20px) translateX(10px)',
          },
        },

        pulseGlow: {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(54, 101, 243, 0.5)',
          },
          '50%': {
            boxShadow: '0 0 40px rgba(54, 101, 243, 0.8)',
          },
        },

        shimmer: {
          '0%': {
            backgroundPosition: '-200% 0',
          },
          '100%': {
            backgroundPosition: '200% 0',
          },
        },

        'gradient-x': {
          '0%, 100%': {
            backgroundPosition: '0% 50%',
          },
          '50%': {
            backgroundPosition: '100% 50%',
          },
        },

        'gradient-y': {
          '0%, 100%': {
            backgroundPosition: '50% 0%',
          },
          '50%': {
            backgroundPosition: '50% 100%',
          },
        },

        blob: {
          '0%, 100%': {
            transform: 'translate(0px, 0px) scale(1)',
          },
          '33%': {
            transform: 'translate(30px, -50px) scale(1.1)',
          },
          '66%': {
            transform: 'translate(-20px, 20px) scale(0.9)',
          },
        },
      },

      backgroundImage: {
        'gradient-radial':
          'radial-gradient(var(--tw-gradient-stops))',

        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',

        'mesh-1':
          'radial-gradient(at 40% 20%, hsla(228,100%,74%,1) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(189,100%,56%,1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(355,100%,93%,1) 0px, transparent 50%)',
      },

      boxShadow: {
        soft:
          '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',

        card:
          '0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03)',

        'card-hover':
          '0 20px 40px -10px rgba(0, 0, 0, 0.1)',

        'glow-blue':
          '0 0 30px rgba(59, 130, 246, 0.5)',

        'glow-purple':
          '0 0 30px rgba(139, 92, 246, 0.5)',

        'glow-pink':
          '0 0 30px rgba(236, 72, 153, 0.5)',

        'inner-glow':
          'inset 0 0 20px rgba(255, 255, 255, 0.1)',
      },

      backdropBlur: {
        xs: '2px',
      },
    },
  },

  plugins: [],
};