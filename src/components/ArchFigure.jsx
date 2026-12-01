import { useId } from 'react';

/** Keep hand-authored SVG definitions local to each figure on the page. */
export default function ArchFigure({ svg, caption }) {
  const prefix = 'figure-' + useId().replace(/[^a-zA-Z0-9_-]/g, '') + '-';
  const scoped = svg
    .replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefix}${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
    .replace(/\b(href|xlink:href)="#([^"]+)"/g, (_, attr, id) => `${attr}="#${prefix}${id}"`)
    .replace(/\b(aria-labelledby|aria-describedby)="([^"]+)"/g, (_, attr, ids) => `${attr}="${ids.split(/\s+/).map(id => prefix + id).join(' ')}"`);
  return (
    <figure style={{ margin: '28px 0', textAlign: 'center' }}>
      <div dangerouslySetInnerHTML={{ __html: scoped }} />
      {caption && (
        <figcaption
          style={{
            color: 'var(--muted)',
            fontSize: '11px',
            letterSpacing: '0.06em',
            marginTop: '10px',
            textTransform: 'uppercase',
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
