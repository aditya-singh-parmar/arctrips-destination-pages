/* Navigation options under review. Every page renders each option's navigation; the html data-nav
   attribute shows one (proto.css), set before first paint by PICK_SCRIPT so nothing flashes.
   ?nav=a|b|c|current on any URL picks an option and remembers it. */

export const NAV_OPTIONS = [
  { value: "current", label: "Now", title: "Now: three lines", text: "The header, then the breadcrumb, then the page tabs, all sticky." },
  { value: "a", label: "A", title: "A. One row", text: "The breadcrumb and the page tabs share one sticky row under the header." },
  { value: "b", label: "B", title: "B. Town menu", text: "Inside a town the header becomes the town's own menu. One sticky row; the breadcrumb scrolls away." },
  { value: "c", label: "C", title: "C. Destinations panel", text: "Destinations opens every town by region from the header. The page tabs stay sticky." },
] as const;

export type NavOption = (typeof NAV_OPTIONS)[number]["value"];

export const NAV_KEY = "proto-nav";

export const PICK_SCRIPT = `(function(){var d=document.documentElement,v="current";try{var q=new URLSearchParams(location.search).get("nav");if(q&&/^(current|a|b|c)$/.test(q))localStorage.setItem("${NAV_KEY}",q);v=localStorage.getItem("${NAV_KEY}")||"current"}catch(e){}d.dataset.nav=v})();`;
