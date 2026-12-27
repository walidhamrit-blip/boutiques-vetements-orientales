"use client";
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { FittingScene, type Ambiance, type Shot } from "./scene";
import { products, translateProduct, formatPrice, type Lang } from "./products";
import { looks } from "./assets";
import { ui } from "./i18n";
import "./essayage.css";

const SIZES = ["S", "M", "L", "XL"] as const;
/** Barème indicatif (cm) : à remplacer par celui de l’atelier. */
const CHART = [
  { bust: 88, hips: 94 },
  { bust: 94, hips: 100 },
  { bust: 100, hips: 106 },
  { bust: 108, hips: 114 },
];
type Line = { key: number; id: string; size: string };
const STORE = "olfa-essayage";

export default function FittingRoom({ lang, email = "contact@olfa-creation.com" }: { lang: Lang; email?: string }) {
  const t = ui[lang];
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<FittingScene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [id, setId] = useState("nour");
  const [other, setOther] = useState("sahar");
  const [comparing, setComparing] = useState(false);
  const [split, setSplit] = useState(50);
  const [mood, setMood] = useState<Ambiance>("dore");
  const [shot, setShot] = useState<Shot>("full");
  const [cinema, setCinema] = useState(false);
  const [step, setStep] = useState(0);
  const [size, setSize] = useState<string>("M");
  const [measure, setMeasure] = useState({ height: 165, bust: 92, hips: 98 });
  const [cart, setCart] = useState<Line[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORE) ?? "[]"); } catch { return []; }
  });
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState(false);
  const drag = useRef<number | null>(null);

  const list = products.map((p) => translateProduct(p, lang));
  const item = list.find((p) => p.id === id)!;
  const second = list.find((p) => p.id === other)!;

  useEffect(() => {
    let s: FittingScene;
    try { s = new FittingScene(host.current!); } catch { setFailed(true); return; }
    scene.current = s;
    s.onCinemaStep = setStep;
    return () => { s.dispose(); scene.current = null; };
  }, []);

  useEffect(() => {
    scene.current?.setLook(id).then(() => setReady(true)).catch(() => setFailed(true));
  }, [id]);
  useEffect(() => { scene.current?.setCompare(comparing ? other : null); }, [comparing, other]);
  useEffect(() => { scene.current?.setSplit(split / 100); }, [split]);
  useEffect(() => { scene.current?.setAmbiance(mood); }, [mood]);
  useEffect(() => { scene.current?.setCinema(cinema); }, [cinema]);
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch { /* stockage indisponible */ } }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast(false), 2200);
    return () => clearTimeout(h);
  }, [toast]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setDrawer(false); setCinema(false); } };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  const choose = (next: string) => {
    if (next === other) setOther(id);
    setId(next);
  };
  const frame = (s: Shot) => { setCinema(false); setShot(s); scene.current?.setShot(s); };

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    scene.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    if (drag.current !== null) {
      scene.current?.rotateBy(-((e.clientX - drag.current) / r.width) * 1.4);
      drag.current = e.clientX;
    }
  };

  const save = () => {
    const a = document.createElement("a");
    a.href = scene.current!.snapshot();
    a.download = `olfa-${id}.jpg`;
    a.click();
  };

  const fit = (() => {
    const i = CHART.findIndex((c) => measure.bust <= c.bust && measure.hips <= c.hips);
    return { size: i < 0 ? null : SIZES[i], length: Math.round(measure.height * 0.855) };
  })();

  const add = () => {
    setCart((c) => [...c, { key: Date.now(), id, size }]);
    setToast(true);
  };
  const total = cart.reduce((s, l) => s + (products.find((p) => p.id === l.id)?.price ?? 0), 0);
  const mail = () => {
    const rows = cart.map((l) => {
      const p = list.find((x) => x.id === l.id)!;
      return `• ${p.name} — ${t.size} ${l.size} — ${formatPrice(p.price, lang)}`;
    });
    const body = [t.mailIntro, "", ...rows, "", `${t.total}: ${formatPrice(total, lang)}`].join("\n");
    return `mailto:${email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="ess" id="essayage">
      <header className="ess-head">
        <div>
          <p className="ess-eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
        </div>
        <p className="ess-intro">{t.intro}</p>
        <button className="ess-bag" onClick={() => setDrawer(true)}>
          {t.selection} <b key={cart.length}>{cart.length}</b>
        </button>
      </header>

      <div className="ess-grid">
        {/* ----- scène 3D ----- */}
        <div className={`ess-stage ${cinema ? "is-cinema" : ""}`} dir="ltr">
          <div
            ref={host}
            className="ess-canvas"
            role="img"
            aria-label={`${item.name} — ${item.color}`}
            onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); if (cinema) setCinema(false); }}
            onPointerMove={onMove}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          />
          <div className="ess-grain" />
          <div className="ess-bar top" />
          <div className="ess-bar bottom" />

          {!ready && !failed && <div className="ess-loading"><i />{t.loading}</div>}
          {failed && (
            <div className="ess-fallback"><img src={looks[id].photo} alt={item.name} /><span>{t.noGl}</span></div>
          )}

          <div className="ess-title" key={id} dir={lang === "ar" ? "rtl" : "ltr"}>
            <small>{item.categoryLabel}</small>
            <strong>{item.name}</strong>
          </div>

          {cinema && <div className="ess-caption" key={step}>{t.scenes[step]}</div>}

          {comparing && (
            <>
              <div className="ess-split" style={{ left: `${split}%` }}><span>⇆</span></div>
              <span className="ess-tag l">{second.name}</span>
              <span className="ess-tag r">{item.name}</span>
              <input className="ess-split-range" type="range" min={20} max={80} value={split} onChange={(e) => setSplit(+e.target.value)} aria-label={t.compare} />
            </>
          )}

          <div className="ess-tools">
            <button onClick={() => scene.current?.zoomBy(0.85)} aria-label={t.zoomIn} title={t.zoomIn}><svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.4"><path d="M8 2v12M2 8h12" /></svg></button>
            <button onClick={() => scene.current?.zoomBy(1.18)} aria-label={t.zoomOut} title={t.zoomOut}><svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.4"><path d="M2 8h12" /></svg></button>
            <button onClick={save} aria-label={t.snapshot} title={t.snapshot}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 8h4l2-3h6l2 3h4v11H3z" /><circle cx="12" cy="13" r="3.5" /></svg>
            </button>
          </div>

          <div className="ess-controls" dir={lang === "ar" ? "rtl" : "ltr"}>
            <div className="ess-seg">
              {(["full", "portrait", "detail"] as Shot[]).map((s) => (
                <button key={s} className={!cinema && shot === s ? "on" : ""} onClick={() => frame(s)}>{t[s]}</button>
              ))}
            </div>
            <button className="ess-play" onClick={() => setCinema((v) => !v)} aria-pressed={cinema}>
              <span>{cinema ? "■" : "▶"}</span> {cinema ? t.stop : t.play}
            </button>
          </div>
        </div>

        {/* ----- panneau ----- */}
        <aside className="ess-panel">
          <div>
            <h2 className="ess-label">{t.collection}</h2>
            <div className="ess-looks">
              {list.map((p) => (
                <button key={p.id} className={p.id === id ? "on" : ""} onClick={() => choose(p.id)} aria-pressed={p.id === id}>
                  <img src={looks[p.id].photo} alt="" />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ess-info" key={id}>
            {item.badge && <span className="ess-badge">{item.badge}</span>}
            <div className="ess-row"><h3>{item.name}</h3><span className="ess-price">{formatPrice(item.price, lang)}</span></div>
            <p>{item.description}</p>
            <ul>{item.details.map((d) => <li key={d}>{d}</li>)}</ul>
            <p className="ess-color">{item.color}</p>
          </div>

          <div>
            <h2 className="ess-label">{t.ambiance}</h2>
            <div className="ess-moods">
              {(Object.keys(t.moods) as Ambiance[]).map((m) => (
                <button key={m} className={m === mood ? "on" : ""} onClick={() => setMood(m)}>
                  <i data-mood={m} />{t.moods[m]}
                </button>
              ))}
            </div>
          </div>

          <div className="ess-compare">
            <button className={`ess-chip ${comparing ? "on" : ""}`} onClick={() => { setComparing((v) => !v); frame("full"); }} aria-pressed={comparing}>⇆ {t.compare}</button>
            {comparing && (
              <label>
                {t.compareWith}
                <select value={other} onChange={(e) => setOther(e.target.value)}>
                  {list.filter((p) => p.id !== id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            )}
          </div>

          <div>
            <h2 className="ess-label">{t.size}</h2>
            <div className="ess-sizes">
              {SIZES.map((s) => (
                <button key={s} className={s === size ? "on" : ""} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
            <details className="ess-advisor">
              <summary>{t.advisor}</summary>
              {([["height", 145, 190], ["bust", 78, 116], ["hips", 84, 124]] as const).map(([k, min, max]) => (
                <label key={k}>
                  <span>{t[k]}</span>
                  <input type="range" min={min} max={max} value={measure[k]} onChange={(e) => setMeasure((m) => ({ ...m, [k]: +e.target.value }))} />
                  <output>{measure[k]} cm</output>
                </label>
              ))}
              <div className="ess-result">
                {fit.size ? (
                  <button onClick={() => setSize(fit.size!)}>{t.recommended} : <b>{fit.size}</b></button>
                ) : <b>{t.custom}</b>}
                <span>{t.length} : {fit.length} cm</span>
                <small>{t.indicative}</small>
              </div>
            </details>
          </div>

          <button className="ess-cta" onClick={add}>{t.add} · {size}</button>
          <p className="ess-note">{t.note}</p>
        </aside>
      </div>

      {/* ----- sélection ----- */}
      <div className={`ess-backdrop ${drawer ? "on" : ""}`} onClick={() => setDrawer(false)} />
      <div className={`ess-drawer ${drawer ? "on" : ""}`} role="dialog" aria-label={t.selection} inert={!drawer}>
        <div className="ess-row"><h3>{t.selection}</h3><button className="ess-x" onClick={() => setDrawer(false)} aria-label={t.close}>×</button></div>
        <div className="ess-lines">
          {!cart.length && <p className="ess-note">{t.empty}</p>}
          {cart.map((l) => {
            const p = list.find((x) => x.id === l.id);
            if (!p) return null;
            return (
              <div className="ess-line" key={l.key}>
                <img src={looks[l.id].photo} alt="" />
                <div>
                  <strong>{p.name}</strong>
                  <span>{p.color} · {l.size}</span>
                  <span>{formatPrice(p.price, lang)}</span>
                </div>
                <button onClick={() => setCart((c) => c.filter((x) => x.key !== l.key))}>{t.remove}</button>
              </div>
            );
          })}
        </div>
        {cart.length > 0 && (
          <div className="ess-foot">
            <div className="ess-row"><span>{t.total}</span><span className="ess-price">{formatPrice(total, lang)}</span></div>
            <a className="ess-cta" href={mail()}>{t.send}</a>
            <p className="ess-note">{t.sendNote}</p>
          </div>
        )}
      </div>
      <div className={`ess-toast ${toast ? "on" : ""}`} role="status">{toast ? t.added : ""}</div>
    </section>
  );
}
