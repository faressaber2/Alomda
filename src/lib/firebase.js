/* Firebase وتحميل البيانات (المرحلة ٣) — اتنقلت من src/legacy/app.js لـ ES module.
   الدوال دي بتقرا وتكتب حالة عامة (P, PLOAD, CACHED, BSIDS, S, HF…) فبتاخد env بـ getters/setters
   زي باقي الموديولات المتحوّلة (pending / promos / packages). الكود نفسه منقول بالحرف من الأصل.
   الكود القديم لسه بيوصّلها من الجسور في app.js → window.__omda.firebase.*
   لسه في app.js (نفس المرحلة، الجولة الجاية): fbInit / loadShop / fetchShopDocs / saveShop / doAuth. */

export function createFirebase(env) {
  function fbOn() {
    return !!env.FB.apiKey;
  }

  function authOn() {
    return !!env.NEW || (!env.ME && (env.AUTHV || (fbOn() && env.AR && !env.GUEST)));
  }

  /* إقلاع الكتالوج: كاش الأول، وبعده الإعدادات والمنتجات */
  function bootCatalog() {
    var _bd = false;
    var _cc = env.readCatCache();
    if (_cc && _cc.length) {
      try {
        /* init() بيرطّب نسخة الكاش قبل أول render؛ متعيدش بناء نفس الشاشة هنا. */
        if (!env.CACHED || !env.P || !env.P.length) env.useCatalog(_cc, "cache");
        else env.warmImgs(_cc);
      } catch (e) {}
    }
    try { window.__omdaBootCatalog = 1; } catch (e) {}
    if (!env.DB) {
      _bd = true;
      if (!env.CACHED || !env.P || !env.P.length) env.setP([]);
      env.setPLOAD(false);
      env.setCACHED(true);
      try {
        env.render();
      } catch (e) {}
      return;
    }
    /* مراقبة نسخة الكتالوج تبدأ فورًا — مش مربوطة بنجاح قراءة الإعدادات */
    try { watchCatalog(env.catCachePv ? env.catCachePv() : 0); } catch (e) {}
    /* بصمة البيلد: طلب صغير جدًا (JSON ~60 بايت) — لو اتغيّرت معناها نسخة جديدة، فنجبر تحميل كتالوج جديد */
    var _buildP = fetch("/api/version", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) {
        var prev = "";
        try { prev = localStorage.getItem("omda-build") || ""; } catch (e) {}
        var now = (v && v.build) || "";
        var changed = !!(now && prev && prev !== now);
        try { if (now) localStorage.setItem("omda-build", now); } catch (e) {}
        return changed;
      })
      .catch(function () { return false; });
    env.DB.doc("settings/main")
      .get()
      .then(function (d) {
        _bd = true;
        var x = d && d.exists ? d.data() : null;
        env.applySettings(x);
        var _pv0 = x ? +x.pv || 0 : 0;
        loadProducts(_pv0, false);                       /* الإقلاع مش مستني فحص النسخة */
        watchCatalog(_pv0);
        _buildP.then(function (changed) { if (changed) loadProducts(_pv0, true); });
      })
      .catch(function () {
        _bd = true;
        loadProducts(0, false);
        _buildP.then(function (changed) { if (changed) loadProducts(0, true); });
      });
  }

  /* تحميل المنتجات (مع بديل من الكاش لو الشبكة اتأخرت) */
  /* مراقبة نسخة الكتالوج: قراءة مستند صغير (settings/main) كل دقيقة وعند الرجوع للتاب.
     أي تعديل من الأدمن بيزوّد pv، فالعميل بيحمّل الكتالوج الجديد من غير ما المستخدم يعمل حاجة. */
  var _pvSeen = null, _pvTimer = 0;
  function watchCatalog(pv) {
    _pvSeen = pv;
    if (_pvTimer) return;
    var check = function () {
      if (!env.DB || document.hidden) return;
      try {
        env.DB.doc("settings/main").get().then(function (d) {
          var np = d && d.exists ? +d.data().pv || 0 : 0;
          if (np !== _pvSeen) { _pvSeen = np; loadProducts(np, true); }
        }).catch(function () {});
      } catch (e) {}
    };
    _pvTimer = setInterval(check, 60000);
    try {
      document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
      window.addEventListener("focus", check);
      window.addEventListener("online", check);
    } catch (e) {}
    try { window.__omdaPvCheck = check; } catch (e) {}
  }

  function loadProducts(pv, force) {
    if (!env.DB) return;
    /* نفس النسخة المحفوظة = مفيش أي طلب للكتالوج (ثاني فتحة بتبقى من الكاش) */
    try {
      var cpv = env.catCachePv ? env.catCachePv() : -1;
      if (!force && cpv === pv && env.P && env.P.length && env.CACHED) return;
    } catch (e) {}
    if (env.PFAIL) {
      env.setPFAIL(false);
      env.setPLOAD(true);
      env.render();
    }
    var _sd = false,
      _wd = setTimeout(function () {
        if (!_sd && !env.CACHED) env.snapFallback(pv);
      }, 4000);
    env.DB.collection("products")
      .where("active", "==", true)
      .get()
      .then(function (q) {
        _sd = true;
        clearTimeout(_wd);
        var a = [];
        q.forEach(function (d) {
          var p = d.data();
          p.m = p.m || 1;
          env.catFix(p);
          a.push(p);
        });
        env.setPFAIL(false);
        env.setPLOAD(false);
        if (!a.length) {
          env.snapFallback(pv);
          return;
        }
        a.sort(function (x, y) {
          return x.id - y.id;
        });
        var _ps = env.catSig(env.P),
          _ns = env.catSig(a);
        env.setP(a);
        env.setCACHED(true);
        env.writeCatCache(a, pv);
        try {
          localStorage.removeItem("omda-pc");
        } catch (x) {}
        env.fixCart();
        if (_ps !== _ns || !env.doc().querySelector("#view .card")) env.render();
        loadBest();
        env.warmImgs(a);
      })
      .catch(function () {
        _sd = true;
        clearTimeout(_wd);
        env.snapFallback(pv);
      });
  }

  /* الأكثر مبيعاً (كاش ١٠ دقايق) */
  function loadBest() {
    var c = null,
      at = 0;
    try {
      c = JSON.parse(localStorage.getItem("omda-bs") || "null");
      at = +localStorage.getItem("omda-bs-at") || 0;
    } catch (e) {}
    if (c && at && Date.now() - at < env.BS_TTL) {
      env.setBSIDS(Array.isArray(c.ids) ? c.ids : []);
      env.setBSC(c.counts || {});
      return;
    }
    if (!env.DB) {
      if (c) {
        env.setBSIDS(Array.isArray(c.ids) ? c.ids : []);
        env.setBSC(c.counts || {});
      }
      return;
    }
    env.DB.doc("stats/bestsellers")
      .get()
      .then(function (d) {
        if (!d || !d.exists) return;
        var x = d.data() || {};
        env.setBSIDS(Array.isArray(x.ids) ? x.ids : []);
        env.setBSC(x.counts || {});
        try {
          localStorage.setItem("omda-bs", JSON.stringify({ ids: env.BSIDS, counts: env.BSC }));
          localStorage.setItem("omda-bs-at", String(Date.now()));
        } catch (e) {}
        if (env.S.tab == "home") env.render();
      })
      .catch(function () {});
  }

  /* طلبات العميل (أول ١٠) */
  function loadHist() {
    if (!env.DB || !env.ME) return;
    if (env.HF === env.ME.uid && Date.now() - env.HT < 60000) return;
    env.setHF(env.ME.uid);
    env.setHT(Date.now());
    var u = env.ME.uid;
    env.DB.collection("orders")
      .where("uid", "==", u)
      .get()
      .then(function (q) {
        var a = [];
        q.forEach(function (d) {
          var o = d.data();
          if (!o.items || !o.items.length) return;
          a.push({
            id: d.id,
            t: o.createdAt && o.createdAt.toMillis ? o.createdAt.toMillis() : Date.now(),
            items: o.items.map(function (x) {
              return { id: x.id, n: x.n, q: x.q, price: x.price };
            }),
            total: o.total || 0,
            status: o.status || "new",
            inv: o.inv || null,
            shop: o.shop || {},
            sub: o.sub || 0,
            disc: o.disc || 0,
            ship: o.ship || 0,
            paid: o.paid || 0,
            ptsE: o.ptsE || 0,
            ptsA: o.ptsA || 0,
            ptsR: o.ptsR || 0,
            note: o.note || "",
            cpn: o.cpn || "",
          });
        });
        a.sort(function (x, y) {
          return y.t - x.t;
        });
        if (!env.ME || env.ME.uid !== u) return;
        env.S.hist = a.slice(0, 10);
        env.save();
        if (env.S.tab == "orders") {
          try {
            env.render();
          } catch (e) {}
        }
      })
      .catch(function () {});
  }

  /* ===== الدخول والحساب والمحل ===== */

  /* تشغيل Firebase: تحميل السكربتات ثم الاستماع لحالة الدخول */
  function fbInit() {
    if (!env.FB.apiKey) return;
    var u = ["app", "auth", "firestore"], i = 0, ldn = 0;
    (function nx() {
      if (!i) {
        i = 1;
        u.forEach(function (x) {
          var e = env.doc().createElement("script");
          e.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-" + x + "-compat.js";
          e.async = false;
          e.onload = function () {
            if (++ldn == u.length) nx();
          };
          env.doc().head.appendChild(e);
        });
        return;
      }
      window.firebase.initializeApp(env.FB);
      env.setAU(window.firebase.auth());
      env.setDB(window.firebase.firestore());
      env.AU.onAuthStateChanged(function (x) {
        if (x) {
          loadShop(x.uid);
        } else {
          env.setME(null);
          env.setAD(null);
          env.setNEW(null);
          env.setAR(1);
          env.clearState();
          env.setLASTUID(null);
          env.resetAsst();
          env.render(1);
        }
      });
      bootCatalog();
    })();
  }

  /* بيانات المحل وحساب الإدارة (كاش ١٠ دقايق) */
  function fetchShopDocs(uid) {
    var ck = "omda-sh2-" + uid;
    try {
      var c = JSON.parse(localStorage.getItem(ck) || "null");
      if (c && Date.now() - (c.at || 0) < env.SH_TTL)
        return Promise.resolve([
          { exists: true, data: function () { return c.shop || {}; } },
          { exists: !!c.adm, data: function () { return c.ad || null; } },
        ]);
    } catch (e) {}
    return Promise.all([
      env.DB.doc("shops/" + uid).get().catch(function () { return null; }),
      env.DB.doc("admins/" + uid).get().catch(function () { return null; }),
    ]).then(function (r) {
      var d = r[0], a = r[1];
      try {
        if (d && d.exists)
          localStorage.setItem(ck, JSON.stringify({ at: Date.now(), shop: d.data() || {}, adm: !!(a && a.exists), ad: a && a.exists ? a.data() : null }));
      } catch (e) {}
      return r;
    });
  }

  /* أول دخول للمالك: تفعيل حساب الإدارة */
  function claimOwner(uid) {
    var d = { name: "المالك", phone: env.OWNER, role: "owner" }, b = env.DB.batch();
    b.set(env.DB.doc("meta/owner"), { uid: uid });
    b.set(env.DB.doc("admins/" + uid), d);
    return b
      .commit()
      .then(function () {
        return env
          .loadAdmin()
          .then(function () {
            return window.ADM.seedIfEmpty();
          })
          .catch(function () {
            env.toast("استورد المنتجات من تاب المنتجات");
          })
          .then(function () {
            return d;
          });
      })
      .catch(function () {
        env.toast("حساب المالك ما اتفعّلش، راجع الرولس");
        return null;
      });
  }

  /* تحميل بيانات المحل بعد الدخول */
  function loadShop(uid) {
    /* سلة الزائر: بتتحفظ تحت مفتاح guest، فلازم ناخدها قبل ما نستبدل الحالة بحالة الحساب */
    var _gc = null;
    try {
      if (!env.LASTUID) {
        var _g = JSON.parse(localStorage.getItem(env.ukey(null)) || "null");
        if (_g && _g.cart && Object.keys(_g.cart).length) _gc = _g;
      }
    } catch (e) {}
    return fetchShopDocs(uid).then(function (r) {
      var d = r[0], a = r[1], u = env.AU.currentUser;
      if (!u || u.uid != uid) return;
      var first = a && !a.exists && u.email == env.em(env.OWNER);
      return (first ? claimOwner(uid) : Promise.resolve(a && a.exists ? a.data() : null)).then(function (x) {
        if (!env.AU.currentUser || env.AU.currentUser.uid != uid) return;
        env.setAD(x);
        env.setAR(1);
        env.setAUTHV(false);
        try {
          if (window.omdaPushLogin) window.omdaPushLogin(uid);
        } catch (e) {}
        if (!env.AD && d && !d.exists && a && !a.exists) {
          env.setME(null);
          env.setNEW({ uid: uid, ph: u.email.split("@")[0], fresh: env.FRESH == u.email });
          env.render(1);
          env.scrollTo(0, 0);
          return;
        }
        env.setNEW(null);
        env.setME({ uid: uid, s: d && d.exists ? d.data() : {} });
        if (env.LASTUID !== uid) {
          env.resetAsst();
          env.loadState(uid);
          /* اللي كان بيضيف للسلة وهو زائر وبعدها دخل: بننقل سلته لحسابه بدل ما تضيع */
          if (_gc) {
            var _c = env.S.cart || {};
            Object.keys(_gc.cart).forEach(function (k) {
              _c[k] = Math.max(+_c[k] || 0, +_gc.cart[k] || 0);
            });
            (_gc.favs || []).forEach(function (f) {
              if (env.S.favs.indexOf(f) < 0) env.S.favs.push(f);
            });
            env.S.cart = _c;
            try { localStorage.removeItem(env.ukey(null)); } catch (e) {}
            env.save();
          }
        }
        env.render(1);
        if (env.AD && !env.ADSHOWN) {
          env.setADSHOWN(1);
          env.openAdmin();
        }
      });
    });
  }

  /* تسجيل محل جديد (خطوة إكمال البيانات) */
  function saveShop(b) {
    env.aerr("");
    var need = [
        ["an", "اكتب اسم المحل."],
        ["ao", "اكتب اسم صاحب المحل."],
        ["ac", "اكتب العنوان عشان التوصيل."],
      ],
      v = {},
      i,
      k;
    for (i = 0; i < need.length; i++) {
      k = need[i][0];
      v[k] = env.doc().querySelector("#" + k).value.trim();
      if (!v[k]) {
        env.aerr(need[i][1], k);
        return;
      }
    }
    var id = env.NEW.uid;
    b.disabled = true;
    var wd2 = setTimeout(function () {
        var x = env.doc().querySelector("#ab");
        if (x) {
          x.disabled = false;
          x.textContent = "سجّل المحل";
        }
        env.aerr("الحفظ اتأخر. جرّب تدوس تاني.");
      }, 12000),
      fin2 = function () {
        clearTimeout(wd2);
      };
    /* المحل بيتفعّل على طول */
    var rec = { name: v.an, owner: v.ao, address: v.ac, city: v.ac, phone: env.NEW.ph, status: "approved", createdAt: window.firebase.firestore.FieldValue.serverTimestamp() },
      msg = "تم التسجيل. أهلاً بيك 👋";
    env.DB.doc("shops/" + id)
      .set(rec)
      .then(function () {
        fin2();
        try {
          localStorage.removeItem("omda-sh2-" + id);
        } catch (e) {}
        env.setNEW(null);
        env.setFRESH(null);
        return Promise.race([
          loadShop(id).catch(function () {}),
          new Promise(function (r) {
            setTimeout(r, 4000);
          }),
        ]);
      })
      .then(function () {
        env.toast(msg);
        try {
          env.render(1);
          env.go("home");
          env.scrollTo(0, 0);
        } catch (e) {}
      })
      .catch(function (e) {
        fin2();
        var b2 = env.doc().querySelector("#ab");
        if (b2) {
          b2.disabled = false;
          b2.textContent = "سجّل المحل";
        }
        env.authErr(e);
      });
  }

  /* زرار الدخول / التسجيل */
  function doAuth() {
    var b = env.doc().querySelector("#ab");
    if (!b || b.disabled) return;
    if (!env.AU) {
      env.aerr(fbOn() ? "مفيش اتصال بالنت، جرّب تاني." : "ضيف إعدادات Firebase في FB الأول عشان التسجيل يشتغل.");
      return;
    }
    if (env.NEW) {
      saveShop(b);
      return;
    }
    env.aerr("");
    var ph = env.doc().querySelector("#ap").value,
      w = env.doc().querySelector("#aw").value,
      num = env.nz(ph);
    if (!/^01[0125]\d{8}$/.test(num)) {
      env.aerr("اكتب رقم موبايل صحيح من ١١ رقم (010 / 011 / 012 / 015).", "ap");
      return;
    }
    if (w.length < 4) {
      env.aerr("كلمة السر لازم ٤ أحرف على الأقل.", "aw");
      return;
    }
    var mail = env.em(ph);
    b.disabled = true;
    env.setFRESH(null);
    var wd = setTimeout(function () {
        var x = env.doc().querySelector("#ab");
        if (x) x.disabled = false;
        env.aerr("السيرفر اتأخر في الرد. جرّب تدوس «متابعة» تاني — ولو كرر معاك قولّنا.");
      }, 11000),
      fin = function () {
        clearTimeout(wd);
      };
    env.AU.signInWithEmailAndPassword(mail, env.pwf(w))
      .then(function () {
        fin();
        env.toast("أهلاً بيك");
      })
      .catch(function (e) {
        fin();
        if (!/^auth\/(user-not-found|wrong-password|invalid-credential|invalid-login-credentials)$/.test(e.code)) {
          env.authErr(e);
          return;
        }
        if (!/^01[0125]\d{8}$/.test(num)) {
          env.aerr("راجع الرقم: ١١ رقم يبدأ بـ 010 أو 011 أو 012 أو 015.", "ap");
          return;
        }
        env.setFRESH(mail);
        env.AU.createUserWithEmailAndPassword(mail, env.pwf(w)).catch(function (x) {
          env.setFRESH(null);
          if (x.code == "auth/email-already-in-use") env.aerr("الرقم ده مسجّل وكلمة السر مش صح.", "aw");
          else env.authErr(x);
        });
      });
  }

  return { fbOn: fbOn, authOn: authOn, bootCatalog: bootCatalog, loadProducts: loadProducts, loadBest: loadBest, loadHist: loadHist, fbInit: fbInit, loadShop: loadShop, fetchShopDocs: fetchShopDocs, saveShop: saveShop, doAuth: doAuth };
}
