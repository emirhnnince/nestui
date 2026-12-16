# nestui

Yazılımcılar için sıfır bağımlılıklı, açık kaynaklı özel SVG ikon ve geliştirici emoji kütüphanesi.

## Kurulum

```bash
npm install nestui
```

## CLI Kullanımı

```bash
npx nestui list
npx nestui add terminal --dir src/components/icons
```

## React Kullanımı

```tsx
import { NestGlyph } from 'nestui';

export function App() {
  return <NestGlyph name="terminal" size={24} />;
}
```
