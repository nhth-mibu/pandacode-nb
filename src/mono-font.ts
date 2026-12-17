const preferenceKey = 'pandacode.monoFont';
const fontFamilies = [
  'JetBrainsMono Nerd Font',
  'JetBrainsMono Nerd Font Mono',
  'JetBrains Mono',
  'Cascadia Mono',
  'Consolas',
  'Fira Code',
  'Menlo',
];

export const MONO_FONT_CHANGE = 'pandacode-mono-font-change';

let family = '';
function applyMonoFont(value: string | null): void {
  const next = fontFamilies.find(font => font === value) ?? '';
  if (next === family) return;
  family = next;
  const { dataset } = document.documentElement;
  if (family) dataset.monoFont = family;
  else delete dataset.monoFont;
  window.dispatchEvent(new Event(MONO_FONT_CHANGE));
}

try { applyMonoFont(localStorage.getItem(preferenceKey)); } catch { /* Use the system font. */ }
window.addEventListener('storage', event => {
  if (event.storageArea === localStorage && (event.key === preferenceKey || event.key === null)) {
    applyMonoFont(event.newValue);
  }
});

export function monoFontControl(): string {
  const options = ['', ...fontFamilies].map(font =>
    `<option value="${font}"${font === family ? ' selected' : ''}>${font || 'System default'}</option>`,
  );
  return `<select id="mono-font" class="settings-select" aria-label="Monospace font">${options.join('')}</select>`;
}

export function mountMonoFontControl(select: HTMLSelectElement): () => void {
  const sync = () => { select.value = family; };
  sync();
  select.addEventListener('change', () => {
    applyMonoFont(select.value);
    try {
      if (family) localStorage.setItem(preferenceKey, family);
      else localStorage.removeItem(preferenceKey);
    } catch { /* Keep the choice for this session. */ }
  });
  window.addEventListener(MONO_FONT_CHANGE, sync);
  return () => window.removeEventListener(MONO_FONT_CHANGE, sync);
}
