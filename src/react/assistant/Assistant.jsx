import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import * as A from "../../lib/assistantLogic.js";
import { css } from "../format.js";
import { QUICK_QUESTIONS, STYLE } from "./assistantStyle.js";

const WELCOME = "أهلاً بيك في العمدة.\nاسألني عن أي وصلة أو شاحن أو أي حاجة في المتجر، وأنا أقولك المتاح والأسعار.";
const MAX_SEND = A.MAX_SEND;

const Spark = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2.6l1.9 4.9a4 4 0 0 0 2.6 2.6l4.9 1.9-4.9 1.9a4 4 0 0 0-2.6 2.6L12 21.4l-1.9-4.9a4 4 0 0 0-2.6-2.6L2.6 12l4.9-1.9a4 4 0 0 0 2.6-2.6L12 2.6Z" fill="currentColor" />
    <circle cx="19.2" cy="4.8" r="1.7" fill="currentColor" opacity=".85" />
  </svg>
);
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5" />
    <path d="m5 12 7-7 7 7" />
  </svg>
);

const nowTime = () => {
  try {
    const d = new Date();
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  } catch (e) {
    return "";
  }
};

// صورة بديلة لو المنتج مالوش صورة (أيقونة المنتج على خلفية هادية)
function fallbackImg(p) {
  const em = String((p && (p.e || p.emoji)) || "\uD83D\uDCE6");
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124"><rect width="124" height="124" rx="18" fill="#EEF1F8"/><text x="62" y="78" font-size="52" text-anchor="middle">' + em + "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* كارت منتج مرشّح: صورة واسم وسعر حقيقيين من بيانات التطبيق + زرار "اطلب" */
function ProductCard({ p }) {
  const [state, setState] = useState("idle"); // idle | done | no
  const id = p.id;
  const sourceUrl = (window.omdaImgUrl ? window.omdaImgUrl(id, 300) : "") || "";
  const [imageSrc, setImageSrc] = useState(sourceUrl || fallbackImg(p));
  const [usingFallback, setUsingFallback] = useState(!sourceUrl);
  const rawPrice = p.price != null ? p.price : p.p;
  const priceNumber = Number(rawPrice);
  const hasPrice = rawPrice != null && rawPrice !== "" && Number.isFinite(priceNumber);
  const formatPrice = (value) => (window.omdaFmt ? window.omdaFmt(value) : (Number(value) || 0).toLocaleString("en-US") + " ج.م");
  const price = hasPrice ? formatPrice(priceNumber) : "السعر غير متاح";
  const rawOldPrice = p.oldPrice != null ? p.oldPrice : p.o;
  const oldPriceNumber = Number(rawOldPrice);
  const hasOldPrice = hasPrice && rawOldPrice != null && rawOldPrice !== "" && Number.isFinite(oldPriceNumber) && oldPriceNumber > priceNumber;
  const oldPrice = hasOldPrice ? formatPrice(oldPriceNumber) : "";
  const click = () => {
    const ok = window.omdaAddToCart ? window.omdaAddToCart(id) : false;
    setState(ok ? "done" : "no");
    setTimeout(() => setState("idle"), 1800);
  };
  return (
    <div className="pcard">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={p.name || ""}
          width={124}
          height={124}
          loading="eager"
          decoding="async"
          onError={() => {
            if (!usingFallback) {
              setUsingFallback(true);
              setImageSrc(fallbackImg(p));
            }
          }}
        />
      ) : null}
      <b className="pn">{p.name || ""}</b>
      <span className="pp" dir="ltr">{price}</span>
      {hasOldPrice ? <s className="pold" dir="ltr">{oldPrice}</s> : null}
      <button className={"padd" + (state === "done" ? " done" : "")} type="button" data-pid={id} onClick={click}>
        {state === "done" ? "تمت الإضافة ✓" : state === "no" ? "مش متاح دلوقتي" : "اطلب"}
      </button>
    </div>
  );
}

function Item({ it, whatsapp }) {
  if (it.k === "msg") {
    const hasCards = Array.isArray(it.cards) && it.cards.length > 0;
    return (
      <div className={"row " + (it.kind === "me" ? "u" : "a") + (hasCards ? " has-products" : "")}>
        <div className="wrap">
          <div className={"msg " + it.kind + (hasCards ? " has-products" : "")}>
            {hasCards ? (
              <>
                <div className="msg-copy">{it.text}</div>
                <div className="pcwrap">
                  {it.cards.map((p) => (
                    <ProductCard key={p.id} p={p} />
                  ))}
                </div>
              </>
            ) : it.text}
          </div>
          <div className="meta">{it.time}</div>
        </div>
      </div>
    );
  }
  if (it.k === "typing") {
    return (
      <div className="row a">
        <div className="wrap">
          <div className="msg bot">
            <span className="typing">
              <i />
              <i />
              <i />
              <span className="typing-lbl" style={css("margin-inline-start:6px;color:#9aa3af;font-size:12px")}>
                بيفكر…
              </span>
            </span>
          </div>
        </div>
      </div>
    );
  }
  if (it.k === "error") {
    return (
      <div className="msg bot">
        الخدمة مشغولة دلوقتي. كلّمنا على واتساب ومساعد المتجر يرد عليك هناك على طول، أو جرّب تسأل تاني بعد دقيقة.
        {whatsapp ? (
          <>
            <br />
            <a className="cta" href={"https://wa.me/" + String(whatsapp).replace(/\D/g, "")} target="_blank" rel="noopener">
              خدمة العملاء على واتساب
            </a>
          </>
        ) : null}
      </div>
    );
  }
  if (it.k === "handoff") {
    return (
      <div className="hocard">
        <b>خدمة العملاء</b>
        <small>{it.summary || it.question || "أفضل حد من الفريق يرد عليك"}</small>
        <a href={"https://wa.me/" + it.num + "?text=" + encodeURIComponent(it.text)} target="_blank" rel="noopener">
          افتح واتساب
        </a>
      </div>
    );
  }
  return null;
}

/* مساعد العمدة — منقول من assistant.js الأصلي (نفس الـ Shadow DOM والـ CSS والسلوك) */
export default function Assistant({ host, opts }) {
  const { endpoint, getProducts, getStore, whatsapp, title, subtitle } = opts;
  const quickDefault = QUICK_QUESTIONS.slice(0, 4);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState([]);
  const [fabOn, setFabOn] = useState(false);
  const [, setChipsTick] = useState(0);
  const R = useRef({ history: [], started: false, sess: 0, open: false, busy: false, id: 0 });
  const bodyRef = useRef(null);
  const pinT = useRef(0);   // مؤقت قراءة موضع السكرول — بعد ما السكرول يهدى، مش أثناءه
  const inputRef = useRef(null);
  const panelOpen = useRef(false);

  const add = (item) => {
    const id = ++R.current.id;
    setItems((prev) => [...prev, { ...item, id }]);
    return id;
  };
  const remove = (id) => setItems((prev) => prev.filter((x) => x.id !== id));
  const addMsg = (kind, text, cards) => add(A.messageItem(kind, text, nowTime(), cards));

  /* المحادثة بتفضل ملزوقة في الآخر: لما تيجي رسالة أو كروت جديدة، ولما شريط الاقتراحات
     يكبر/يصغر أو الصور تتحمّل ويتغير ارتفاع المحتوى، منسيبش الكروت مقصوصة تحت */
  const stickBottom = () => {
    const b = bodyRef.current;
    if (b && R.current.pin !== false) b.scrollTop = b.scrollHeight;
  };
  useLayoutEffect(() => {
    R.current.pin = true;
    stickBottom();
    const t = [60, 240, 600].map((ms) => setTimeout(stickBottom, ms));
    return () => t.forEach(clearTimeout);
  }, [items]);

  useEffect(() => {
    const b = bodyRef.current;
    if (!b || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => stickBottom());
    ro.observe(b);
    for (const el of Array.from(b.children)) ro.observe(el);
    return () => ro.disconnect();
  }, [items]);

  // ألوان الواجهة بتتقرا من متغيرات التطبيق نفسه، فالمساعد بيمشي مع الثيم
  function applyTheme() {
    try {
      const cs = getComputedStyle(document.documentElement);
      const map = { "--omda-accent": "--ac", "--omda-ink": "--acink", "--omda-surf": "--surf", "--omda-ink2": "--ink", "--omda-line": "--ln", "--omda-bg": "--bg" };
      for (const k in map) {
        const v = cs.getPropertyValue(map[k]).trim();
        if (v) host.style.setProperty(k, v);
      }
    } catch (e) {}
    if (opts.accent) host.style.setProperty("--omda-accent", opts.accent);
  }

  const loggedIn = () => {
    try {
      if (window.ME && window.ME.uid) return true;
      const sh = window.S && window.S.shop;
      return !!(sh && (sh.p || sh.n));
    } catch (e) {
      return false;
    }
  };
  const adminOpen = () => {
    const adm = document.getElementById("adm");
    return !!(adm && !adm.hidden);
  };
  const sheetOpen = () => {
    const s = document.getElementById("sheet");
    return !!(s && s.classList.contains("show"));
  };
  const layerOpen = () => {
    const ov = document.getElementById("ov");
    if (ov && ov.classList.contains("show")) return true;
    for (const id of ["invov", "prnov"]) {
      const e = document.getElementById(id);
      if (!e || e.hidden) continue;
      const st = getComputedStyle(e);
      if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0") continue;
      return true;
    }
    return false;
  };
  const cartBusy = () => {
    try {
      const s = window.S;
      return !!(s && s.tab === "cart" && !s.ctab && s.cart && Object.keys(s.cart).length);
    } catch (e) {
      return false;
    }
  };
  const syncFab = () => setFabOn(loggedIn() && !adminOpen() && !sheetOpen() && !layerOpen() && !cartBusy() && !panelOpen.current);

  const notifyRouter = () => {
    if (typeof window.__omdaRouterSync === "function") {
      try {
        window.__omdaRouterSync();
      } catch (e) {}
    }
  };

  function doOpen() {
    applyTheme();
    panelOpen.current = true;
    flushSync(() => {
      setOpen(true);
      setFabOn(false);
      setChipsTick((t) => t + 1);
      if (!R.current.started) {
        R.current.started = true;
        addMsg("bot", WELCOME);
      }
    });
    try {
      inputRef.current && inputRef.current.focus();
    } catch (e) {}
    notifyRouter();
  }
  function doClose(fromPop) {
    if (!panelOpen.current) return;
    panelOpen.current = false;
    flushSync(() => setOpen(false));
    syncFab();
    if (!fromPop) notifyRouter();
  }
  function doReset() {
    R.current.sess++;
    R.current.history.length = 0;
    R.current.busy = false;
    R.current.started = false;
    flushSync(() => {
      setBusy(false);
      setItems([]);
    });
    doClose(true);
  }

  function send(text) {
    text = String(text || "").trim();
    const r = R.current;
    if (!text || r.busy) return;
    const my = r.sess;
    if (!r.started) {
      r.started = true;
      addMsg("bot", WELCOME);
    }
    addMsg("me", text);
    r.history.push({ role: "user", content: text });
    if (inputRef.current) inputRef.current.value = "";
    r.busy = true;
    setBusy(true);
    const typing = add({ k: "typing" });

    let payload;
    try {
      const askText = text + " " + (r.history.length > 1 ? r.history[r.history.length - 2].content : "");
      payload = { message: text, history: r.history.slice(-10), products: A.pickRelevant(A.slimProducts(getProducts()), askText, MAX_SEND), store: getStore() || {} };
    } catch (e) {
      payload = { message: text, history: r.history.slice(-10), products: [], store: {} };
    }
    const done = () => {
      if (my !== r.sess) return;
      r.busy = false;
      setBusy(false);
      setTimeout(() => {
        try {
          inputRef.current && inputRef.current.focus();
        } catch (e) {}
      }, 0);
    };
    /* مهلة ٢٥ ثانية: لو السيرفر اتأخر أو الشبكة قطعت منسيبش العميل معلّق */
    const AC = typeof AbortController !== "undefined" ? new AbortController() : null;
    const TO = AC ? setTimeout(() => { try { AC.abort(); } catch (e) {} }, 25000) : 0;
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: AC ? AC.signal : undefined })
      .then((res) => res.json().then((j) => ({ ok: res.ok, status: res.status, json: j })))
      .then((res) => {
        if (my !== r.sess) return;
        remove(typing);
        const reply = res.json && typeof res.json.reply === "string" ? res.json.reply.trim() : "";
        if (res.ok && reply) {
          const shown = reply.replace(/@@\s*PRODUCTS?\s*:[^@]*@@/gi, "").trim();
          r.history.push({ role: "assistant", content: shown || reply });
          let ids = res.json && Array.isArray(res.json.products) ? res.json.products : [];
          if (!ids.length) {
            try {
              ids = A.pickRelevant(A.slimProducts(getProducts()), text, 2).map((p) => p.id);
            } catch (e) {
              ids = [];
            }
          }
          try {
            ids = A.mergeIds(ids, A.idsFromText(shown, getProducts()));
          } catch (e) {}
          let cards = [];
          if (ids.length) {
            let list = [];
            try {
              list = getProducts() || [];
            } catch (e) {
              list = [];
            }
            cards = A.resolveCards(ids, list);
          }
          addMsg("bot", shown || reply, cards);
          const hand = res.json && typeof res.json.handoff === "string" ? res.json.handoff.trim() : "";
          if (hand) {
            let num = "";
            try {
              const st = getStore() || {};
              num = String(st.whatsapp || st.phone || whatsapp || "");
            } catch (e) {
              num = String(whatsapp || "");
            }
            num = num.replace(/\D/g, "");
            if (num) add({ k: "handoff", summary: hand, question: text, num, text: "السلام عليكم، أنا من تطبيق العمدة." + (hand ? "\n" + hand : text ? "\n" + text : "") });
          }
        } else {
          add({ k: "error" });
        }
      })
      .catch(() => {
        if (my !== r.sess) return;
        remove(typing);
        add({ k: "error" });
      })
      .then(() => { clearTimeout(TO); done(); });
  }

  // أزرار الأسئلة بتتولّد من أقسام الكتالوج الفعلي (مش قايمة ثابتة)
  const catName = (c) => {
    try {
      if (window.omdaCatName) return window.omdaCatName(c);
    } catch (e) {}
    return String(c == null ? "" : c);
  };
  function quickList() {
    if (Array.isArray(opts.quickQuestions) && opts.quickQuestions.length) return opts.quickQuestions.slice(0, 8);
    let list = [];
    try {
      list = getProducts() || [];
    } catch (e) {
      list = [];
    }
    const count = {};
    const order = [];
    list.forEach((p) => {
      if (!p || p.active === false) return;
      const c = p.category || p.c;
      if (!c) return;
      if (!count[c]) {
        count[c] = 0;
        order.push(c);
      }
      count[c]++;
    });
    order.sort((a, b) => count[b] - count[a]);
    const fromCatalog = order.slice(0, 8).map((c) => {
      const label = catName(c);
      return { id: "cat:" + c, label, prompt: "عايز " + label + " — إيه أحسن اختيار عندكم وسعره كام؟", cat: c };
    });
    return fromCatalog.length ? fromCatalog : quickDefault;
  }

  // تركيب: ثيم، متابعة لوحة الإدارة والشيت، هوكس الراوتر، ومتابعة عدد المنتجات والزرار العايم
  useEffect(() => {
    applyTheme();
    const syncAdmin = () => {
      const adm = document.getElementById("adm");
      host.style.display = adm && !adm.hidden ? "none" : "";
    };
    const mos = [];
    try {
      const admEl = document.getElementById("adm");
      if (admEl && window.MutationObserver) {
        const m = new MutationObserver(syncAdmin);
        m.observe(admEl, { attributes: true, attributeFilter: ["hidden"] });
        mos.push(m);
      }
      const shEl = document.getElementById("sheet");
      if (shEl && window.MutationObserver) {
        const m = new MutationObserver(syncFab);
        m.observe(shEl, { attributes: true, attributeFilter: ["class"] });
        mos.push(m);
      }
      syncAdmin();
    } catch (e) {}
    let last = -1;
    const iv1 = setInterval(() => {
      let n = 0;
      try {
        n = (getProducts() || []).length;
      } catch (e) {
        n = 0;
      }
      if (n !== last) {
        last = n;
        setChipsTick((t) => t + 1);
      }
    }, 1500);
    const iv2 = setInterval(syncFab, 400);
    try {
      const m = new MutationObserver(syncFab);
      m.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "hidden"], subtree: true });
      mos.push(m);
    } catch (e) {}
    syncFab();
    window.__omdaAsstReset = doReset;
    window.__omdaAsstOpen = () => panelOpen.current;
    window.__omdaAsstClose = () => doClose(true);
    window.__omdaAsstOpenSheet = () => doOpen();
    window.__omdaAsst = { open: doOpen, close: doClose, send, isOpen: () => panelOpen.current, history: () => R.current.history.slice() };
    return () => {
      mos.forEach((m) => m.disconnect());
      clearInterval(iv1);
      clearInterval(iv2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const qs = quickList();
  return (
    <>
      <style>{STYLE}</style>
      <button className="fab" aria-label="افتح مساعد المتجر" style={{ display: fabOn ? "" : "none" }} onClick={doOpen}>
        <Spark />
      </button>
      <div className={"scrim" + (open ? " on" : "")} onClick={() => doClose(false)} />
      <section className={"panel" + (open ? " open" : "")} role="dialog" aria-label={title}>
        <div className="head">
          <div className="ava">
            <Spark />
          </div>
          <div className="t">
            <b>{title}</b>
            <small>
              <i className="dot" />
              {subtitle}
            </small>
          </div>
          <button className="x" aria-label="اقفل" onClick={() => doClose(false)}>
            ×
          </button>
        </div>
        <div
          className="body"
          role="log"
          aria-live="polite"
          ref={bodyRef}
          onScroll={() => {
            /* صفر قراءة layout أثناء السكرول: بنقرا مرة واحدة بعد ما السكرول يهدى */
            clearTimeout(pinT.current);
            pinT.current = setTimeout(() => {
              const b = bodyRef.current;
              if (b) R.current.pin = b.scrollHeight - b.scrollTop - b.clientHeight < 90;
            }, 140);
          }}
        >
          {items.map((it) => (
            <Item key={it.id} it={it} whatsapp={whatsapp} />
          ))}
        </div>
        <div className="chips">
          {qs.map((q) => (
            <button className="chip" type="button" data-qid={q.id} key={q.id} onClick={() => send(q.prompt)}>
              {q.label}
            </button>
          ))}
        </div>
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(inputRef.current ? inputRef.current.value : "");
          }}
        >
          <input type="text" placeholder="اكتب سؤالك…" aria-label="رسالتك" autoComplete="off" ref={inputRef} disabled={busy} />
          <button className="send" type="submit" aria-label="ابعت" disabled={busy}>
            <SendIcon />
          </button>
        </form>
      </section>
    </>
  );
}
