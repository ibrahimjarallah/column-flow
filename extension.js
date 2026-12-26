const vscode = require('vscode');

// Lines repeated at each column break (setting: columnFlow.overlap)
const overlap = () => vscode.workspace.getConfiguration('columnFlow').get('overlap', 2);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Fold commands that act on every column: our name -> built-in command
const FOLDS = {
  'columnFlow.foldAll': 'editor.foldAll',
  'columnFlow.unfoldAll': 'editor.unfoldAll',
  'columnFlow.toggleFold': 'editor.toggleFold',
  'columnFlow.fold': 'editor.fold',
  'columnFlow.unfold': 'editor.unfold'
};

function activate(context) {
  let enabled = false;
  let busy = false;
  const ignoreUntil = new WeakMap(); // panes we have just moved ourselves
  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right);
  status.text = 'Column Flow';

  const panesOf = (doc) => vscode.window.visibleTextEditors
    .filter((e) => e.viewColumn !== undefined && e.document === doc)
    .sort((a, b) => a.viewColumn - b.viewColumn);

  const top = (e) => e.visibleRanges[0].start.line;

  // Line numbers actually on screen (folded lines are left out)
  const shown = (e) => e.visibleRanges.flatMap((r) =>
    Array.from({ length: r.end.line - r.start.line + 1 }, (_, i) => r.start.line + i));

  // Distance from this column's first line to the next column's first line
  function step(e) {
    const lines = shown(e);
    const after = lines[lines.length - 1] + 1;
    const next = overlap() ? lines[Math.max(1, lines.length - overlap())] : after;
    return Math.max(1, (next ?? after) - lines[0]);
  }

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

  // Two passes: the second one uses the views as they are after the first
  async function settle(doc) {
    for (let pass = 0; pass < 2; pass++) {
      await sleep(150);
      const panes = panesOf(doc);
      if (panes.length) align(panes[0]);
    }
  }

  function setEnabled(on) {
    enabled = on;
    if (on) status.show(); else status.hide();
  }

  // change = +1 adds a column on the right, -1 closes the rightmost one
  async function changeColumns(change) {
    const source = vscode.window.activeTextEditor;
    if (!source || busy) return;
    const doc = source.document;
    const panes = panesOf(doc);
    if (!panes.length) return;
    const last = panes[panes.length - 1];

    if (change < 0 && panes.length < 2) return;
    if (change > 0 && enabled && last.visibleRanges.length &&
        last.visibleRanges[last.visibleRanges.length - 1].end.line >= doc.lineCount - 1) {
      vscode.window.setStatusBarMessage('Column Flow: end of file already visible', 3000);
      return;
    }

    const firstTop = top(panes[0]);
    let focus = source.viewColumn;
    busy = true;
    try {
      await vscode.window.showTextDocument(doc, { viewColumn: last.viewColumn });
      if (change > 0) {
        await vscode.commands.executeCommand('workbench.action.splitEditorRight');
      } else {
        await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
        if (focus === last.viewColumn) focus = panes[panes.length - 2].viewColumn;
      }
      await vscode.commands.executeCommand('workbench.action.evenEditorWidths');
      await vscode.window.showTextDocument(doc, { viewColumn: focus });
      await sleep(150);
      const now = panesOf(doc);
      setEnabled(now.length > 1);
      if (now.length) moveTo(now[0], firstTop);
      await settle(doc);
    } finally {
      busy = false;
    }
  }

  async function foldEverywhere(command) {
    const source = vscode.window.activeTextEditor;
    if (!source) return;
    const doc = source.document;
    const panes = enabled ? panesOf(doc) : [];
    // Column Flow off: behave exactly like the normal fold command
    if (panes.length < 2 || busy) return vscode.commands.executeCommand(command);

    const { selection, viewColumn } = source;
    const firstTop = top(panes[0]);
    busy = true;
    try {
      for (const pane of panes) {
        await vscode.window.showTextDocument(doc, { viewColumn: pane.viewColumn, selection });
        await vscode.commands.executeCommand(command);
      }
      await vscode.window.showTextDocument(doc, { viewColumn });
      await sleep(100);
      moveTo(panesOf(doc)[0], firstTop);
      await settle(doc);
    } finally {
      busy = false;
    }
  }

  for (const [name, command] of Object.entries(FOLDS)) {
    context.subscriptions.push(
      vscode.commands.registerCommand(name, () => foldEverywhere(command)));
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('columnFlow.addColumn', () => changeColumns(1)),
    vscode.commands.registerCommand('columnFlow.removeColumn', () => changeColumns(-1)),
    status,
    vscode.window.onDidChangeTextEditorVisibleRanges(({ textEditor }) => {
      if (!enabled || busy || Date.now() < (ignoreUntil.get(textEditor) || 0)) return;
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
        await sleep(250);
      }
      enabled = true;
      status.show();
      const panes = panesOf(editor.document);
      if (panes.length) align(panes[0]);
    })
  );
}

module.exports = { activate };
