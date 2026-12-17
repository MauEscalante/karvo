/**
 * Genera los placeholders SVG de todas las imágenes que referencia el catálogo.
 * Uso: npm run placeholders
 *
 * Son marcadores EVIDENTES ("[FOTO: …]"): no simulan fotos reales. Cuando tengas las fotos,
 * copialas a /public/products/… (ver public/products/README.md) y poné
 * media.usePlaceholders = false en data/config.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

register("./alias-hooks.mjs", import.meta.url);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");

const { products } = await import("../data/products.ts");
const { situations } = await import("../data/situations.ts");
const { config } = await import("../data/config.ts");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function write(relPath, svg) {
  const file = path.join(pub, relPath.replace(/^\//, ""));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, svg.trim() + "\n");
}

function situationOf(p) {
  const s = situations.find((x) => x.slug === p.situations[0]);
  return s ? { bg: s.color, ink: s.ink } : { bg: "#F3F1EE", ink: "#000000" };
}

/** Tapón de silicona estilizado (diseño propio de Karvo). */
function plug(x, y, rot, color, outline, scale = 1) {
  return `
  <g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <rect x="-20" y="-30" width="40" height="210" rx="20" fill="${color}" stroke="${outline}" stroke-opacity=".55" stroke-width="5"/>
    <path d="M-115 45 Q0 -125 115 45 Q0 15 -115 45Z" fill="${color}" stroke="${outline}" stroke-opacity=".55" stroke-width="5"/>
    <path d="M-82 -38 Q0 -175 82 -38 Q0 -62 -82 -38Z" fill="${color}" stroke="${outline}" stroke-opacity=".55" stroke-width="5"/>
    <circle cx="0" cy="218" r="36" fill="none" stroke="${color}" stroke-width="18"/>
    <circle cx="0" cy="218" r="36" fill="none" stroke="${outline}" stroke-opacity=".4" stroke-width="2"/>
  </g>`;
}

function label(w, h, ink, title, note) {
  return `
  <text x="${w / 2}" y="${h - 92}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700" fill="${ink}">${esc(title)}</text>
  <text x="${w / 2}" y="${h - 44}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="${ink}" fill-opacity=".8">${esc(note)}</text>`;
}

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// ── Galería de productos ──
const slotNotes = ["[FOTO: recorte sobre color]", "[FOTO: en uso]", "[FOTO: almohadillas]", "[FOTO: con estuche]", "[FOTO: en la mano]"];
let count = 0;
for (const p of products) {
  const { bg, ink } = situationOf(p);
  for (const c of p.colors) {
    c.images.forEach((img, i) => {
      if (!img.src.startsWith("/placeholders/")) return;
      const isFirst = i === 0;
      const back = isFirst ? bg : "#F3F1EE";
      const txt = isFirst ? ink : "#1A1A1A";
      const body = isFirst
        ? `<rect width="1000" height="1000" fill="${back}"/>${plug(400, 400, -18, c.hex, txt)}${plug(610, 440, 16, c.hex, txt)}${label(1000, 1000, txt, `${p.name} · ${c.name}`, slotNotes[i])}`
        : `<rect width="1000" height="1000" fill="${back}"/><rect x="40" y="40" width="920" height="920" rx="24" fill="none" stroke="${bg}" stroke-width="6" stroke-dasharray="18 14"/>${plug(500, 400, 0, c.hex, "#1A1A1A", 0.8)}${label(1000, 1000, txt, `${p.name} · ${c.name}`, slotNotes[i] ?? "[FOTO]")}`;
      write(img.src, svg(1000, 1000, body));
      count++;
    });
  }

  // Lifestyle del hover + "¿Es para mí?"
  const lifes = [p.lifestyleImage, ...p.perfectFor.map((x) => x.image)];
  for (const l of lifes) {
    if (!l.src.startsWith("/placeholders/")) continue;
    write(
      l.src,
      svg(1000, 1000, `<rect width="1000" height="1000" fill="#E9E5DF"/><rect x="0" y="0" width="1000" height="16" fill="${bg}"/>${plug(500, 380, 10, p.colors[0].hex, "#1A1A1A", 0.7)}${label(1000, 1000, "#1A1A1A", "[FOTO LIFESTYLE]", l.alt.slice(0, 60))}`),
    );
    count++;
  }

  // Descripción en imágenes (formato largo 1080×1350)
  for (const d of p.descriptionImages) {
    if (!d.src.startsWith("/placeholders/")) continue;
    write(
      d.src,
      svg(1080, 1350, `<rect width="1080" height="1350" fill="${bg}"/>${plug(540, 520, 0, p.colors[0].hex, ink, 1.2)}<text x="540" y="1080" text-anchor="middle" font-family="Arial" font-size="44" font-weight="700" fill="${ink}">[IMAGEN DE DESCRIPCIÓN]</text><text x="540" y="1140" text-anchor="middle" font-family="Arial" font-size="30" fill="${ink}" fill-opacity=".85">${esc(d.alt.slice(0, 70))}</text>`),
    );
    count++;
  }
}

// ── Situaciones ──
for (const s of situations) {
  if (!s.image.src.startsWith("/placeholders/")) continue;
  write(
    s.image.src,
    svg(800, 1000, `<rect width="800" height="1000" fill="${s.color}"/>${plug(400, 400, -10, s.ink === "#FFFFFF" ? "#FFFFFF" : "#000000", s.color, 0.9)}${label(800, 1000, s.ink, "[FOTO LIFESTYLE]", s.name)}`),
  );
  count++;
}

// ── Hero ──
write(
  "/placeholders/hero.svg",
  svg(1600, 900, `<rect width="1600" height="900" fill="#1B2A4A"/>${plug(1120, 360, -18, "#E8481D", "#FFFFFF", 1.3)}${plug(1330, 420, 16, "#FFD23F", "#FFFFFF", 1.3)}<text x="1200" y="840" text-anchor="middle" font-family="Arial" font-size="30" fill="#FFFFFF" fill-opacity=".8">[FOTO/VIDEO LIFESTYLE DEL HERO]</text>`),
);

// ── Sticker de campaña ──
const name = config.campaign.name;
write(
  "/campaign/badge.svg",
  svg(240, 240, `<circle cx="120" cy="120" r="112" fill="#FFE600" stroke="#000" stroke-width="6"/><text x="120" y="112" text-anchor="middle" font-family="Arial" font-weight="900" font-size="${name.length > 9 ? 30 : 38}" fill="#000">${esc(name)}</text><text x="120" y="150" text-anchor="middle" font-family="Arial" font-weight="700" font-size="22" fill="#000">KARVO</text>`),
);

console.log(`✔ ${count + 2} placeholders generados en /public`);
