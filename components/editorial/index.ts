/**
 * Editorial primitives — the layout vocabulary of the storefront.
 *
 * Sections compose these; sections never contain layout mathematics of their
 * own. A section reaching for a raw grid definition or a hand-rolled scrim is a
 * refactor signal, not a shortcut.
 */
export { Band } from "./band";
export { MediaFrame } from "./media-frame";
export { Rail, RailItem } from "./rail";
export { Rows } from "./rows";
export { Rule } from "./rule";
export { Tile } from "./tile";
export { Zone } from "./zone";
