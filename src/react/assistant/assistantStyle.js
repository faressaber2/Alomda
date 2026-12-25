/* ستايل ومحتوى مساعد العمدة — منقول حرفياً من assistant.js الأصلي (نفس الـ CSS بالظبط داخل الـ Shadow DOM) */
export const QUICK_QUESTIONS = [
  {
    "id": "fastest-charger",
    "label": "أسرع شاحن",
    "prompt": "عايز أسرع شاحن عندكم، أختار إيه؟"
  },
  {
    "id": "iphone-cable",
    "label": "وصلة آيفون",
    "prompt": "أحسن وصلة آيفون عندكم إيه؟"
  },
  {
    "id": "price",
    "label": "السعر كام؟",
    "prompt": "السعر كام؟"
  },
  {
    "id": "shipping-time",
    "label": "الشحن",
    "prompt": "الشحن بيوصل امتى؟"
  },
  {
    "id": "warranty",
    "label": "في ضمان؟",
    "prompt": "في ضمان على المنتجات؟"
  },
  {
    "id": "in-stock",
    "label": "متاح ولا لأ؟",
    "prompt": "متاح ولا لأ؟"
  },
  {
    "id": "wholesale",
    "label": "عايز أطلب بالجملة",
    "prompt": "عايز أطلب بالجملة، إيه نظام الكميات والأسعار؟"
  },
  {
    "id": "return",
    "label": "عايز أرجّع منتج",
    "prompt": "عايز أرجّع منتج، أعمل إيه؟"
  },
  {
    "id": "cancel",
    "label": "عايز ألغي طلبي",
    "prompt": "عايز ألغي طلبي، أعمل إيه؟"
  },
  {
    "id": "pkg-budget",
    "label": "باكدج بميزانية",
    "prompt": "عايز باكدج بميزانية محددة، ظبّطهولي."
  },
  {
    "id": "pkg-shop",
    "label": "بجهّز محل جديد",
    "prompt": "بجهّز محل موبايل جديد وعايز باكدج تجهيز كامل."
  },
  {
    "id": "branches",
    "label": "عندكم فروع؟",
    "prompt": "عندكم فروع؟"
  }
];

export const STYLE = ":host{all:initial;direction:rtl;font-family:\"Cairo\",\"IBM Plex Sans Arabic\",Alexandria,Tahoma,system-ui,sans-serif;font-size:15px;line-height:1.6;color:var(--omda-ink2,#14181f)}*{box-sizing:border-box;margin:0;padding:0}.fab{position:fixed;right:18px;bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:2147483000;  width:60px;height:60px;border:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;color:#fff;  background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.22),rgba(0,0,0,.24));  box-shadow:0 10px 26px rgba(15,23,42,.30),0 3px 8px rgba(15,23,42,.18);transition:transform .18s ease,box-shadow .18s ease}.fab:active{transform:scale(.93)}.fab svg{width:28px;height:28px;position:relative;z-index:1}.fab::after{content:\"\";position:absolute;inset:0;border-radius:50%;border:2px solid var(--omda-accent,#0f2740);  opacity:0;animation:omda-pulse 2.8s ease-out infinite;pointer-events:none}@keyframes omda-pulse{0%{opacity:.5;transform:scale(1)}70%{opacity:0;transform:scale(1.55)}100%{opacity:0;transform:scale(1.55)}}.scrim{position:fixed;inset:0;z-index:2147482999;background:rgba(10,16,32,.45);opacity:0;pointer-events:none;transition:opacity .25s ease}.scrim.on{opacity:1;pointer-events:auto}.panel{position:fixed;right:0;bottom:0;z-index:2147483001;width:min(430px,100vw);height:min(660px,100dvh);  display:flex;flex-direction:column;background:var(--omda-surf,#fff);border-radius:22px 22px 0 0;overflow:hidden;  font-size:15px;line-height:1.65;color:var(--omda-ink2,#14181f);box-shadow:0 -18px 60px rgba(15,23,42,.28);  transform:translateY(103%);opacity:0;pointer-events:none;transition:transform .3s cubic-bezier(.2,.85,.25,1),opacity .2s ease}.panel.open{transform:translateY(0);opacity:1;pointer-events:auto}.head{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:14px 16px;  background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.14),rgba(0,0,0,.22));color:#fff}.ava{width:40px;height:40px;flex:0 0 auto;border-radius:50%;display:grid;place-items:center;  background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3)}.ava svg{width:22px;height:22px}.head .t{flex:1;min-width:0;text-align:start}.head b{display:block;font-family:Alexandria,\"IBM Plex Sans Arabic\",sans-serif;font-size:16px;font-weight:800;line-height:1.4}.head small{display:flex;align-items:center;gap:6px;font-size:12px;opacity:.92;font-weight:400;line-height:1.4}.dot{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 0 3px rgba(74,222,128,.22)}.x{flex:0 0 auto;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.15);border:0;color:#fff;  font-size:20px;line-height:1;cursor:pointer;display:grid;place-items:center}.x:active{background:rgba(255,255,255,.28)}.body{flex:1;min-height:0;overflow-y:auto;padding:16px 12px 12px;background:var(--omda-bg,#f5f7fa);text-align:start;  display:flex;flex-direction:column;gap:14px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.row{display:flex;gap:8px;align-items:flex-end;min-width:0}.body>.msg{align-self:flex-end;max-width:86%}.row.u{align-self:flex-start;max-width:86%}.row.a{align-self:flex-end;max-width:94%}.row.a.has-products{width:94%}.row.a.has-products .wrap{width:100%}.msg.bot.has-products{display:flex;flex-direction:column;gap:2px;width:100%}.msg.bot.has-products .pcwrap{width:100%;min-width:0;padding:2px 0 0}.wrap{min-width:0;display:flex;flex-direction:column;gap:4px;align-items:flex-start}.meta{display:flex;align-items:center;gap:6px;min-height:18px;font-size:11px;color:var(--omda-mute,#8a8f98);padding:0 4px}.body>.row:first-child{margin-top:0}.msg{max-width:100%;padding:10px 14px;border-radius:18px;margin:0;white-space:pre-wrap;word-break:break-word;text-align:start;  font-size:14px;line-height:1.85;animation:omda-in .18s ease-out}@keyframes omda-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.me{background-color:var(--omda-accent,#0f2740);  background-image:linear-gradient(160deg,rgba(255,255,255,.14),rgba(0,0,0,.2));color:var(--omda-ink,#fff);border-bottom-left-radius:6px}.bot{background:var(--omda-surf,#fff);box-shadow:0 1px 2px rgba(15,23,42,.05),inset 0 0 0 1px var(--omda-line,#e6e8ec);  border-top-left-radius:6px;color:var(--omda-ink2,#14181f)}.typing{display:inline-flex;gap:4px;align-items:center;padding:2px 0}.typing i{width:6px;height:6px;border-radius:50%;background:#9aa3af;animation:omda-b 1s infinite}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}@keyframes omda-b{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}.chips{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:6px;padding:8px 8px 6px;background:var(--omda-surf,#fff);  scrollbar-width:none}.chips::-webkit-scrollbar{display:none}.chip{flex:0 0 auto;font-family:inherit;border:1px solid var(--omda-line,#dfe3e8);background:var(--omda-surf,#fff);color:var(--omda-ink2,#14181f);  border-radius:14px;padding:7px 7px;font-size:14.5px;font-weight:600;line-height:1.25;cursor:pointer;white-space:nowrap;transition:transform .12s,background .15s,box-shadow .15s;box-shadow:0 1px 2px rgba(15,23,42,.05)}.chip:active{transform:scale(.96);background:var(--omda-bg,#f7f8fa)}.body>*{flex:0 0 auto}.pcwrap{flex:0 0 auto;display:flex;gap:9px;overflow-x:auto;overflow-y:hidden;padding:2px 2px 10px;max-width:100%;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.pcwrap::-webkit-scrollbar{height:5px}.pcwrap::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}.pcard{flex:0 0 auto;width:140px;background:var(--omda-surf,#fff);border:1px solid var(--omda-line,#e6e8ec);border-radius:14px;  padding:4px 8px;display:flex;flex-direction:column;gap:2px;box-shadow:0 1px 3px rgba(15,23,42,.07);text-align:start}.pcard img{width:124px;height:155px;object-fit:cover;border-radius:10px;background:var(--omda-surf,#fff);display:block}.pcard b{font-size:12.5px;font-weight:700;line-height:1.25;display:block;overflow-wrap:anywhere}.pcard .pp{font-size:13px;font-weight:800;color:var(--omda-accent,#0f2740);direction:ltr;unicode-bidi:isolate;white-space:nowrap;line-height:1.2}.pcard .pold{font-size:11px;font-weight:600;color:var(--omda-mute,#8a8f98);direction:ltr;unicode-bidi:isolate;white-space:nowrap;line-height:1.2}.pcard .padd{margin-top:auto;border:0;border-radius:10px;padding:4px 6px;font-family:inherit;font-size:12px;font-weight:700;  cursor:pointer;color:#fff;background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.16),rgba(0,0,0,.2))}.pcard .padd:active{transform:scale(.97)}.pcard .padd.done{background-image:none;background-color:#15803d}.hocard{align-self:flex-end;max-width:86%;background:var(--omda-surf,#fff);border:1px solid var(--omda-line,#e6e8ec);border-radius:16px;  padding:12px 14px;margin-bottom:9px;box-shadow:0 1px 3px rgba(15,23,42,.07);text-align:start}.hocard b{display:block;font-size:14px;font-weight:800;margin-bottom:4px}.hocard small{display:block;font-size:12px;opacity:.75;margin-bottom:9px;line-height:1.5}.hocard a{display:inline-flex;align-items:center;gap:6px;border-radius:11px;padding:9px 14px;font-size:13px;font-weight:700;  text-decoration:none;color:#fff;background-color:#25d366}.composer{flex:0 0 auto;display:flex;gap:8px;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));  background:var(--omda-surf,#fff);border-top:1px solid var(--omda-line,#eef0f3)}.composer input{flex:1;min-width:0;border:0;background:var(--omda-bg,#f7f8fa);height:44px;  font-family:\"IBM Plex Sans Arabic\",Tahoma,system-ui,sans-serif;font-size:15px;font-weight:500;line-height:1.6;  color:var(--omda-ink2,#14181f);border-radius:22px;padding:0 16px;outline:none;  box-shadow:inset 0 0 0 1.5px transparent;transition:box-shadow .15s,background .15s}.composer input:focus{background:var(--omda-surf,#fff);box-shadow:inset 0 0 0 1.5px var(--omda-accent,#0f2740)}.send{flex:0 0 auto;border:0;border-radius:50%;width:44px;height:44px;display:grid;place-items:center;  background-color:var(--omda-accent,#0f2740);background-image:linear-gradient(160deg,rgba(255,255,255,.2),rgba(0,0,0,.2));  color:#fff;cursor:pointer;box-shadow:0 4px 12px rgba(15,23,42,.18)}.send svg{width:20px;height:20px}.send[disabled]{background-image:none;background-color:var(--omda-bg,#eceff3);color:#a9a79f;box-shadow:none;cursor:default}.cta{display:inline-block;margin-top:8px;padding:9px 14px;border-radius:10px;background:#25d366;color:#fff;  text-decoration:none;font-weight:600}@media(max-width:480px){.panel{width:100vw;height:min(88dvh,660px);border-radius:22px 22px 0 0}  .fab{right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}}";
