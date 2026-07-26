import { useState, useRef, useCallback, useEffect } from "react";
import { translations } from "./i18n/translations";

// ─── Utility ────────────────────────────────────────────────────────────────
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// ─── LanguageToggle ──────────────────────────────────────────────────────────
function LanguageToggle({ lang, onToggle }) {
  const t = translations[lang];
  return (
    <button
      onClick={onToggle}
      style={{
        padding: "6px 14px", borderRadius: "var(--radius)",
        border: "0.5px solid var(--border-strong)",
        background: "transparent", color: "var(--text-secondary)",
        fontSize: 13, cursor: "pointer", fontFamily: "var(--font-sans)",
        transition: "all 0.15s",
      }}
    >
      {t.langSwitch}
    </button>
  );
}

// ─── Tabs ────────────────────────────────────────────────────────────────────
function Tabs({ activeTab, setActiveTab, lang }) {
  const t = translations[lang];
  const tabs = [
    { id: "scorer", icon: "ti-chart-bar", label: t.tabs.scorer },
    { id: "taphold", icon: "ti-photo", label: t.tabs.taphold },
    { id: "hook", icon: "ti-bolt", label: t.tabs.hook },
    { id: "launch", icon: "ti-rocket", label: t.tabs.launch },
  ];
  return (
    <div style={{
      display: "flex", gap: 2, borderBottom: "0.5px solid var(--border)",
      marginBottom: "1.5rem", overflowX: "auto",
    }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          style={{
            padding: "8px 14px", fontSize: 13, fontWeight: activeTab === tab.id ? 500 : 400,
            color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-secondary)",
            cursor: "pointer", border: "none", background: "none",
            borderBottom: activeTab === tab.id ? "2px solid var(--text-primary)" : "2px solid transparent",
            marginBottom: -1, transition: "all 0.15s", whiteSpace: "nowrap",
            fontFamily: "var(--font-sans)",
          }}
        >
          <i className={`ti ${tab.icon}`} aria-hidden="true" style={{ marginRight: lang === "ar" ? 0 : 5, marginLeft: lang === "ar" ? 5 : 0, fontSize: 14, verticalAlign: -2 }} />
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// ─── ViralityScorer ──────────────────────────────────────────────────────────
function ViralityScorer({ lang }) {
  const t = translations[lang].scorer;
  const [answers, setAnswers] = useState({});

  const score = Math.round(
    t.questions.reduce((sum, q) => sum + (answers[q.id] ?? 0) * q.weight, 0)
  );
  const answered = Object.keys(answers).length;

  function verdict() {
    if (score >= 70) return { text: t.verdictHigh, cls: "success" };
    if (score >= 40) return { text: t.verdictMid, cls: "warning" };
    return { text: t.verdictLow, cls: "danger" };
  }

  return (
    <div>
      <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>{t.subtitle}</p>
      {t.questions.map((q, qi) => (
        <div key={q.id} style={{
          background: "var(--surface-1)", border: "0.5px solid var(--border)",
          borderRadius: 12, padding: "1.25rem", marginBottom: "0.75rem",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 500 }}>{q.label}</span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{Math.round(q.weight * 100)}%</span>
          </div>
          <p style={{ fontSize: 15, color: "var(--text-primary)", marginBottom: 12 }}>{q.text}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {q.options.map((opt, oi) => {
              const sel = answers[q.id] === opt.val;
              return (
                <label key={oi} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px", borderRadius: "var(--radius)", cursor: "pointer",
                  border: sel ? "0.5px solid var(--border-accent)" : "0.5px solid var(--border)",
                  background: sel ? "var(--bg-accent)" : "transparent",
                  color: sel ? "var(--text-accent)" : "var(--text-primary)",
                  fontSize: 14, transition: "all 0.15s",
                }}>
                  <input type="radio" name={`q${qi}`} style={{ display: "none" }}
                    onChange={() => setAnswers(a => ({ ...a, [q.id]: opt.val }))} />
                  <i className={`ti ${sel ? "ti-circle-check" : "ti-circle"}`} aria-hidden="true" style={{ fontSize: 16 }} />
                  {opt.text}
                </label>
              );
            })}
          </div>
        </div>
      ))}

      {/* Score bar */}
      <div style={{ marginTop: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{t.scoreLabel}</span>
          <span style={{ fontSize: 28, fontWeight: 500, color: "var(--text-primary)" }}>{answered > 0 ? score : "—"}</span>
        </div>
        <div style={{ height: 8, background: "var(--surface-0)", borderRadius: 4, overflow: "hidden", border: "0.5px solid var(--border)" }}>
          <div style={{
            height: "100%", borderRadius: 4,
            width: answered > 0 ? score + "%" : "0%",
            background: score >= 70 ? "var(--fill-success)" : score >= 40 ? "var(--fill-warning)" : "var(--fill-danger)",
            transition: "width 0.4s cubic-bezier(.4,0,.2,1)",
          }} />
        </div>
        {answered >= t.questions.length && (
          <>
            <div style={{
              marginTop: "0.75rem", padding: "10px 14px", borderRadius: "var(--radius)",
              fontSize: 14, fontWeight: 500,
              background: `var(--bg-${verdict().cls})`, color: `var(--text-${verdict().cls})`,
            }}>
              {verdict().text}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: "0.75rem" }}>
              {t.questions.map(q => (
                <div key={q.id} style={{
                  background: "var(--surface-1)", border: "0.5px solid var(--border)",
                  borderRadius: "var(--radius)", padding: "10px 12px",
                }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>{q.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 500, color: "var(--text-primary)" }}>{Math.round((answers[q.id] ?? 0))}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setAnswers({})} style={{
              marginTop: "0.75rem", padding: "8px 16px", width: "100%",
              border: "0.5px solid var(--border-strong)", borderRadius: "var(--radius)",
              background: "transparent", color: "var(--text-secondary)", fontSize: 14,
              cursor: "pointer", fontFamily: "var(--font-sans)",
            }}>
              <i className="ti ti-refresh" aria-hidden="true" style={{ marginRight: 6 }} />{t.reset}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── TapHoldMaker ────────────────────────────────────────────────────────────
function TapHoldMaker({ lang }) {
  const t = translations[lang].taphold;
  const [imgLoaded, setImgLoaded] = useState(false);
  const [brushSize, setBrushSize] = useState(20);
  const origRef = useRef(null);
  const maskRef = useRef(null);
  const lightRef = useRef(null);
  const darkRef = useRef(null);
  const painting = useRef(false);
  const history = useRef([]);
  const fileRef = useRef(null);

  function loadImage(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      origRef.current = img;
      initMask(img);
      setImgLoaded(true);
    };
    img.src = url;
  }

  function initMask(img) {
    const mc = maskRef.current;
    mc.width = img.width; mc.height = img.height;
    const ctx = mc.getContext("2d");
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, img.width, img.height);
    history.current = [];
    const maxW = 280, maxH = 160;
    let w = img.width, h = img.height;
    if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
    if (h > maxH) { w = Math.round(w * maxH / h); h = maxH; }
    [lightRef, darkRef].forEach(r => { r.current.width = w; r.current.height = h; });
    renderPreviews(img);
  }

  const renderPreviews = useCallback((img) => {
    const src = img || origRef.current;
    if (!src || !maskRef.current) return;
    const mc = maskRef.current;
    const tmp = document.createElement("canvas");
    tmp.width = src.width; tmp.height = src.height;
    const tc = tmp.getContext("2d");
    tc.drawImage(src, 0, 0);
    tc.globalCompositeOperation = "destination-in";
    tc.drawImage(mc, 0, 0);
    [["light", "#fff"], ["dark", "#000"]].forEach(([mode, bg]) => {
      const c = mode === "light" ? lightRef.current : darkRef.current;
      const ctx = c.getContext("2d");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(src, 0, 0, c.width, c.height);
      const s2 = document.createElement("canvas");
      s2.width = c.width; s2.height = c.height;
      s2.getContext("2d").drawImage(tmp, 0, 0, c.width, c.height);
      ctx.drawImage(s2, 0, 0);
    });
  }, []);

  function getPos(e, canvas) {
    const img = origRef.current;
    const r = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (cx - r.left) * (img.width / canvas.width), y: (cy - r.top) * (img.height / canvas.height) };
  }

  function startPaint(e) {
    painting.current = true;
    const mc = maskRef.current;
    history.current.push(mc.getContext("2d").getImageData(0, 0, mc.width, mc.height));
    doPaint(e);
  }

  function doPaint(e) {
    if (!painting.current) return;
    e.preventDefault();
    const canvas = lightRef.current;
    const { x, y } = getPos(e, canvas);
    const img = origRef.current;
    const scale = Math.max(img.width / canvas.width, img.height / canvas.height);
    const mc = maskRef.current;
    const ctx = mc.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, brushSize * scale, 0, Math.PI * 2);
    ctx.fill();
    renderPreviews();
  }

  function exportPNG() {
    const img = origRef.current;
    const out = document.createElement("canvas");
    out.width = img.width; out.height = img.height;
    const ctx = out.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const md = maskRef.current.getContext("2d").getImageData(0, 0, out.width, out.height);
    const id = ctx.getImageData(0, 0, out.width, out.height);
    for (let i = 0; i < id.data.length; i += 4) id.data[i + 3] = md.data[i + 3];
    ctx.putImageData(id, 0, 0);
    const a = document.createElement("a");
    a.download = "trendforge-tap-hold.png";
    a.href = out.toDataURL("image/png");
    a.click();
  }

  return (
    <div>
      <canvas ref={maskRef} style={{ display: "none" }} />
      <div style={{
        background: "var(--bg-warning)", border: "0.5px solid var(--border-warning)",
        borderRadius: "var(--radius)", padding: "10px 14px",
        fontSize: 13, color: "var(--text-warning)", marginBottom: "1rem",
        display: "flex", gap: 8, alignItems: "flex-start",
      }}>
        <i className="ti ti-info-circle" aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
        {t.tip}
      </div>

      {!imgLoaded ? (
        <div
          onClick={() => fileRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); loadImage(e.dataTransfer.files[0]); }}
          style={{
            border: "1.5px dashed var(--border-strong)", borderRadius: 12,
            padding: "2.5rem", textAlign: "center", cursor: "pointer",
          }}
        >
          <i className="ti ti-photo-up" aria-hidden="true" style={{ fontSize: 36, color: "var(--text-muted)", display: "block", marginBottom: 8 }} />
          <p style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 4 }}>{t.uploadPrompt}</p>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.uploadSub}</span>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "0.75rem" }}>
            <label style={{ fontSize: 13, color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{t.brushSize}</label>
            <input type="range" min={5} max={60} value={brushSize} onChange={e => setBrushSize(+e.target.value)} style={{ flex: 1 }} />
            <span style={{ fontSize: 13, color: "var(--text-secondary)", minWidth: 24 }}>{brushSize}</span>
          </div>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>{t.instruction}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: "0.75rem" }}>
            {[["light", lightRef, "#fff", t.feedPreview], ["dark", darkRef, "#000", t.holdPreview]].map(([mode, ref, bg, label]) => (
              <div key={mode} style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", padding: "6px 10px", borderBottom: "0.5px solid var(--border)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</div>
                <div style={{ background: bg, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 120, padding: 6 }}>
                  <canvas
                    ref={ref}
                    style={{ maxWidth: "100%", maxHeight: 160, borderRadius: 4, cursor: mode === "light" ? "crosshair" : "default" }}
                    onMouseDown={mode === "light" ? startPaint : undefined}
                    onMouseMove={mode === "light" ? doPaint : undefined}
                    onMouseUp={() => painting.current = false}
                    onMouseLeave={() => painting.current = false}
                    onTouchStart={mode === "light" ? startPaint : undefined}
                    onTouchMove={mode === "light" ? doPaint : undefined}
                    onTouchEnd={() => painting.current = false}
                  />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8 }}>
            {[
              { icon: "ti-arrow-back", label: t.undo, action: () => { if (history.current.length) { maskRef.current.getContext("2d").putImageData(history.current.pop(), 0, 0); renderPreviews(); } } },
              { icon: "ti-refresh", label: t.reset, action: () => initMask(origRef.current) },
              { icon: "ti-photo", label: t.changeImage, action: () => { setImgLoaded(false); } },
              { icon: "ti-download", label: t.download, action: exportPNG, primary: true },
            ].map(({ icon, label, action, primary }) => (
              <button key={label} onClick={action} style={{
                padding: "8px 4px", borderRadius: "var(--radius)", fontSize: 12,
                border: primary ? "none" : "0.5px solid var(--border-strong)",
                background: primary ? "var(--fill-accent)" : "transparent",
                color: primary ? "var(--on-accent)" : "var(--text-primary)",
                cursor: "pointer", fontFamily: "var(--font-sans)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
              }}>
                <i className={`ti ${icon}`} aria-hidden="true" style={{ fontSize: 14 }} />{label}
              </button>
            ))}
          </div>
        </>
      )}
      <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => loadImage(e.target.files[0])} />
    </div>
  );
}

// ─── HookGenerator ───────────────────────────────────────────────────────────
function HookGenerator({ lang }) {
  const t = translations[lang].hook;
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("ar");
  const [formula, setFormula] = useState("curiosity");
  const [hook, setHook] = useState("");
  const [copied, setCopied] = useState(false);

  function generate() {
    const f = t.formulas.find(x => x.id === formula);
    const langKey = audience === "en" ? "en" : "ar";
    const tpls = f.templates[langKey];
    const tpl = tpls[Math.floor(Math.random() * tpls.length)];
    const result = tpl.replace(/\[موضوع\]/g, topic || "...").replace(/\[topic\]/g, topic || "...");
    setHook(result);
    setCopied(false);
  }

  function copyHook() {
    navigator.clipboard.writeText(hook).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  return (
    <div>
      <div style={{ marginBottom: "1rem" }}>
        <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6, fontWeight: 500 }}>
          {t.topicLabel} <span style={{ color: "var(--text-muted)", fontWeight: 400, marginLeft: 4 }}>({t.topicHint})</span>
        </label>
        <input
          type="text" value={topic} onChange={e => setTopic(e.target.value)}
          placeholder={t.topicPlaceholder}
          style={{ width: "100%", fontFamily: "var(--font-sans)" }}
          onKeyDown={e => e.key === "Enter" && generate()}
        />
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 6, fontWeight: 500 }}>{t.audienceLabel}</label>
        <select value={audience} onChange={e => setAudience(e.target.value)} style={{ width: "100%", fontFamily: "var(--font-sans)" }}>
          {t.audiences.map(a => <option key={a.val} value={a.val}>{a.label}</option>)}
        </select>
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 8, fontWeight: 500 }}>{t.formulaLabel}</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {t.formulas.map(f => (
            <div key={f.id} onClick={() => setFormula(f.id)} style={{
              background: formula === f.id ? "var(--bg-accent)" : "var(--surface-1)",
              border: formula === f.id ? "0.5px solid var(--border-accent)" : "0.5px solid var(--border)",
              borderRadius: "var(--radius)", padding: 12, cursor: "pointer",
            }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: formula === f.id ? "var(--text-accent)" : "var(--text-primary)", marginBottom: 3 }}>{f.name}</div>
              <div style={{ fontSize: 12, color: formula === f.id ? "var(--text-accent)" : "var(--text-secondary)" }}>{f.preview}</div>
            </div>
          ))}
        </div>
      </div>
      <button onClick={generate} style={{
        width: "100%", padding: "10px 16px", border: "none",
        borderRadius: "var(--radius)", background: "var(--fill-accent)",
        color: "var(--on-accent)", fontSize: 14, cursor: "pointer",
        fontFamily: "var(--font-sans)", fontWeight: 500,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
      }}>
        <i className="ti ti-bolt" aria-hidden="true" />{t.generate}
      </button>

      {hook && (
        <div style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)", borderRadius: 12, padding: "1.25rem", marginTop: "1rem" }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 10 }}>{t.outputLabel}</div>
          <p style={{ fontSize: 15, color: "var(--text-primary)", lineHeight: 1.7, fontFamily: "var(--font-voice)", margin: 0 }}>{hook}</p>
          <div style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "end", marginTop: 6 }}>{t.charCount(hook.length)}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <button onClick={copyHook} style={{
              padding: "7px 14px", borderRadius: "var(--radius)", border: "0.5px solid var(--border-strong)",
              background: copied ? "var(--bg-success)" : "transparent",
              color: copied ? "var(--text-success)" : "var(--text-primary)",
              fontSize: 13, cursor: "pointer", fontFamily: "var(--font-sans)",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              <i className={`ti ${copied ? "ti-check" : "ti-copy"}`} aria-hidden="true" />
              {copied ? t.copied : t.copy}
            </button>
            <button onClick={generate} style={{
              padding: "7px 14px", borderRadius: "var(--radius)", border: "0.5px solid var(--border-strong)",
              background: "transparent", color: "var(--text-primary)", fontSize: 13,
              cursor: "pointer", fontFamily: "var(--font-sans)",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              <i className="ti ti-refresh" aria-hidden="true" />{t.retry}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── LaunchPlan ──────────────────────────────────────────────────────────────
function LaunchPlan({ lang }) {
  const t = translations[lang].launch;
  const [topic, setTopic] = useState("");
  const [shown, setShown] = useState(false);

  const hashtags = {
    ar: ["#ترند", "#تويتر", "#X", "#viral", "#عربي"],
    en: ["#trending", "#viral", "#XTrend", "#TapAndHold", "#TrendForge"],
  };
  const topicTags = topic ? [`#${topic.replace(/\s/g, "")}`, `#${topic.replace(/\s/g, "")}_trend`] : [];

  return (
    <div>
      <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>{t.subtitle}</p>

      {/* Best times */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 10 }}>
          <i className="ti ti-clock" aria-hidden="true" style={{ marginRight: 6, fontSize: 15, verticalAlign: -2 }} />
          {t.bestTime}
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {t.times.map(slot => (
            <div key={slot.time} style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)", borderRadius: "var(--radius)", padding: "12px 14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{slot.time}</span>
                  <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: 8, marginRight: 8 }}>{slot.label}</span>
                </div>
                <span style={{
                  fontSize: 12, fontWeight: 500, padding: "2px 8px", borderRadius: 20,
                  background: slot.score >= 90 ? "var(--bg-success)" : "var(--bg-warning)",
                  color: slot.score >= 90 ? "var(--text-success)" : "var(--text-warning)",
                }}>{slot.score}/100</span>
              </div>
              <div style={{ height: 4, background: "var(--surface-0)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: slot.score + "%", borderRadius: 2, background: slot.score >= 90 ? "var(--fill-success)" : "var(--fill-warning)", transition: "width 0.4s" }} />
              </div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>{slot.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Seeding */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 10 }}>
          <i className="ti ti-users" aria-hidden="true" style={{ marginRight: 6, fontSize: 15, verticalAlign: -2 }} />
          {t.seedTitle}
        </h3>
        <div style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)", borderRadius: "var(--radius)", padding: "12px 14px" }}>
          {t.seedSteps.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 10, padding: "6px 0", borderBottom: i < t.seedSteps.length - 1 ? "0.5px solid var(--border)" : "none" }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-accent)", background: "var(--bg-accent)", borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
              <p style={{ fontSize: 13, color: "var(--text-primary)", lineHeight: 1.5 }}>{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Reply Strategy */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 10 }}>
          <i className="ti ti-message-reply" aria-hidden="true" style={{ marginRight: 6, fontSize: 15, verticalAlign: -2 }} />
          {t.replyTitle}
        </h3>
        <div style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)", borderRadius: "var(--radius)", padding: "12px 14px" }}>
          {t.replySteps.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 10, padding: "6px 0", borderBottom: i < t.replySteps.length - 1 ? "0.5px solid var(--border)" : "none" }}>
              <i className="ti ti-arrow-right" aria-hidden="true" style={{ fontSize: 14, color: "var(--text-accent)", flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 13, color: "var(--text-primary)", lineHeight: 1.5 }}>{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Hashtags */}
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 10 }}>
          <i className="ti ti-hash" aria-hidden="true" style={{ marginRight: 6, fontSize: 15, verticalAlign: -2 }} />
          {t.hashtagTitle}
        </h3>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input
            type="text" value={topic} onChange={e => setTopic(e.target.value)}
            placeholder={t.hashtagPlaceholder}
            style={{ flex: 1, fontFamily: "var(--font-sans)" }}
          />
          <button onClick={() => setShown(true)} style={{
            padding: "8px 14px", borderRadius: "var(--radius)", border: "0.5px solid var(--border-strong)",
            background: "transparent", color: "var(--text-primary)", fontSize: 13,
            cursor: "pointer", fontFamily: "var(--font-sans)", whiteSpace: "nowrap",
          }}>
            {t.generate}
          </button>
        </div>
        {shown && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {[...topicTags, ...(lang === "ar" ? hashtags.ar : hashtags.en)].map(tag => (
              <span key={tag} style={{
                padding: "4px 10px", borderRadius: 20, fontSize: 13,
                background: "var(--bg-accent)", color: "var(--text-accent)",
                border: "0.5px solid var(--border-accent)", cursor: "pointer",
              }} onClick={() => navigator.clipboard.writeText(tag)}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("ar");
  const [activeTab, setActiveTab] = useState("scorer");
  const t = translations[lang];

  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
  }, [lang, t.dir]);

  const panels = { scorer: ViralityScorer, taphold: TapHoldMaker, hook: HookGenerator, launch: LaunchPlan };
  const Panel = panels[activeTab];

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "var(--font-sans)" }} dir={t.dir}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 500, color: "var(--text-primary)", margin: 0, letterSpacing: -0.5 }}>
            <i className="ti ti-trending-up" aria-hidden="true" style={{ fontSize: 20, verticalAlign: -2, marginRight: lang === "en" ? 6 : 0, marginLeft: lang === "ar" ? 6 : 0 }} />
            {t.appName}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 3, marginBottom: 0 }}>{t.appTagline}</p>
        </div>
        <LanguageToggle lang={lang} onToggle={() => setLang(l => l === "ar" ? "en" : "ar")} />
      </div>

      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} lang={lang} />
      <Panel lang={lang} />

      <div style={{ marginTop: "2rem", paddingTop: "1rem", borderTop: "0.5px solid var(--border)", fontSize: 12, color: "var(--text-muted)", textAlign: "center" }}>
        TrendForge — M5Develop · GPL v3
      </div>
    </div>
  );
}
