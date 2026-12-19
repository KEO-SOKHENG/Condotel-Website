export type Breakpoint = 'desktop' | 'tablet' | 'mobile';

export type StyleProp =
  | 'color'
  | 'backgroundColor'
  | 'fontSize'
  | 'fontWeight'
  | 'textAlign'
  | 'lineHeight'
  | 'letterSpacing'
  | 'padding'
  | 'margin'
  | 'borderRadius'
  | 'width'
  | 'height'
  | 'objectPosition'
  | 'opacity'
  | 'translate';

export type NodeStyle = Partial<Record<StyleProp, string>>;

export interface NodeOverride {
  text?: string;
  src?: string;
  alt?: string;
  href?: string;
  hidden?: boolean;
  styles?: Partial<Record<Breakpoint, NodeStyle>>;
}

export interface StudioDoc {
  sectionOrder: string[];
  nodes: Record<string, NodeOverride>;
}

export const EMPTY_DOC: StudioDoc = { sectionOrder: [], nodes: {} };

export const SECTIONS: Array<{ key: string; label: string }> = [
  { key: 'sec.hero', label: 'Hero' },
  { key: 'sec.why', label: 'Why Condotel' },
  { key: 'sec.philosophy', label: 'Design Philosophy' },
  { key: 'sec.rewired', label: 'Process' },
  { key: 'sec.partners', label: 'For Owners' },
  { key: 'sec.testimonials', label: 'Testimonials' },
  { key: 'sec.services', label: 'Services' },
  { key: 'sec.support', label: 'Support' },
  { key: 'sec.blog', label: 'Journal' },
  { key: 'sec.cta', label: 'Call to Action' },
  { key: 'sec.neighborhoods', label: 'Locations' },
];

/** Saved order first, then any section the saved order does not know about. */
export function orderedSections(order: string[]): string[] {
  const known = SECTIONS.map((s) => s.key);
  const saved = order.filter((k) => known.includes(k));
  return [...saved, ...known.filter((k) => !saved.includes(k))];
}

export function normalizeDoc(value: unknown): StudioDoc {
  const doc = (value ?? {}) as Partial<StudioDoc>;
  return {
    sectionOrder: Array.isArray(doc.sectionOrder) ? doc.sectionOrder : [],
    nodes: doc.nodes && typeof doc.nodes === 'object' ? doc.nodes : {},
  };
}

const CSS_NAMES: Record<StyleProp, string> = {
  color: 'color',
  backgroundColor: 'background-color',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
  textAlign: 'text-align',
  lineHeight: 'line-height',
  letterSpacing: 'letter-spacing',
  padding: 'padding',
  margin: 'margin',
  borderRadius: 'border-radius',
  width: 'width',
  height: 'height',
  objectPosition: 'object-position',
  opacity: 'opacity',
  translate: 'translate',
};

/** Same rules as the Go validator: nothing that can break out of a declaration. */
export const isSafeStyleValue = (v: string) =>
  v.length <= 120 && !/[;{}<>\\]|url\s*\(|\/\*/i.test(v);

export const isSafeUrl = (v: string) => /^(https:\/\/|mailto:|tel:|\/(?!\/)|#)/.test(v);

const MEDIA: Record<Breakpoint, string | null> = {
  desktop: null,
  tablet: '(max-width: 1023px)',
  mobile: '(max-width: 639px)',
};

export function buildCss(doc: StudioDoc): string {
  const rules: string[] = orderedSections(doc.sectionOrder).map(
    (key, index) => `[data-e="${key}"]{order:${index}}`
  );

  (['desktop', 'tablet', 'mobile'] as Breakpoint[]).forEach((bp) => {
    const block: string[] = [];
    Object.entries(doc.nodes).forEach(([key, node]) => {
      if (!/^[a-z0-9._-]+$/.test(key)) return;
      const decls = Object.entries(node.styles?.[bp] ?? {})
        .filter(([prop, value]) => prop in CSS_NAMES && value && isSafeStyleValue(value))
        .map(([prop, value]) => `${CSS_NAMES[prop as StyleProp]}:${value}!important`);
      if (bp === 'desktop' && node.hidden) decls.push('display:none!important');
      if (decls.length) block.push(`[data-e="${key}"]{${decls.join(';')}}`);
    });
    const media = MEDIA[bp];
    if (block.length) rules.push(media ? `@media ${media}{${block.join('')}}` : block.join(''));
  });

  return rules.join('\n');
}
