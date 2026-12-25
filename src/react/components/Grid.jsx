import Card from "./Card.jsx";

/* شبكة المنتجات (أو رسالة "مفيش نتايج") — منقولة من grid في index.html الأصلي */
export default function Grid({ list }) {
  return list.length ? (
    <div className="grid">
      {list.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  ) : (
    <div className="empty">
      <b>مفيش نتايج</b>جرّب كلمة تانية زي شاحن أو جراب.
    </div>
  );
}
