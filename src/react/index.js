import Auth from "./screens/Auth.jsx";
import Cart, { Orders } from "./screens/Cart.jsx";
import Cats from "./screens/Cats.jsx";
import Favs from "./screens/Favs.jsx";
import Home from "./screens/Home.jsx";
import Me from "./screens/Me.jsx";
import ProductPage from "./screens/ProductPage.jsx";
import { Fawry, Gedia } from "./screens/Services.jsx";
import { ProdSkeleton, Splash } from "./screens/Skeletons.jsx";
import InvBody from "./sheets/Invoice.jsx";
import { CkSheet, CustomThemeSheet, DelAccSheet, DoneSheet, MsgSheet, OCancelSheet, OEditSheet, OkSheet, PkgsSheet, ThemesSheet } from "./sheets/index.jsx";
import { react } from "./runtime.jsx";

/* الشاشات اللي اتحوّلت لـ React (الباقي لسه بيتكتب من الكود الأصلي — شوف MIGRATION.md) */
react.register("favs", Favs);
react.register("home", Home);
react.register("cats", Cats);
react.register("cart", Cart);
react.register("me", Me);
react.register("orders", Orders);
react.register("gedia", Gedia);
react.register("fawry", Fawry);
react.register("pv", ProductPage);
react.register("auth", Auth);
react.register("splash", Splash);
react.register("pvsk", ProdSkeleton);
react.invoice = (o, x) => react.html(InvBody, { o, x });

react.registerSheet("ck", CkSheet);
react.registerSheet("themes", ThemesSheet);
react.registerSheet("custom", CustomThemeSheet);
react.registerSheet("pkgs", PkgsSheet);
react.registerSheet("done", DoneSheet);
react.registerSheet("ok", OkSheet);
react.registerSheet("msg", MsgSheet);
react.registerSheet("delacc", DelAccSheet);
react.registerSheet("ocancel", OCancelSheet);
react.registerSheet("oedit", OEditSheet);

export { react };
