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
Download the `.vsix` from [Releases](https://github.com/ibrahimjarallah/column-flow/releases), then run:

```bash
code --install-extension column-flow-0.1.0.vsix
```

## Usage
1. Open a file longer than one screen.
2. Press `Ctrl+Shift+P` and run **Toggle Column Flow**.
3. Run it again to stop.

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
