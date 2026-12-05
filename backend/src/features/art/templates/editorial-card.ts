export const TEMPLATE_VERSION = 'editorial-card-v1';
export const canvas = { width: 1080, height: 1350 } as const;
export const palette = {
  ink: '#123C32',
  paper: '#F7F8F4',
  accent: '#DDF5E9',
  muted: '#49665C',
} as const;

// Geometry is fixed; untrusted text is rendered separately, never injected into SVG.
export const background =
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <rect width="1080" height="1350" fill="${palette.paper}"/>
  <circle cx="1040" cy="190" r="230" fill="${palette.accent}"/>
  <rect x="92" y="175" width="68" height="8" rx="4" fill="${palette.ink}"/>
  <path d="M92 680 H988" stroke="${palette.ink}" stroke-opacity="0.2" stroke-width="2"/>
  <rect y="1080" width="1080" height="270" fill="${palette.ink}"/>
  <circle cx="1004" cy="1124" r="80" fill="none" stroke="${palette.accent}" stroke-opacity="0.35" stroke-width="2"/>
</svg>`);

export const textBoxes = {
  brand: { left: 92, top: 76, width: 760, maxHeight: 60, size: 34, bold: true, color: palette.ink },
  category: {
    left: 92,
    top: 225,
    width: 896,
    maxHeight: 60,
    size: 22,
    bold: true,
    color: palette.muted,
  },
  headline: {
    left: 92,
    top: 310,
    width: 896,
    maxHeight: 330,
    size: 88,
    bold: true,
    color: palette.ink,
  },
  body: {
    left: 92,
    top: 742,
    width: 860,
    maxHeight: 270,
    size: 34,
    bold: false,
    color: palette.muted,
  },
  takeaway: {
    left: 92,
    top: 1130,
    width: 840,
    maxHeight: 80,
    size: 27,
    bold: true,
    color: palette.paper,
  },
  disclaimer: {
    left: 92,
    top: 1260,
    width: 896,
    maxHeight: 50,
    size: 20,
    bold: false,
    color: palette.accent,
  },
} as const;
