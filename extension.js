const vscode = require('vscode');

// Lines repeated at each column break (setting: columnFlow.overlap)
const overlap = () => vscode.workspace.getConfiguration('columnFlow').get('overlap', 2);

function activate(context) {
  let enabled = false;
  const ignoreUntil = new WeakMap(); // panes we have just moved ourselves
  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
  status.text = 'Column Flow';

  const panesOf = (doc) => vscode.window.visibleTextEditors
    .filter((e) => e.viewColumn !== undefined && e.document === doc)
    .sort((a, b) => a.viewColumn - b.viewColumn);

  const top = (e) => e.visibleRanges[0].start.line;
  const bottom = (e) => e.visibleRanges[e.visibleRanges.length - 1].end.line;
  const step = (e) => Math.max(1, bottom(e) - top(e) + 1 - overlap());

  function moveTo(editor, line) {
    const target = Math.min(line, editor.document.lineCount - 1);
    if (top(editor) === target) return;
    ignoreUntil.set(editor, Date.now() + 150);
    editor.revealRange(new vscode.Range(target, 0, target, 0),
      vscode.TextEditorRevealType.AtTop);
  }

  function align(source) {
    const panes = panesOf(source.document);
    if (panes.length < 2 || panes.some((p) => !p.visibleRanges.length)) return;

    // The focused pane leads; otherwise the leftmost one does.
    const lead = source === vscode.window.activeTextEditor ? source : panes[0];

    // Work back to where the first column must start, then flow forward.
    let line = top(lead);
    for (let i = 0; i < panes.indexOf(lead); i++) line -= step(panes[i]);
    line = Math.max(0, line);

    for (const pane of panes) {
      moveTo(pane, line);
      line += step(pane);
    }
  }

  context.subscriptions.push(
    status,
    vscode.window.onDidChangeTextEditorVisibleRanges(({ textEditor }) => {
      if (!enabled || Date.now() < (ignoreUntil.get(textEditor) || 0)) return;
      align(textEditor);
    }),
    vscode.commands.registerCommand('columnFlow.toggle', async () => {
      if (enabled) {
        enabled = false;
        status.hide();
        return;
      }
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      if (panesOf(editor.document).length < 2) {
        await vscode.commands.executeCommand('workbench.action.splitEditorRight');
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      enabled = true;
      status.show();
      const panes = panesOf(editor.document);
      if (panes.length) align(panes[0]);
    })
  );
}

module.exports = { activate };
