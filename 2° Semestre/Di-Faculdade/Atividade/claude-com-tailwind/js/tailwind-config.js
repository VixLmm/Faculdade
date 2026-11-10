/*
 * Configuração do Tailwind (Play CDN v3).
 * Este arquivo precisa ser carregado logo DEPOIS do script do CDN e SEM defer,
 * para que a configuração exista antes do Tailwind gerar as classes.
 *
 * Regras de convivência com o Bootstrap:
 * - prefix 'tw-': nenhuma classe do Tailwind colide com as do Bootstrap (ex.: p-3 x tw-p-3).
 * - preflight desligado: quem faz o reset base é o Reboot do Bootstrap.
 *   Atenção: sem o preflight, bordas precisam de tw-border-solid para aparecer.
 */
tailwind.config = {
  prefix: 'tw-',
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        aurora: {
          50: '#FFF1F6',
          100: '#FFE0EC',
          200: '#FFC2D9',
          300: '#FF94BC',
          600: '#C2185B',
          700: '#9C1149',
          800: '#6E0C36',
          900: '#3B0A2A'
        },
        sunset: {
          100: '#FFE8DF',
          300: '#FFB199',
          400: '#FF8A65',
          700: '#C2410C'
        },
        mint: {
          100: '#CCFBF1',
          300: '#5EEAD4',
          700: '#0F766E'
        }
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 18px 40px -16px rgba(194, 24, 91, 0.55)',
        soft: '0 20px 45px -25px rgba(59, 10, 42, 0.35)'
      }
    }
  }
};
