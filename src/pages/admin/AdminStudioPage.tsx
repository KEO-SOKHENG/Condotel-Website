import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  Eye,
  EyeOff,
  GripVertical,
  History,
  Layers,
  Minus,
  Monitor,
  Plus,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Undo2,
  X,
} from 'lucide-react';
import type { FromCanvas, LayerInfo, Selection, ToCanvas } from '../../studio/canvasBridge';
import {
  EMPTY_DOC,
  SECTIONS,
  isSafeStyleValue,
  isSafeUrl,
  orderedSections,
  type Breakpoint,
  type NodeOverride,
  type StudioDoc,
  type StyleProp,
} from '../../studio/doc';
import { verifyAdminSession } from '../../services/api';
import { StudioError, studioApi, type StudioVersion } from '../../services/studioService';

const DEVICE_WIDTH: Record<Breakpoint, number> = { desktop: 1280, tablet: 820, mobile: 390 };
const DEVICES = [
  { bp: 'desktop' as const, icon: Monitor },
  { bp: 'tablet' as const, icon: Tablet },
  { bp: 'mobile' as const, icon: Smartphone },
];

const STYLE_FIELDS: Array<{ prop: StyleProp; label: string; placeholder: string }> = [
  { prop: 'fontSize', label: 'Font size', placeholder: '24px' },
  { prop: 'fontWeight', label: 'Weight', placeholder: '600' },
  { prop: 'lineHeight', label: 'Line height', placeholder: '1.3' },
  { prop: 'letterSpacing', label: 'Letter spacing', placeholder: '-0.02em' },
  { prop: 'padding', label: 'Padding', placeholder: '12px 24px' },
  { prop: 'margin', label: 'Margin', placeholder: '0 0 16px' },
  { prop: 'width', label: 'Width', placeholder: '80%' },
  { prop: 'height', label: 'Height', placeholder: '400px' },
  { prop: 'borderRadius', label: 'Radius', placeholder: '12px' },
  { prop: 'opacity', label: 'Opacity', placeholder: '0.8' },
  { prop: 'objectPosition', label: 'Image focus', placeholder: '50% 20%' },
  { prop: 'translate', label: 'Position offset', placeholder: '10px -4px' },
];

interface Timeline {
  past: StudioDoc[];
  present: StudioDoc;
  future: StudioDoc[];
}

const button =
  'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E8E8E3] bg-white px-3 text-sm font-medium text-[#334155] hover:border-[#2563EB] disabled:cursor-default disabled:opacity-40';
const input = 'w-full rounded-lg border border-[#E8E8E3] bg-white px-3 py-2 text-sm outline-none focus:border-[#2563EB]';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-[#64748B]">{label}</span>
      {children}
    </label>
  );
}

export function AdminStudioPage() {
  const navigate = useNavigate();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [timeline, setTimeline] = useState<Timeline>({ past: [], present: EMPTY_DOC, future: [] });
  const doc = timeline.present;
  const [loaded, setLoaded] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [bp, setBp] = useState<Breakpoint>('desktop');
  const [layers, setLayers] = useState<LayerInfo[]>([]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [status, setStatus] = useState('Loading…');
  const [versions, setVersions] = useState<StudioVersion[] | null>(null);
  const [panel, setPanel] = useState<'layers' | 'inspector' | null>(null);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [dragSection, setDragSection] = useState<string | null>(null);

  const versionRef = useRef(0);
  const savedRef = useRef<StudioDoc>(EMPTY_DOC);
  const docRef = useRef(doc);
  docRef.current = doc;
  const chain = useRef<Promise<void>>(Promise.resolve());
  const conflictRef = useRef(false);
  const lastEdit = useRef({ key: '', at: 0 });

  const send = useCallback((message: ToCanvas) => {
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  }, []);

  /* ---------- history ---------- */

  const commit = useCallback((change: (current: StudioDoc) => StudioDoc, mergeKey = '') => {
    // Typing in one field within a second is a single undo step.
    const now = Date.now();
    const merge = mergeKey !== '' && lastEdit.current.key === mergeKey && now - lastEdit.current.at < 1000;
    lastEdit.current = { key: mergeKey, at: now };
    setTimeline((t) => {
      const next = change(t.present);
      return { past: merge ? t.past : [...t.past.slice(-99), t.present], present: next, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    lastEdit.current.key = '';
    setTimeline((t) =>
      t.past.length
        ? { past: t.past.slice(0, -1), present: t.past[t.past.length - 1], future: [t.present, ...t.future] }
        : t
    );
  }, []);

  const redo = useCallback(() => {
    lastEdit.current.key = '';
    setTimeline((t) =>
      t.future.length ? { past: [...t.past, t.present], present: t.future[0], future: t.future.slice(1) } : t
    );
  }, []);

  const updateNode = useCallback(
    (key: string, change: (node: NodeOverride) => NodeOverride, mergeKey = '') => {
      commit((current) => ({ ...current, nodes: { ...current.nodes, [key]: change(current.nodes[key] ?? {}) } }), mergeKey);
    },
    [commit]
  );

  const setStyle = useCallback(
    (key: string, prop: StyleProp, value: string, device: Breakpoint) => {
      updateNode(
        key,
        (node) => {
          const style = { ...node.styles?.[device] };
          if (value) style[prop] = value;
          else delete style[prop];
          return { ...node, styles: { ...node.styles, [device]: style } };
        },
        `${key}.${device}.${prop}`
      );
    },
    [updateNode]
  );

  /* ---------- load and save ---------- */

  const load = useCallback(async () => {
    try {
      const state = await studioApi.load();
      versionRef.current = state.version;
      savedRef.current = state.draft;
      conflictRef.current = false;
      setTimeline({ past: [], present: state.draft, future: [] });
      setLoaded(true);
      setStatus('Saved');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Could not load the draft');
    }
  }, []);

  useEffect(() => {
    verifyAdminSession().then((user) => {
      if (!user) navigate('/admin/login', { replace: true });
      else void load();
    });
  }, [load, navigate]);

  /** Saves run one after another so each one carries the version the last one returned. */
  const save = useCallback(() => {
    chain.current = chain.current.then(async () => {
      const target = docRef.current;
      if (conflictRef.current || target === savedRef.current) return;
      setStatus('Saving…');
      try {
        const { version } = await studioApi.saveDraft(target, versionRef.current);
        versionRef.current = version;
        savedRef.current = target;
        setStatus('Saved');
      } catch (err) {
        if (err instanceof StudioError && err.status === 409) conflictRef.current = true;
        setStatus(err instanceof Error ? `Not saved: ${err.message}` : 'Not saved');
      }
    });
    return chain.current;
  }, []);

  useEffect(() => {
    if (!loaded || doc === savedRef.current) return;
    setStatus('Unsaved changes');
    const timer = window.setTimeout(() => void save(), 900);
    return () => window.clearTimeout(timer);
  }, [doc, loaded, save]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (docRef.current !== savedRef.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  async function publish() {
    await save();
    if (docRef.current !== savedRef.current) return;
    if (!window.confirm('Publish this draft to the live website?')) return;
    try {
      const { publishedVersion } = await studioApi.publish(versionRef.current);
      setStatus(`Published version ${publishedVersion}`);
      setVersions(null);
    } catch (err) {
      setStatus(err instanceof Error ? `Publish failed: ${err.message}` : 'Publish failed');
    }
  }

  async function restore(id: number) {
    if (!window.confirm('Replace the current draft with this version? The live website does not change until you publish.')) return;
    try {
      await chain.current;
      await studioApi.restore(id);
      setVersions(null);
      await load();
    } catch (err) {
      setStatus(err instanceof Error ? `Restore failed: ${err.message}` : 'Restore failed');
    }
  }

  async function upload(key: string, file: File) {
    setStatus('Uploading image…');
    try {
      const url = await studioApi.upload(file);
      updateNode(key, (node) => ({ ...node, src: url }));
    } catch (err) {
      setStatus(err instanceof Error ? `Upload failed: ${err.message}` : 'Upload failed');
    }
  }

  /* ---------- canvas messages ---------- */

  useEffect(() => {
    const onMessage = (e: MessageEvent<FromCanvas>) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      const message = e.data;
      if (message?.source !== 'canvas') return;
      if (message.type === 'ready') setCanvasReady(true);
      else if (message.type === 'layers') setLayers(message.layers);
      else if (message.type === 'selected') setSelection(message.selection);
      else if (message.type === 'text') updateNode(message.key, (n) => ({ ...n, text: message.value }));
      else if (message.type === 'move') setStyle(message.key, 'translate', message.translate, bp);
      else if (message.type === 'shortcut') (message.action === 'undo' ? undo : redo)();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [bp, redo, setStyle, undo, updateNode]);

  useEffect(() => {
    if (canvasReady && loaded) send({ source: 'studio', type: 'doc', doc });
  }, [canvasReady, loaded, doc, send]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (typing || !(e.ctrlKey || e.metaKey) || (key !== 'z' && key !== 'y')) return;
      e.preventDefault();
      (key === 'y' || e.shiftKey ? redo : undo)();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [redo, undo]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setStage({ width: entry.contentRect.width, height: entry.contentRect.height })
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* ---------- derived ---------- */

  const width = DEVICE_WIDTH[bp];
  const scale = stage.width ? Math.min(1, stage.width / width) : 1;
  const node = selection ? (doc.nodes[selection.key] ?? {}) : null;
  const style = node?.styles?.[bp] ?? {};
  const order = orderedSections(doc.sectionOrder);
  const isText = selection?.kind === 'text' || selection?.kind === 'link';

  const select = (key: string) => {
    send({ source: 'studio', type: 'select', key });
    setPanel(null);
  };

  const moveSection = (from: string, to: string) => {
    if (from === to) return;
    commit((current) => {
      const next = orderedSections(current.sectionOrder).filter((k) => k !== from);
      const target = orderedSections(current.sectionOrder).indexOf(to);
      next.splice(target, 0, from);
      return { ...current, sectionOrder: next };
    });
  };

  const toggleHidden = (key: string) => updateNode(key, (n) => ({ ...n, hidden: !n.hidden }));

  const eyeButton = (key: string, label: string) => (
    <button
      type="button"
      onClick={() => toggleHidden(key)}
      className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-[#64748B] hover:text-[#2563EB]"
      aria-label={`${doc.nodes[key]?.hidden ? 'Show' : 'Hide'} ${label}`}
    >
      {doc.nodes[key]?.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  const elementRows = (section: string) =>
    layers
      .filter((l) => l.section === section && l.key !== section)
      .map((l) => (
        <li key={l.key} className="flex items-center pl-7">
          <button
            type="button"
            onClick={() => select(l.key)}
            className={`min-h-11 min-w-0 flex-1 cursor-pointer truncate text-left text-xs ${selection?.key === l.key ? 'font-semibold text-[#2563EB]' : 'text-[#475569]'}`}
          >
            {l.label}
          </button>
          {eyeButton(l.key, l.label)}
        </li>
      ));

  const layersPanel = (
    <div className="p-3">
      <h2 className="mb-2 text-sm font-semibold">Layers</h2>
      <ul>
        {order.map((key, index) => {
          const label = SECTIONS.find((s) => s.key === key)!.label;
          const open = selection?.key === key || layers.some((l) => l.key === selection?.key && l.section === key);
          return (
            <li
              key={key}
              draggable
              onDragStart={() => setDragSection(key)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragSection && moveSection(dragSection, key)}
              onDragEnd={() => setDragSection(null)}
              className="border-b border-[#F1F1EC]"
            >
              <div className="flex items-center">
                <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-[#94A3B8]" />
                <button
                  type="button"
                  onClick={() => select(key)}
                  className={`min-h-11 min-w-0 flex-1 cursor-pointer truncate pl-2 text-left text-sm ${open ? 'font-semibold text-[#2563EB]' : ''}`}
                >
                  {label}
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(key, order[index - 1])}
                  disabled={index === 0}
                  className="h-11 w-7 cursor-pointer text-[#94A3B8] disabled:opacity-30"
                  aria-label={`Move ${label} up`}
                >
                  <ArrowUp className="mx-auto h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(key, order[index + 1])}
                  disabled={index === order.length - 1}
                  className="h-11 w-7 cursor-pointer text-[#94A3B8] disabled:opacity-30"
                  aria-label={`Move ${label} down`}
                >
                  <ArrowDown className="mx-auto h-3.5 w-3.5" />
                </button>
                {eyeButton(key, label)}
              </div>
              {open && <ul>{elementRows(key)}</ul>}
            </li>
          );
        })}
        <li className="pt-3">
          <span className="text-xs font-semibold text-[#64748B]">Navigation and footer</span>
          <ul>{elementRows('global')}</ul>
        </li>
      </ul>
    </div>
  );

  const colorField = (prop: 'color' | 'backgroundColor', label: string) => (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(style[prop] ?? '') ? style[prop] : '#2563eb'}
          onChange={(e) => setStyle(selection!.key, prop, e.target.value, bp)}
          className="h-9 w-11 shrink-0 cursor-pointer rounded border border-[#E8E8E3]"
        />
        <input
          className={input}
          value={style[prop] ?? ''}
          placeholder="Default"
          onChange={(e) => isSafeStyleValue(e.target.value) && setStyle(selection!.key, prop, e.target.value, bp)}
        />
      </div>
    </Field>
  );

  const inspector = (
    <div className="space-y-3 p-4">
      {!selection || !node ? (
        <p className="text-sm text-[#64748B]">
          Click anything on the page to edit it. Double-click text to type on the page. Drag a selected element to move it.
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <h2 className="truncate text-sm font-semibold">{selection.key}</h2>
            <button type="button" className={button} onClick={() => commit((c) => {
              const nodes = { ...c.nodes };
              delete nodes[selection.key];
              return { ...c, nodes };
            })}>
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>

          {isText && (
            <Field label="Text">
              <textarea
                className={input}
                rows={4}
                maxLength={2000}
                value={node.text ?? selection.text}
                onChange={(e) => updateNode(selection.key, (n) => ({ ...n, text: e.target.value }), `${selection.key}.text`)}
              />
            </Field>
          )}

          {selection.kind === 'image' && (
            <>
              <Field label="Upload image (JPG, PNG, WebP, GIF, up to 2 MB)">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="block w-full text-sm"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(selection.key, file);
                    e.target.value = '';
                  }}
                />
              </Field>
              <Field label="Image address">
                <input
                  key={`${selection.key}:${node.src ?? selection.src}`}
                  className={input}
                  defaultValue={node.src ?? selection.src}
                  onBlur={(e) => {
                    const value = e.target.value.trim();
                    if (value !== selection.src && isSafeUrl(value)) updateNode(selection.key, (n) => ({ ...n, src: value }));
                  }}
                />
              </Field>
              <Field label="Alternative text">
                <input
                  className={input}
                  maxLength={300}
                  value={node.alt ?? selection.alt}
                  onChange={(e) => updateNode(selection.key, (n) => ({ ...n, alt: e.target.value }), `${selection.key}.alt`)}
                />
              </Field>
            </>
          )}

          {selection.kind === 'link' && (
            <Field label="Link address (https://, mailto:, tel:, # or /)">
              <input
                key={`${selection.key}:${node.href ?? selection.href}`}
                className={input}
                defaultValue={node.href ?? selection.href}
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  if (value !== selection.href && isSafeUrl(value)) updateNode(selection.key, (n) => ({ ...n, href: value }));
                }}
              />
            </Field>
          )}

          <p className="rounded-lg bg-[#EFF6FF] px-3 py-2 text-xs text-[#1D4ED8]">
            Style changes apply to {bp === 'desktop' ? 'all screens' : `${bp}${bp === 'tablet' ? ' and mobile' : ''}`}. Text, links and images are the same on every screen.
          </p>
          {colorField('color', 'Text color')}
          {colorField('backgroundColor', 'Background')}
          <div className="grid grid-cols-2 gap-2">
            {STYLE_FIELDS.map((f) => (
              <Field key={f.prop} label={f.label}>
                <input
                  className={input}
                  value={style[f.prop] ?? ''}
                  placeholder={f.placeholder}
                  onChange={(e) => isSafeStyleValue(e.target.value) && setStyle(selection.key, f.prop, e.target.value, bp)}
                />
              </Field>
            ))}
          </div>
        </>
      )}
    </div>
  );

  const toolbarButton = 'flex h-9 w-9 cursor-pointer items-center justify-center rounded-md hover:bg-white/15';
  const stepFont = (delta: number) => {
    const el = selection && frameRef.current?.contentDocument?.querySelector(`[data-e="${selection.key}"]`);
    if (!el || !selection) return;
    const current = parseFloat(frameRef.current!.contentWindow!.getComputedStyle(el).fontSize);
    setStyle(selection.key, 'fontSize', `${Math.max(8, Math.round(current + delta))}px`, bp);
  };

  const floatingToolbar = selection && node && (
    <div
      className="absolute z-20 flex items-center gap-0.5 rounded-xl bg-[#0F172A] p-1 text-white shadow-lg"
      style={{
        left: Math.max(4, Math.min(selection.rect.left * scale + (stage.width - width * scale) / 2, stage.width - 340)),
        top: Math.max(4, Math.min(selection.rect.top * scale - 50, stage.height - 48)),
      }}
    >
      {selection.kind !== 'image' && selection.kind !== 'section' && (
        <>
          <button type="button" className={toolbarButton} onClick={() => stepFont(-2)} aria-label="Smaller text"><Minus className="h-4 w-4" /></button>
          <button type="button" className={toolbarButton} onClick={() => stepFont(2)} aria-label="Larger text"><Plus className="h-4 w-4" /></button>
          <button type="button" className={toolbarButton} onClick={() => setStyle(selection.key, 'fontWeight', style.fontWeight === '700' ? '' : '700', bp)} aria-label="Bold"><Bold className="h-4 w-4" /></button>
          {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([align, Icon]) => (
            <button key={align} type="button" className={toolbarButton} onClick={() => setStyle(selection.key, 'textAlign', align, bp)} aria-label={`Align ${align}`}>
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </>
      )}
      <button type="button" className={toolbarButton} onClick={() => toggleHidden(selection.key)} aria-label={node.hidden ? 'Show element' : 'Hide element'}>
        {node.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </button>
    </div>
  );

  return (
    <div className="flex h-dvh flex-col bg-[#F4F4F0] text-[#0F172A]">
      <header className="flex flex-wrap items-center gap-2 border-b border-[#E8E8E3] bg-white px-3 py-2">
        <Link to="/admin/properties" className={button} aria-label="Back to CMS">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <span className="mr-auto text-sm font-semibold">Visual Studio</span>
        <span className="text-xs text-[#64748B]" aria-live="polite">{status}</span>
        {conflictRef.current && (
          <button type="button" className={button} onClick={() => void load()}>Reload draft</button>
        )}
        <div className="flex gap-1">
          {DEVICES.map(({ bp: device, icon: Icon }) => (
            <button
              key={device}
              type="button"
              onClick={() => setBp(device)}
              className={`${button} ${bp === device ? '!border-[#0F172A] !bg-[#0F172A] !text-white' : ''}`}
              aria-label={`Preview ${device}`}
              aria-pressed={bp === device}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
        <button type="button" className={button} onClick={undo} disabled={!timeline.past.length} aria-label="Undo"><Undo2 className="h-4 w-4" /></button>
        <button type="button" className={button} onClick={redo} disabled={!timeline.future.length} aria-label="Redo"><Redo2 className="h-4 w-4" /></button>
        <button
          type="button"
          className={button}
          aria-label="Version history"
          onClick={() =>
            versions
              ? setVersions(null)
              : void studioApi.versions().then((r) => setVersions(r.items)).catch(() => setStatus('Could not load history'))
          }
        >
          <History className="h-4 w-4" />
        </button>
        <button type="button" className={`${button} lg:hidden`} onClick={() => setPanel(panel === 'layers' ? null : 'layers')} aria-label="Layers"><Layers className="h-4 w-4" /></button>
        <button type="button" className={`${button} lg:hidden`} onClick={() => setPanel(panel === 'inspector' ? null : 'inspector')} aria-label="Properties"><SlidersHorizontal className="h-4 w-4" /></button>
        <a href="/" target="_blank" rel="noreferrer" className={button}>Live site</a>
        <button type="button" onClick={() => void publish()} disabled={!loaded} className={`${button} !border-[#2563EB] !bg-[#2563EB] !text-white`}>
          Publish
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 overflow-y-auto border-r border-[#E8E8E3] bg-white lg:block">{layersPanel}</aside>

        <main className="min-w-0 flex-1 p-3">
          <div ref={stageRef} className="relative h-full w-full overflow-hidden">
            <iframe
              ref={frameRef}
              src="/?studio=1"
              title="Page canvas"
              className="absolute top-0 origin-top-left bg-white shadow-sm"
              style={{
                width,
                height: stage.height / scale,
                left: (stage.width - width * scale) / 2,
                transform: `scale(${scale})`,
              }}
            />
            {floatingToolbar}
          </div>
        </main>

        <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-[#E8E8E3] bg-white lg:block">{inspector}</aside>

        {panel && (
          <aside className="absolute inset-y-0 right-0 z-30 w-80 max-w-full overflow-y-auto border-l border-[#E8E8E3] bg-white shadow-xl lg:hidden">
            {panel === 'layers' ? layersPanel : inspector}
          </aside>
        )}

        {versions && (
          <aside className="absolute inset-y-0 right-0 z-40 w-80 max-w-full overflow-y-auto border-l border-[#E8E8E3] bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Published versions</h2>
              <button type="button" className={button} onClick={() => setVersions(null)} aria-label="Close history"><X className="h-4 w-4" /></button>
            </div>
            {versions.length === 0 && <p className="text-sm text-[#64748B]">Nothing published yet.</p>}
            <ul className="space-y-2">
              {versions.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-2 rounded-lg border border-[#E8E8E3] p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">Version {v.version}</p>
                    <p className="truncate text-xs text-[#64748B]">{new Date(v.createdAt).toLocaleString()}</p>
                  </div>
                  <button type="button" className={button} onClick={() => void restore(v.id)}>Restore</button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
