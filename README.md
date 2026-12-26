<div align="center">

# Column Flow

**One file, continuous columns.**

<img src="docs/demo.gif" width="100%" alt="Column Flow demo in VS Code">

![VS Code 1.80+](https://img.shields.io/badge/VS%20Code-1.80%2B-007ACC)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

</div>

## Why
A normal split opens the same lines twice. Column Flow makes each pane continue where the previous one ends, like newspaper columns.

## Features
- Continuous reading across split editors
- Follows scrolling and zoom changes
- Works with two or more columns
- Adjustable overlap between columns

## Install
Search for **Column Flow** in the Extensions view (`Ctrl+Shift+X`), or run:

`code --install-extension ibrahimjarallah.column-flow`

## Usage
1. Open a file longer than one screen.
2. Press `Ctrl+Shift+P` and run **Toggle Column Flow**.
3. Run it again to stop.

## Add or remove columns
Run **Column Flow: addColumn** or **Column Flow: removeColumn** from the Command Palette, or add shortcuts to `keybindings.json`:

```json
{ "key": "ctrl+alt+j", "command": "columnFlow.addColumn", "when": "editorTextFocus" },
{ "key": "ctrl+alt+k", "command": "columnFlow.removeColumn", "when": "editorTextFocus" }
```

## Folding with VSCodeVim
Add to `settings.json` so folds apply to every column:

```json
"vim.normalModeKeyBindingsNonRecursive": [
  { "before": ["z", "M"], "commands": ["columnFlow.foldAll"] },
  { "before": ["z", "R"], "commands": ["columnFlow.unfoldAll"] },
  { "before": ["z", "a"], "commands": ["columnFlow.toggleFold"] },
  { "before": ["z", "c"], "commands": ["columnFlow.fold"] },
  { "before": ["z", "o"], "commands": ["columnFlow.unfold"] }
]
```

## Settings
| Setting | Default | Description |
|---|---|---|
| `columnFlow.overlap` | `2` | Lines repeated at each column break |

## Troubleshooting
| Problem | Fix |
|---|---|
| Panes drift | Turn off **Locked Scrolling** |
| Lines hidden at the top | Set `editor.stickyScroll.enabled` to `false` |
| Panes jitter | Set `editor.smoothScrolling` to `false` |

## Contributing
Bug reports and pull requests are welcome in [Issues](https://github.com/ibrahimjarallah/column-flow/issues).

## License
[MIT](LICENSE) © 2026 [Ibrahim Jarallah](https://github.com/ibrahimjarallah)
