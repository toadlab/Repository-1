// Shows only what is PLANNED. It never knows or says what has been done: the care list does.
const LIST = "https://claude.ai/artifact/38VcgkTxxM6jbdV4ckY3KC";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const P = (light, dark) => ({ light, dark });
const GROUND = P("#1F4FBF", "#15327C"), WELL = P("#1A429F", "#0F2560"), LID = P("#C9DCFF", "#B4CBFA"), DARK = "#12234A", WHITE = "#FFFFFF", SOFT = "#FFFFFFD9";
const HOUR = 3600000, DAY = 24 * HOUR, OLD = 2 * DAY + HOUR;
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: WHITE, color: WHITE, design: "rounded", lineGap: 3, spacing: 8, align: "leading", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, lineLimit: 1, ...o });
const text = v => (typeof v === "string" ? v.trim() : "");

// Each time of day from yesterday to 2 days ahead, with what is planned there, by the iPhone's own clock.
function plan(ctx) {
  const n = new Date(ctx.now), all = [];
  for (let d = -1; d <= 2; d++) for (const s of ctx.state.sections) {
    const [h, m] = s.time.split(":").map(Number), day = new Date(n.getFullYear(), n.getMonth(), n.getDate() + d);
    const items = ctx.state.items.filter(i => i.section === s.name && i.days.includes(String(day.getDay()))).map(i => i.name);
    // Before 4 AM still belongs to the evening before.
    if (items.length) all.push({ name: s.name, items, at: new Date(n.getFullYear(), n.getMonth(), n.getDate() + d + (h < 4 ? 1 : 0), h, m).getTime() });
  }
  all.sort((a, b) => a.at - b.at);
  // A time of day is "now" for 2 hours, or until the next one starts.
  all.forEach((o, i) => { o.end = Math.min(o.at + 2 * HOUR, all[i + 1]?.at ?? Infinity); });
  const list = all.filter(o => o.end > ctx.now);
  return { list, now: list.length > 0 && list[0].at <= ctx.now };
}
const clock = (ctx, ms) => new Date(ms).toLocaleTimeString(ctx.locale, { hour: "numeric", ...(new Date(ms).getMinutes() && { minute: "2-digit" }), hour12: ctx.units?.hours !== 24 });
const isOld = ctx => ctx.state.at > 0 && ctx.now - ctx.state.at >= OLD;
// As many names as fit in some lines of n letters, and how many more there are.
function fits(words, n, max) { let used = 1, room = n; for (const w of words.split(" ")) { if (w.length > n) return false; if (w.length > room) { used++; room = n; } room -= w.length + 1; } return used <= max; }
function some(items, n, max) {
  for (let k = items.length; k > 1; k--) { const s = items.slice(0, k).join(", ") + (k < items.length ? ", +" + (items.length - k) + " more" : ""); if (fits(s, n, max)) return s; }
  const one = items[0] + (items.length > 1 ? ", +" + (items.length - 1) + " more" : "");
  return fits(one, n, max) ? one : items.length + " planned";   // a name is never cut: it may be a medicine
}
const lines = (items, max) => (items.length > max ? [...items.slice(0, max - 1), "+" + (items.length - max + 1) + " more"] : items);
const dayName = (ctx, o) => { const d = x => { const y = new Date(x); return Math.round(Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) / DAY); }, n = d(o.at) - d(ctx.now); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : new Date(o.at).toLocaleDateString(ctx.locale, { weekday: "long" }); };
// from start.js, as it is
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// One compartment of the pill box: a lid with the time and the name, and the plan inside.
const lid = (when, name, h, on, z = 15, small = 13, long = 14) => VStack({ align: "leading", spacing: small > 13 ? 8 : 4, lineGap: 0, height: h, padding: { horizontal: 12 }, background: on ? WHITE : LID, ...LEFT },
  t(when, small, "regular", { color: DARK, minScale: 0.8, ...LEFT }), t(name, name.length > long ? small : z, "bold", { color: DARK, lineLimit: name.length > long ? 2 : 1, accentable: on, ...LEFT }));
const box = (h, ...kids) => VStack({ align: "leading", spacing: 0, height: h, maxWidth: "infinity", background: WELL, cornerRadius: 16, frameAlign: "topLeading" }, kids);
const inside = (words, max) => VStack({ align: "leading", spacing: 2, lineGap: 0, padding: { horizontal: 12, top: 4 }, ...LEFT }, t(words, 13, "semibold", { lineLimit: max, minScale: 0.8, privacy: true, ...LEFT }));
const age = (ctx, z = 13) => HStack({ spacing: 4, maxWidth: "infinity" }, t("Copied", z, "regular", { color: SOFT }), Text({ date: ctx.state.at, style: "relative", font: z, color: SOFT, lineLimit: 1, ...LEFT }));
const seeList = o => Link(LIST, HStack({ height: 32, padding: { horizontal: 12 }, background: WELL, clip: "capsule", ...o }, t("See list", 13, "semibold")));
const ahead = Button({ action: "ahead" }, Icon("caret-right", { font: 17, weight: "semibold", label: "Look ahead", width: 32, height: 32, background: WELL, clip: "circle" }));
const foot = (ctx, more) => HStack({ spacing: 8, height: 32, maxWidth: "infinity" }, isOld(ctx) ? age(ctx) : t("Planned, may already be done", 13, "regular", { color: SOFT, padding: { leading: 4 }, minScale: 0.9, ...LEFT }), seeList(), more);
const hero = (ctx, h, a, word, max) => box(h, lid(word + clock(ctx, a.at), a.name, 56, true, 20, 15, 28), VStack({ align: "leading", spacing: 8, padding: { horizontal: 12, top: 6 }, ...LEFT }, lines(a.items, max).map(s => t(s, max > 3 ? 17 : 15, "semibold", { minScale: 0.8, privacy: true, ...LEFT }))));
const row = (ctx, o, h, n) => HStack({ spacing: 12, height: h, padding: { horizontal: 4 }, maxWidth: "infinity" },
  VStack({ align: "leading", spacing: 4, width: 72, frameAlign: "leading" }, t(clock(ctx, o.at), 13, "bold", LEFT), t(dayName(ctx, o), 13, "regular", { color: SOFT, ...LEFT })),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(o.name, 13, "bold", LEFT), t(some(o.items, n, 1), 13, "regular", { color: SOFT, privacy: true, ...LEFT })));

widget = {
  layout: 2,
  initialState: { at: 0, sections: [], items: [], look: null }, refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN, arr = v => (Array.isArray(v) ? v : []);
    ctx.state.at = isNaN(at) ? 0 : at;
    ctx.state.sections = arr(d?.sections).filter(s => s && text(s.name) && /^\d\d:\d\d$/.test(s.time)).slice(0, 10).map(s => ({ name: text(s.name), time: s.time }));
    ctx.state.items = arr(d?.items).filter(i => i && text(i.name)).slice(0, 40).map(i => ({ name: text(i.name), section: text(i.section), days: text(i.days) || "0123456" }));
  },
  actions: {
    // Look at a later time of day. It goes back by itself after 2 minutes.
    async ahead(ctx) { const s = ctx.state, n = Math.max(1, new Set(s.sections.map(x => x.name)).size), k = s.look && s.look.until > ctx.now ? s.look.n : 0; s.look = { n: (k + 1) % n, until: ctx.now + 120000 }; },
  },
  leftOut: { large: ["ahead"], extraLarge: ["ahead"] },
  // A new picture when a time of day starts and when it is over, and when the copy gets old.
  timeline(ctx) {
    const at = plan(ctx).list.flatMap(o => [o.at, o.end]).concat(ctx.state.at ? ctx.state.at + OLD : []).filter(x => x > ctx.now);
    if (ctx.state.look?.until > ctx.now) at.push(ctx.state.look.until);
    return [...new Set(at)].sort((a, b) => a - b).slice(0, 12).map(x => ({ at: x + 1000, state: {} })).concat(midnights(ctx.now, 2)).sort((a, b) => a.at - b.at);
  },
  relevantNow(ctx) { return plan(ctx).now; },
  render(ctx) {
    const f = ctx.family, small = f === "small", { list, now } = plan(ctx), H = ctx.height - 32, n = ctx.state.sections.length;
    if (!list.length) return VStack({ ...root, padding: 4, spacing: 4 }, Icon("calendar", { font: 34, style: "duotone", fill: "#8DB4FF" }), Spacer(), t(ctx.state.at ? (small ? "Empty plan" : "Nothing planned") : "No plan yet", small ? 15 : 20, "bold", LEFT), Link(LIST, HStack({ height: 32 }, t("See list", 13, "semibold"))));
    const k = ctx.state.look && ctx.state.look.until > ctx.now ? Math.min(ctx.state.look.n, list.length - 1) : 0, a = list[k], b = list[k + 1], old = isOld(ctx);
    const word = i => (now && k + i === 0 ? "Now, " : k + i === (now ? 1 : 0) ? "Next, " : "Later, ");
    if (small) return VStack({ ...root, spacing: 6 }, box(H - 38, lid((old ? "Old plan, " : "Planned ") + clock(ctx, a.at), a.name, 55, true, 15, 13, 13), inside(some(a.items, 14, 2), 2)),
      HStack({ spacing: 8, maxWidth: "infinity" }, seeList({ maxWidth: "infinity" }), ahead));
    if (f === "medium") { const one = (o, i) => box(H - 38, lid(word(i) + clock(ctx, o.at), o.name, 55, i === 0, 15, 13, 16), inside(some(o.items, 17, 2), 2));
      return VStack({ ...root, spacing: 6 }, HStack({ spacing: 8, maxWidth: "infinity" }, one(a, 0), b ? one(b, 1) : null), foot(ctx, ahead)); }
    const next = (m, h) => List({ id: "next", spacing: 0 }, list.slice(1, m).map(o => row(ctx, o, h, 32))), w0 = now ? "Now, " : "Next, ";
    if (f === "extraWide") return VStack(root, HStack({ spacing: 32, align: "top", maxWidth: "infinity", height: H - 40 }, VStack({ width: (ctx.width - 64) / 2 }, hero(ctx, H - 40, list[0], w0, 8)), VStack({ width: (ctx.width - 64) / 2 }, next(n + 3, (H - 40) / 6))), foot(ctx));
    if (f === "large") return VStack(root, hero(ctx, H - 40 - 152, list[0], w0, 3), next(n, 48), foot(ctx));
    return VStack(root, hero(ctx, 176, list[0], w0, 4), next(n + 3, (H - 224) / 6), foot(ctx));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const o = plan(ctx).list[0]; return VStack({ spacing: 0 }, t("Plan", 13, "regular"), t(o ? clock(ctx, o.at) : "None", 15, "semibold", { minScale: 0.6 })); },
    rectangular: ctx => { const { list: [o], now } = plan(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT },
      t(o ? "Planned " + (now ? "now" : clock(ctx, o.at)) : "Care plan", 15, "semibold", { minScale: 0.6 }), t(o ? o.name : "Nothing planned", 15, "regular", { minScale: 0.6 }), o ? t(some(o.items, 20, 1), 15, "regular", { minScale: 0.6, color: "secondary", privacy: true }) : null); },
    inline: ctx => { const o = plan(ctx).list[0]; return Text(o ? clock(ctx, o.at) + ": " + o.items.length + " planned" : "Nothing planned"); },
  },
};
