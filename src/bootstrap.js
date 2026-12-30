var s = Object.create,
  v = Object.defineProperty,
  b = Object.getOwnPropertyDescriptor,
  x = Object.getOwnPropertyNames,
  i = Object.getPrototypeOf,
  a = Object.prototype.hasOwnProperty,
  o = (e, t, n, r) => {
    if ((t && typeof t == `object`) || typeof t == `function`)
      for (let i of x(t))
        !a.call(e, i) &&
          i !== n &&
          ((r = b(t, i)),
          v(e, i, {
            get: r && r.get && !r.configurable ? r.get : () => t[i],
            enumerable: !r || r.enumerable,
          }));
    return e;
  };
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) t(e);
  new MutationObserver((e) => {
    for (let n of e)
      if (n.type === `childList`)
        for (let e of n.addedNodes)
          e.tagName === `LINK` && e.rel === `modulepreload` && t(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    var t;
    if (e.ep) return;
    e.ep = !0;
    let n =
      ((t = {}),
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t);
    fetch(e.href, n).catch(() => {});
  }
})();
function e(e, t) {
  let n = t?.layers?.find((e) => e.name === `ground`)?.data;
  if (!n || n.length !== t.width * t.height)
    throw Error(`Mapa ${e}: capa "ground" ausente o incompleta`);
  if (t.tilewidth !== 16) throw Error(`Mapa ${e}: se esperan tiles de 16px`);
  let r = new Set();
  for (let e of t.tilesets)
    for (let t of e.tiles ?? [])
      t.properties?.some((e) => e.name === `solid` && e.value === !0) &&
        r.add(e.firstgid + t.id);
  let i = (t.layers.find((e) => e.name === `objects`)?.objects ?? []).map(
    (e) => ({
      type: e.type,
      name: e.name,
      x: e.x,
      y: e.y,
      tx: Math.floor(e.x / 16),
      ty: Math.floor(e.y / 16),
      props: Object.fromEntries(
        (e.properties ?? []).map((e) => [e.name, String(e.value)]),
      ),
    }),
  );
  return {
    id: e,
    width: t.width,
    height: t.height,
    tiles: n,
    solid: r,
    objects: i,
  };
}
function c(e, t, n) {
  return (
    t < 0 ||
    n < 0 ||
    t >= e.width ||
    n >= e.height ||
    e.solid.has(e.tiles[n * e.width + t])
  );
}
