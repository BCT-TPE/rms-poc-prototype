# Tree

A hierarchy tree (`rms-tree`) for Department › Class › Subclass.

- Rows are 36px buttons (`rms-tree-row`): chevron, name, number on the right in `rms-mono`. Children indent 20px per level.
- The chevron turns 90° when the node is open. Leaves get a 16px spacer so names line up.
- The selected node uses `color-accent-tint` with `aria-current="true"`. Clicking a node selects it and opens it; clicking the selected node again closes it.
- Search by number (starts with) or name (contains). Matches keep their parents visible and all nodes open.
