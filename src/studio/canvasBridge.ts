/** Messages between the Studio (parent window) and the canvas (same-origin iframe). */
import type { StudioDoc } from './doc';

export interface LayerInfo {
  key: string;
  kind: string;
  label: string;
  section: string;
}

export interface Selection {
  key: string;
  kind: string;
  rect: { top: number; left: number; width: number; height: number };
  text: string;
  src: string;
  alt: string;
  href: string;
}

export type ToCanvas =
  | { source: 'studio'; type: 'doc'; doc: StudioDoc }
  | { source: 'studio'; type: 'select'; key: string | null };

export type FromCanvas =
  | { source: 'canvas'; type: 'ready' }
  | { source: 'canvas'; type: 'layers'; layers: LayerInfo[] }
  | { source: 'canvas'; type: 'selected'; selection: Selection | null }
  | { source: 'canvas'; type: 'text'; key: string; value: string }
  | { source: 'canvas'; type: 'move'; key: string; translate: string }
  | { source: 'canvas'; type: 'shortcut'; action: 'undo' | 'redo' };
