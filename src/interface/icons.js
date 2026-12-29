/**
 * @file icons.js
 * @description Clean round-outline SVG icons for the dual-theme Code-to-Design compiler portfolio UI.
 * All icons are decorative (aria-hidden="true") and inherit currentColor.
 */

const baseAttrs = (size = 16, className = '', strokeWidth = 1.65) => {
  const cls = className ? ` class="icon ${className}"` : ' class="icon"';
  return `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${cls}`;
};

export const iconGlobe = (size = 22) =>
  `<svg ${baseAttrs(size, 'icon-globe', 1.6)}><circle cx="12" cy="12" r="8.5"></circle><line x1="3.8" y1="12" x2="20.2" y2="12"></line><path d="M12 3.5a12.5 12.5 0 0 1 0 17 12.5 12.5 0 0 1 0-17Z"></path></svg>`;

export const iconLayers = (size = 22) =>
  `<svg ${baseAttrs(size, 'icon-layers', 1.6)}><path d="M12 4 4 8.2 12 12.4 20 8.2 12 4Z"></path><path d="M4 12.4 12 16.6 20 12.4"></path><path d="M4 16.4 12 20.6 20 16.4"></path></svg>`;

export const iconSpark = (size = 22) =>
  `<svg ${baseAttrs(size, 'icon-spark', 1.6)}><path d="M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5Z"></path><circle cx="18.2" cy="17.8" r="1.4"></circle></svg>`;

export const iconCheckShield = (size = 22) =>
  `<svg ${baseAttrs(size, 'icon-check-shield', 1.6)}><path d="M12 3.5 5 6.3v5.4c0 4.4 2.9 7.8 7 9.1 4.1-1.3 7-4.7 7-9.1V6.3L12 3.5Z"></path><path d="M8.8 12.1 11 14.3 15.5 9.6"></path></svg>`;

export const iconArrowRight = (size = 15) =>
  `<svg ${baseAttrs(size, 'icon-arrow-right', 1.85)}><line x1="5" y1="12" x2="18.5" y2="12"></line><polyline points="13 6.5 18.5 12 13 17.5"></polyline></svg>`;

export const iconArrowUp = (size = 14) =>
  `<svg ${baseAttrs(size, 'icon-arrow-up', 1.85)}><line x1="12" y1="19" x2="12" y2="5.5"></line><polyline points="6.5 11 12 5.5 17.5 11"></polyline></svg>`;

export const iconExternal = (size = 12) =>
  `<svg ${baseAttrs(size, 'icon-external', 1.75)}><path d="M14 4h6v6"></path><line x1="20" y1="4" x2="10.5" y2="13.5"></line><path d="M17.5 13v5a2 2 0 0 1-2 2h-9.5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h5"></path></svg>`;

export const iconCopy = (size = 13) =>
  `<svg ${baseAttrs(size, 'icon-copy', 1.7)}><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5"></path></svg>`;

export const iconCheck = (size = 13) =>
  `<svg ${baseAttrs(size, 'icon-check', 2)}><polyline points="4.5 12.5 9.5 17.5 19.5 6.5"></polyline></svg>`;

export const iconDownload = (size = 13) =>
  `<svg ${baseAttrs(size, 'icon-download', 1.75)}><line x1="12" y1="4" x2="12" y2="14.5"></line><polyline points="7.5 10.5 12 15 16.5 10.5"></polyline><path d="M4.5 19.5h15"></path></svg>`;

export const iconDocument = (size = 13) =>
  `<svg ${baseAttrs(size, 'icon-document', 1.7)}><path d="M14 3.5H6.5a1.5 1.5 0 0 0-1.5 1.5v14a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5V8.5L14 3.5Z"></path><polyline points="14 3.5 14 8.5 19 8.5"></polyline><line x1="8.5" y1="12.5" x2="15.5" y2="12.5"></line><line x1="8.5" y1="16" x2="13" y2="16"></line></svg>`;

export const iconClose = (size = 18) =>
  `<svg ${baseAttrs(size, 'icon-close', 1.85)}><line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line></svg>`;

export const iconLock = (size = 11) =>
  `<svg ${baseAttrs(size, 'icon-lock', 1.9)}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`;

export const iconCode = (size = 13) =>
  `<svg ${baseAttrs(size, 'icon-code', 1.8)}><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;

export const iconPlay = (size = 12) =>
  `<svg ${baseAttrs(size, 'icon-play', 1.9)}><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;

export const iconSliders = (size = 13) =>
  `<svg ${baseAttrs(size, 'icon-sliders', 1.75)}><line x1="4" y1="6" x2="20" y2="6"></line><circle cx="9" cy="6" r="2"></circle><line x1="4" y1="12" x2="20" y2="12"></line><circle cx="15" cy="12" r="2"></circle><line x1="4" y1="18" x2="20" y2="18"></line><circle cx="10" cy="18" r="2"></circle></svg>`;

export const iconBranch = (size = 12) =>
  `<svg ${baseAttrs(size, 'icon-branch', 1.8)}><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>`;

export const iconMail = (size = 12) =>
  `<svg ${baseAttrs(size, 'icon-mail', 1.75)}><rect x="3" y="5" width="18" height="14" rx="2"></rect><polyline points="3 7 12 13 21 7"></polyline></svg>`;

export const iconSun = (size = 15) =>
  `<svg ${baseAttrs(size, 'icon-sun', 1.9)}><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`;

export const iconMoon = (size = 15) =>
  `<svg ${baseAttrs(size, 'icon-moon', 1.9)}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>`;

export const getStatIcon = (name, size = 22) => {
  switch (name) {
    case 'globe':
      return iconGlobe(size);
    case 'layers':
      return iconLayers(size);
    case 'spark':
      return iconSpark(size);
    case 'checkShield':
      return iconCheckShield(size);
    default:
      return iconLayers(size);
  }
};
