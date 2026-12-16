const vscode = require('vscode');

const MANIFEST_URL = 'https://nestui.emirhnnince.dev/api/manifest.json';

function activate(context) {
  const disposable = vscode.commands.registerCommand('nestui.insertGlyph', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showWarningMessage('Önce bir dosya açın.');
      return;
    }

    try {
      const res = await fetch(MANIFEST_URL);
      const data = await res.json();
      const glyphs = data.glyphs || [];

      const picked = await vscode.window.showQuickPick(
        glyphs.map((g) => ({
          label: g.name,
          description: `${g.shortcode} · ${g.category}`,
          detail: g.description,
          glyph: g,
        })),
        { placeHolder: 'NestUI ikon veya dev emojisi ara...' }
      );

      if (!picked) return;

      const format = await vscode.window.showQuickPick(
        [
          { label: 'Ham SVG', value: 'svg' },
          { label: 'React JSX (<NestGlyph />)', value: 'react' },
          { label: 'Shortcode', value: 'shortcode' },
        ],
        { placeHolder: 'Ekleme formatını seçin' }
      );

      if (!format) return;

      let output = picked.glyph.shortcode;
      if (format.value === 'react') {
        output = `<NestGlyph name="${picked.glyph.id}" size={24} />`;
      } else if (format.value === 'svg') {
        const svgRes = await fetch(picked.glyph.svgUrl);
        output = await svgRes.text();
      }

      await editor.edit((editBuilder) => {
        editBuilder.insert(editor.selection.active, output);
      });
    } catch (err) {
      vscode.window.showErrorMessage(`NestUI hatası: ${err.message}`);
    }
  });

  context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };
