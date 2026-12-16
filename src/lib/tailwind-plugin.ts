/** Zero-dependency Tailwind CSS plugin snippet for NestUI CSS mask icons. */

export const TAILWIND_PLUGIN_SNIPPET = `// tailwind.config.ts
import plugin from 'tailwindcss/plugin';

export const nestuiPlugin = plugin(({ matchUtilities }) => {
  matchUtilities({
    nest: (value) => ({
      display: 'inline-block',
      width: '1.25em',
      height: '1.25em',
      backgroundColor: 'currentColor',
      maskImage: \`url("https://nestui.emirhnnince.dev/api/svg/\${value}")\`,
      maskRepeat: 'no-repeat',
      maskPosition: 'center',
      maskSize: 'contain',
    }),
  });
});

// Kullanım: <span class="nest-[terminal] text-sky-400" />`;
