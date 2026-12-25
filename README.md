# Column Flow

Read one file as continuous columns: the right editor picks up where the left one ends, and follows as you scroll or zoom.

## Use
1. Open a file.
2. Run **Toggle Column Flow** from the Command Palette.
3. Run it again to stop.

## Settings
- `columnFlow.overlap`: lines repeated at each column break (default 2).

## Tips
- Turn off **Locked Scrolling** while Column Flow is on.
- Disable `editor.stickyScroll.enabled` so no lines are hidden at the top of a column.
- Code folding in one column only may disturb the continuity.
