import { createContext, useContext, type ElementType, type ReactNode } from 'react';
import { EMPTY_DOC, isSafeUrl, type StudioDoc } from './doc';

export const StudioContext = createContext<{ doc: StudioDoc; editable: boolean }>({
  doc: EMPTY_DOC,
  editable: false,
});

export const useStudio = () => useContext(StudioContext);

interface EProps {
  /** Stable key this element's overrides are saved under. */
  k: string;
  as?: ElementType;
  children?: ReactNode;
  src?: string;
  alt?: string;
  href?: string;
  [prop: string]: unknown;
}

/** One editable element. The public site and the Studio canvas render this same component. */
export function E({ k, as, children, src, alt, href, ...rest }: EProps) {
  const { doc, editable } = useStudio();
  const node = doc.nodes[k];
  const Tag: ElementType = as ?? 'span';

  const kind = k.startsWith('sec.')
    ? 'section'
    : src !== undefined
      ? 'image'
      : href !== undefined
        ? 'link'
        : typeof children === 'string'
          ? 'text'
          : 'box';

  const props: Record<string, unknown> = { ...rest, 'data-e': k };
  if (editable) props['data-e-kind'] = kind;
  if (src !== undefined) {
    props.src = node?.src && isSafeUrl(node.src) ? node.src : src;
    props.alt = node?.alt ?? alt;
  }
  if (href !== undefined) props.href = node?.href && isSafeUrl(node.href) ? node.href : href;

  if (kind === 'image') return <Tag {...props} />;
  const text = kind === 'text' || kind === 'link' ? node?.text : undefined;
  return <Tag {...props}>{text ?? children}</Tag>;
}
