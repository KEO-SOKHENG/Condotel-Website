import { useEffect, useState } from 'react';
import type { FromCanvas, LayerInfo, Selection, ToCanvas } from './canvasBridge';
import { EMPTY_DOC, normalizeDoc, type StudioDoc } from './doc';

export const isCanvasWindow = () =>
  window.parent !== window && new URLSearchParams(window.location.search).has('studio');

const post = (message: FromCanvas) => window.parent.postMessage(message, window.location.origin);

/** Turns the live page into the Studio canvas: select, inline text edit, and drag to move. */
export function useCanvas(active: boolean): StudioDoc {
  const [doc, setDoc] = useState<StudioDoc>(EMPTY_DOC);

  useEffect(() => {
    if (!active) return;
    let selected: string | null = null;
    let editor: HTMLTextAreaElement | null = null;
    let drag: { el: HTMLElement; key: string; x: number; y: number; ox: number; oy: number; moved: boolean } | null = null;
    let suppressClick = false;

    const style = document.createElement('style');
    style.textContent =
      '[data-e]{cursor:pointer}[data-e]:hover{outline:1px dashed #2563EB;outline-offset:2px}' +
      '[data-e][data-e-selected]{outline:2px solid #2563EB;outline-offset:2px}' +
      '[data-e-selected]:not([data-e-kind="section"]){cursor:move;touch-action:none}';
    document.head.appendChild(style);

    const find = (key: string) => document.querySelector<HTMLElement>(`[data-e="${key}"]`);

    const report = () => {
      const el = selected ? find(selected) : null;
      document.querySelectorAll('[data-e-selected]').forEach((n) => n !== el && n.removeAttribute('data-e-selected'));
      if (!el || !selected) {
        post({ source: 'canvas', type: 'selected', selection: null });
        return;
      }
      el.setAttribute('data-e-selected', '');
      const rect = el.getBoundingClientRect();
      const selection: Selection = {
        key: selected,
        kind: el.dataset.eKind ?? 'box',
        rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
        text: (el.textContent ?? '').trim(),
        src: el.getAttribute('src') ?? '',
        alt: el.getAttribute('alt') ?? '',
        href: el.getAttribute('href') ?? '',
      };
      post({ source: 'canvas', type: 'selected', selection });
    };

    const reportLayers = () => {
      const layers: LayerInfo[] = [...document.querySelectorAll<HTMLElement>('[data-e]')].map((el) => ({
        key: el.dataset.e!,
        kind: el.dataset.eKind ?? 'box',
        label: (el.getAttribute('alt') || el.textContent || el.dataset.e!).trim().slice(0, 48),
        section: el.closest<HTMLElement>('[data-e-kind="section"]')?.dataset.e ?? 'global',
      }));
      post({ source: 'canvas', type: 'layers', layers });
    };

    const closeEditor = (commit: boolean) => {
      if (!editor) return;
      const node = editor;
      editor = null;
      if (commit && node.value !== node.defaultValue) {
        post({ source: 'canvas', type: 'text', key: node.dataset.key!, value: node.value });
      }
      node.remove();
    };

    const openEditor = (el: HTMLElement) => {
      closeEditor(true);
      const rect = el.getBoundingClientRect();
      const css = getComputedStyle(el);
      const area = document.createElement('textarea');
      area.dataset.key = el.dataset.e;
      area.defaultValue = (el.textContent ?? '').trim();
      area.maxLength = 2000;
      Object.assign(area.style, {
        position: 'fixed',
        top: `${rect.top}px`,
        left: `${rect.left}px`,
        width: `${Math.max(rect.width, 220)}px`,
        height: `${Math.max(rect.height, 44)}px`,
        zIndex: '999',
        padding: '2px',
        border: '2px solid #2563EB',
        background: '#fff',
        color: '#0F172A',
        font: css.font,
        textAlign: css.textAlign,
      });
      area.addEventListener('blur', () => closeEditor(true));
      area.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Escape') closeEditor(false);
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          closeEditor(true);
        }
      });
      editor = area;
      document.body.appendChild(area);
      area.focus();
      area.select();
    };

    const editable = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>('[data-e]') : null;

    // Capture phase: the canvas never follows links, opens modals or submits forms.
    const onClick = (e: MouseEvent) => {
      if (e.target === editor) return;
      e.preventDefault();
      e.stopPropagation();
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      selected = editable(e.target)?.dataset.e ?? null;
      report();
    };
    const onDoubleClick = (e: MouseEvent) => {
      if (e.target === editor) return;
      e.preventDefault();
      e.stopPropagation();
      const el = editable(e.target);
      if (el && (el.dataset.eKind === 'text' || el.dataset.eKind === 'link')) openEditor(el);
    };
    const onPointerDown = (e: PointerEvent) => {
      suppressClick = false;
      const el = selected ? find(selected) : null;
      if (!el || el.dataset.eKind === 'section' || !el.contains(e.target as Node) || editor) return;
      const current = getComputedStyle(el).translate;
      const [ox = 0, oy = 0] = (current === 'none' ? '' : current).split(' ').map((v) => parseFloat(v) || 0);
      drag = { el, key: selected!, x: e.clientX, y: e.clientY, ox, oy, moved: false };
      e.preventDefault();
    };
    const offset = (e: PointerEvent) =>
      `${Math.round(drag!.ox + e.clientX - drag!.x)}px ${Math.round(drag!.oy + e.clientY - drag!.y)}px`;
    const onPointerMove = (e: PointerEvent) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
      drag.moved = true;
      drag.el.style.setProperty('translate', offset(e), 'important');
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!drag) return;
      if (drag.moved) {
        suppressClick = true;
        post({ source: 'canvas', type: 'move', key: drag.key, translate: offset(e) });
        drag.el.style.removeProperty('translate');
      }
      drag = null;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (editor || !(e.ctrlKey || e.metaKey) || (key !== 'z' && key !== 'y')) return;
      e.preventDefault();
      post({ source: 'canvas', type: 'shortcut', action: key === 'y' || e.shiftKey ? 'redo' : 'undo' });
    };
    const onSubmit = (e: Event) => e.preventDefault();

    const onMessage = (e: MessageEvent<ToCanvas>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.source !== 'studio') return;
      if (e.data.type === 'doc') {
        setDoc(normalizeDoc(e.data.doc));
        window.setTimeout(() => {
          reportLayers();
          report();
        }, 60);
      } else {
        selected = e.data.key;
        if (selected) find(selected)?.scrollIntoView({ block: 'center' });
        window.setTimeout(report, 60);
      }
    };

    const listeners: Array<[string, EventListener]> = [
      ['click', onClick as EventListener],
      ['dblclick', onDoubleClick as EventListener],
      ['pointerdown', onPointerDown as EventListener],
      ['pointermove', onPointerMove as EventListener],
      ['pointerup', onPointerUp as EventListener],
      ['keydown', onKeyDown as EventListener],
      ['submit', onSubmit],
    ];
    listeners.forEach(([type, fn]) => document.addEventListener(type, fn, true));
    window.addEventListener('scroll', report, { passive: true });
    window.addEventListener('message', onMessage);
    post({ source: 'canvas', type: 'ready' });

    return () => {
      listeners.forEach(([type, fn]) => document.removeEventListener(type, fn, true));
      window.removeEventListener('scroll', report);
      window.removeEventListener('message', onMessage);
      closeEditor(false);
      style.remove();
    };
  }, [active]);

  return doc;
}
