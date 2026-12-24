/**
 * @file icons.js
 * @description Crisp, restrained line icons for the editorial portfolio UI.
 * All icons are decorative (aria-hidden="true") and inherit currentColor.
 */

const baseAttrs = (size = 16, className = '') => {
  const cls = className ? ` class="icon ${className}"` : ' class="icon"';
  return `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false"${cls}`;
};

export const iconArrowUpRight = (size = 14) =>
  `<svg ${baseAttrs(size)}><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="8 7 17 7 17 16"></polyline></svg>`;

export const iconArrowRight = (size = 14) =>
  `<svg ${baseAttrs(size)}><line x1="4" y1="12" x2="20" y2="12"></line><polyline points="14 6 20 12 14 18"></polyline></svg>`;

export const iconArrowUp = (size = 14) =>
  `<svg ${baseAttrs(size)}><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="6 11 12 5 18 11"></polyline></svg>`;

export const iconSun = (size = 16) =>
  `<svg ${baseAttrs(size, 'icon-sun')}><circle cx="12" cy="12" r="4.5"></circle><line x1="12" y1="2.5" x2="12" y2="5"></line><line x1="12" y1="19" x2="12" y2="21.5"></line><line x1="4.9" y1="4.9" x2="6.7" y2="6.7"></line><line x1="17.3" y1="17.3" x2="19.1" y2="19.1"></line><line x1="2.5" y1="12" x2="5" y2="12"></line><line x1="19" y1="12" x2="21.5" y2="12"></line><line x1="4.9" y1="19.1" x2="6.7" y2="17.3"></line><line x1="17.3" y1="6.7" x2="19.1" y2="4.9"></line></svg>`;

export const iconMoon = (size = 16) =>
  `<svg ${baseAttrs(size, 'icon-moon')}><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a7 7 0 1 0 11 11z"></path></svg>`;

export const iconMenu = (size = 18) =>
  `<svg ${baseAttrs(size)}><line x1="3" y1="8" x2="21" y2="8"></line><line x1="3" y1="16" x2="21" y2="16"></line></svg>`;

export const iconClose = (size = 18) =>
  `<svg ${baseAttrs(size)}><line x1="5" y1="5" x2="19" y2="19"></line><line x1="19" y1="5" x2="5" y2="19"></line></svg>`;

export const iconCopy = (size = 14) =>
  `<svg ${baseAttrs(size, 'icon-copy')}><rect x="9" y="9" width="11" height="11"></rect><path d="M5 15H4V4h11v1"></path></svg>`;

export const iconCheck = (size = 14) =>
  `<svg ${baseAttrs(size, 'icon-check')}><polyline points="4 12.5 9.5 18 20 6.5"></polyline></svg>`;

export const iconDownload = (size = 14) =>
  `<svg ${baseAttrs(size)}><line x1="12" y1="4" x2="12" y2="15"></line><polyline points="7.5 11 12 15.5 16.5 11"></polyline><line x1="4" y1="20" x2="20" y2="20"></line></svg>`;

export const iconDocument = (size = 14) =>
  `<svg ${baseAttrs(size)}><path d="M14 3H6v18h12V7z"></path><polyline points="14 3 14 7 18 7"></polyline><line x1="9" y1="12" x2="15" y2="12"></line><line x1="9" y1="16" x2="13" y2="16"></line></svg>`;

export const iconExternal = (size = 13) =>
  `<svg ${baseAttrs(size)}><path d="M14 4h6v6"></path><line x1="20" y1="4" x2="10" y2="14"></line><path d="M18 13v7H4V6h7"></path></svg>`;

export const iconMail = (size = 14) =>
  `<svg ${baseAttrs(size)}><rect x="3" y="5" width="18" height="14"></rect><polyline points="3 6.5 12 13 21 6.5"></polyline></svg>`;

export const iconPhone = (size = 14) =>
  `<svg ${baseAttrs(size)}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"></path></svg>`;
