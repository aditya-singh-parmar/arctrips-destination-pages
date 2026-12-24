/* A place description written as one long paragraph, set so it can be read (Herm, H31): short paragraphs, and the
   facts buried in it ("Good for...", "Level: easy.") on lines of their own. Nothing is reworded or dropped. */
import type { ArticleBlock } from "../../../ds/components/Article";

const LABEL = /^(Good for|Level|Difficulty|When|Where to look|Where|Exposure|Swell window|Best for):\s*(.+?)\.?$/;
const GOOD = /^(?:It is |This is )?(?:good|best|great) for (.+?)\.?$/i;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Sentences, without splitting at "St. Andrew's", "approx. 3" or a decimal. */
export const sentences = (t: string) => t.split(/(?<=[a-z0-9)"'%][.!?])\s+(?=[A-Z"'ʔ])/).reduce<string[]>((a, s) => {
  if (a.length && /\b(St|Mt|Dr|No|approx|vs)\.$/.test(a[a.length - 1])) a[a.length - 1] += ` ${s}`;
  else a.push(s);
  return a;
}, []);

export function readable(text: string, note?: string): ArticleBlock[] {
  const facts: ArticleBlock[] = [], words: string[] = [];
  for (const s of sentences(text)) {
    const l = LABEL.exec(s), g = GOOD.exec(s);
    if (l) facts.push({ type: "fact", label: l[1], text: cap(l[2]) });
    else if (g && !/^(It|This) is .*(because|if)\b/.test(s)) facts.push({ type: "fact", label: "Good for", text: cap(g[1]) });
    else words.push(s);
  }
  if (note) facts.push({ type: "fact", label: "Good to know", text: note });
  const paras: string[] = [];
  for (const s of words) {
    const last = paras[paras.length - 1];
    if (last && last.length + s.length < 240) paras[paras.length - 1] = `${last} ${s}`;
    else paras.push(s);
  }
  return [...paras.map((t): ArticleBlock => ({ type: "paragraph", text: t })), ...facts];
}

/** One short line for a card: how hard it is, else the first things it suits. */
export function tagOf(blocks: readonly ArticleBlock[]): string | undefined {
  const f = (...n: string[]) => blocks.find((b): b is Extract<ArticleBlock, { type: "fact" }> => b.type === "fact" && n.includes(b.label));
  const level = f("Level", "Difficulty", "Skill level");
  if (level) return cap(level.text.split(/[.;(]/)[0].trim());
  const good = f("Best for", "Good for");
  if (!good) return undefined;
  const parts = good.text.replace(/\.$/, "").split(/,\s*(?:and\s+)?|\s+and\s+/).map((s) => s.trim()).filter(Boolean);
  const two = parts.slice(0, 2).join(", ");
  return cap(two.length <= 46 ? two : parts[0].length <= 60 ? parts[0] : "") || undefined;
}
