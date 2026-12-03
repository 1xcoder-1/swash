export type NavLink = {
  href: string;
  label: string;
  isNew?: boolean;
};

export type NavGroup = {
  title: string;
  links: NavLink[];
};

export const NAV: NavGroup[] = [
  {
    title: "Get started",
    links: [
      { href: "/docs", label: "Introduction" },
      { href: "/docs/installation", label: "Installation" },
      { href: "/docs/changelog", label: "Changelog" },
    ],
  },
  {
    title: "Text",
    links: [
      { href: "/docs/components/wobble", label: "Wobble", isNew: true },
      { href: "/docs/components/blueprint", label: "Blue Print", isNew: true },
      { href: "/docs/components/blur-reveal", label: "Blur Reveal" },
      { href: "/docs/components/resolve", label: "Resolve", isNew: true },
      { href: "/docs/components/roll-reveal", label: "Roll Reveal" },
      { href: "/docs/components/typewriter", label: "Type Writer" },
      { href: "/docs/components/shapeshift", label: "Shape Shift" },
      { href: "/docs/components/heat-morph", label: "Heat Morph", isNew: true },
      { href: "/docs/components/swarm", label: "Swarm", isNew: true },
      { href: "/docs/components/gravity-type", label: "Gravity", isNew: true },
      { href: "/docs/components/liquid-type", label: "Liquid", isNew: true },
      { href: "/docs/components/lens-paragraph", label: "Lens text" },
      { href: "/docs/components/weight-wave", label: "Weight wave" },
      { href: "/docs/components/goo-morph", label: "Goo morph" },
      { href: "/docs/components/read-along", label: "Read along" },
      { href: "/docs/components/kinetic-build", label: "Kinetic build", isNew: true },
      { href: "/docs/components/text-reveal", label: "Text reveal", isNew: true },
      { href: "/docs/components/text-morph", label: "Text morph", isNew: true },
      { href: "/docs/components/signature", label: "Signature", isNew: true },
      { href: "/docs/components/annotated-text", label: "Annotated text", isNew: true },
      { href: "/docs/components/echo-text", label: "Echo text", isNew: true },
      { href: "/docs/components/fold-text", label: "Fold text", isNew: true },
      { href: "/docs/components/stroke-text", label: "Stroke text", isNew: true },
      { href: "/docs/components/warp-text", label: "Warp text", isNew: true },
      { href: "/docs/components/particle-text", label: "Particle text", isNew: true },
      { href: "/docs/components/tech-text", label: "Tech text", isNew: true },
      { href: "/docs/components/stagger-from-edges", label: "Stagger from edges", isNew: true },
      { href: "/docs/components/stagger-from-center", label: "Stagger from center", isNew: true },
      { href: "/docs/components/shared-axis-z", label: "Shared axis Z", isNew: true },
      { href: "/docs/components/line-by-line-slide", label: "Line by line slide", isNew: true },
      { href: "/docs/components/depth-parallax-words", label: "Depth parallax words", isNew: true },
      { href: "/docs/components/per-word-crossfade", label: "Per word crossfade", isNew: true },
      { href: "/docs/components/shimmer-sweep", label: "Shimmer sweep", isNew: true },
      { href: "/docs/components/ransom-note", label: "Ransom note", isNew: true },
      { href: "/docs/components/kinetic-text", label: "Kinetic text", isNew: true },
      { href: "/docs/components/text-3d-flip", label: "3D flip", isNew: true },
      { href: "/docs/components/morphing-text", label: "Morphing text", isNew: true },
      { href: "/docs/components/line-shadow-text", label: "Line shadow", isNew: true },
      { href: "/docs/components/comic-text", label: "Comic text", isNew: true },
      { href: "/docs/components/top-down-letters", label: "Top down letters", isNew: true },
      { href: "/docs/components/text-repel", label: "Text repel", isNew: true },
      { href: "/docs/components/letter-cascade", label: "Letter cascade", isNew: true },
      { href: "/docs/components/pixel-reveal-text", label: "Pixel reveal", isNew: true },
      { href: "/docs/components/scroll-manifesto", label: "Scroll manifesto", isNew: true },
      { href: "/docs/components/scroll-text-reveal", label: "Scroll text reveal", isNew: true },
      { href: "/docs/components/gooey-text-reveal", label: "Gooey reveal", isNew: true },
      { href: "/docs/components/flip-text", label: "Flip text", isNew: true },
      { href: "/docs/components/words-preloader", label: "Words preloader", isNew: true },
    ],
  },
];

export const ALL_LINKS = NAV.flatMap((group) =>
  group.links.map((link) => ({ ...link, group: group.title })),
);
