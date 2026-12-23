// Builds elements. Text always goes in as text, never as markup.
(function (global) {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';

  function fill(node, props, children) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.filter((c) => c != null));
    return node;
  }
  const el = (tag, props = {}, ...children) => fill(document.createElement(tag), props, children);
  const svg = (tag, props = {}, ...children) => fill(document.createElementNS(SVG, tag), props, children);

  global.GP = Object.assign(global.GP || {}, { dom: { el, svg } });
})(window);
