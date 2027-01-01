import type { Renderer } from '@/types/view';
import { getPdfSelectionPath } from '@/utils/pdfSelection';
import { getPdfTextLayer } from '@/utils/pdfText';

const SVG = 'http://www.w3.org/2000/svg';

// Foliate adds, removes or replaces a whole SVG group for each mark. Mirror
// those changes, including asynchronous previews, without copying the page's
// clip path (the hole for the loupe) or redrawing every mark on each move.
const mirrorMarks = (source: SVGElement, target: SVGElement) => {
  const copies = new Map<Node, Node>();
  const insert = (node: Node, next: Node | null) => {
    const copy = node.cloneNode(true);
    target.insertBefore(copy, (next && copies.get(next)) ?? null);
    copies.set(node, copy);
  };
  for (const node of source.childNodes) insert(node, null);
  const observer = new MutationObserver((records) => {
    for (const { removedNodes, addedNodes, nextSibling } of records) {
      for (const node of removedNodes) {
        const copy = copies.get(node);
        if (copy) target.removeChild(copy);
        copies.delete(node);
      }
      for (const node of addedNodes) insert(node, nextSibling);
    }
  });
  observer.observe(source, { childList: true });
  return observer;
};

// A plain selection belongs to the original text nodes. Neither cloneNode
// nor the PDF canvas copy includes it.
const selectionPath = (doc: Document) => {
  const selection = doc.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return '';
  const range = selection.getRangeAt(0);
  const layer = getPdfTextLayer(range);
  if (layer) return getPdfSelectionPath(layer, range, { left: 0, top: 0 });

  let path = '';
  for (const { left, top, width, height } of range.getClientRects()) {
    path += `M${left} ${top}h${width}v${height}h${-width}z`;
  }
  return path;
};

export const attachLoupeHighlights = (renderer: Renderer, showSelection: boolean) => {
  for (const { doc, overlayer } of renderer.getContents()) {
    // foliate-js/loupe.js appends the capsule next to body. Its first child
    // scales and pans the copy, including on a zoomed fixed-layout page.
    const shell = doc?.documentElement?.lastElementChild as HTMLElement | null;
    if (shell?.localName !== 'div' || shell.style.contain !== 'strict') continue;
    const scaler = shell.firstElementChild;
    if (!scaler) continue;

    // Keep book CSS from changing the marks' fill, stroke or dimensions.
    const element = doc.createElement('div');
    element.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    const svg = doc.createElementNS(SVG, 'svg');
    svg.style.cssText = 'position:absolute;overflow:visible;pointer-events:none';
    svg.style.left = `${doc.scrollingElement?.scrollLeft ?? 0}px`;
    svg.style.top = `${doc.scrollingElement?.scrollTop ?? 0}px`;
    element.attachShadow({ mode: 'open' }).append(svg);
    scaler.append(element);

    const source = (overlayer as { element?: SVGElement } | undefined)?.element;
    let observer: MutationObserver | undefined;
    if (source) {
      const style = getComputedStyle(source);
      for (const name of [
        '--overlayer-highlight-opacity',
        '--overlayer-highlight-blend-mode',
        '--color-base-content',
      ]) {
        svg.style.setProperty(name, style.getPropertyValue(name));
      }
      observer = mirrorMarks(source, svg);
    }

    const path = doc.createElementNS(SVG, 'path');
    const update = () => path.setAttribute('d', selectionPath(doc));
    if (showSelection) {
      path.style.fill = 'rgb(22 131 216 / 30%)';
      svg.append(path);
      update();
      doc.addEventListener('selectionchange', update);
    }
    return {
      element,
      destroy() {
        observer?.disconnect();
        doc.removeEventListener('selectionchange', update);
        element.remove();
      },
    };
  }
  return null;
};
