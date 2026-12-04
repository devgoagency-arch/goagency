// Arte 9:16 (1080x1920) con QR hacia el micrositio GTE.
// uso: node arte.cjs <carpeta_assets> <salida_sin_extension> [url]
const QRCode = require("qrcode");
const sharp = require(process.argv[5] || "sharp");
const fs = require("fs");
const path = require("path");

const A = process.argv[2];
const OUT = process.argv[3];
const URL = process.argv[4] || "https://goestrategiacreativa.com/gte/navidad-vmm-2026";
const W = 1080, H = 1920;
const b64 = (f) => "data:image/" + (f.endsWith(".png") ? "png" : "webp") + ";base64," + fs.readFileSync(path.join(A, f)).toString("base64");

function star(cx, cy, r) {
	const pts = [];
	for (let i = 0; i < 16; i++) {
		const rad = i % 2 === 0 ? r : r * 0.36;
		const a = (Math.PI / 8) * i - Math.PI / 2;
		pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
	}
	return `<polygon points="${pts.join(" ")}" fill="#FDBB30"/>`;
}

(async () => {
	await sharp(path.join(A, "esquina_izquierda.webp")).png().toFile(path.join(A, "_esq_izq.png"));
	await sharp(path.join(A, "esquina_derecha.webp")).png().toFile(path.join(A, "_esq_der.png"));
	const qr = QRCode.create(URL, { errorCorrectionLevel: "Q" });
	const n = qr.modules.size;
	const m = Math.floor(540 / n), QS = m * n, QX = Math.round((W - QS) / 2), QY = 940 + Math.round((540 - QS) / 2);
	let rects = "";
	for (let y = 0; y < n; y++)
		for (let x = 0; x < n; x++)
			if (qr.modules.get(x, y)) rects += `<rect x="${(QX + x * m).toFixed(2)}" y="${(QY + y * m).toFixed(2)}" width="${m}" height="${m}"/>`;

	const shortUrl = URL.replace(/^https?:\/\//, "");
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
	<rect width="${W}" height="${H}" fill="#104C98"/>
	${star(120, 130, 46)}${star(220, 250, 22)}${star(955, 120, 38)}${star(870, 260, 18)}${star(80, 760, 16)}${star(1010, 700, 20)}
	<image href="${b64("_esq_izq.png")}" x="0" y="${H - 337}" width="420" height="337"/>
	<image href="${b64("_esq_der.png")}" x="${W - 300}" y="${H - 475}" width="300" height="475"/>
	<image href="${b64("gte_en_mi_comunidad.png")}" x="${(W - 560) / 2}" y="120" width="560" height="208"/>
	<text x="540" y="410" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="34" letter-spacing="7" fill="#FDBB30">MODO NAVIDAD 2026</text>
	<text text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="74" fill="#FFFFFF">
		<tspan x="540" y="560">¡Cuéntanos cómo</tspan><tspan x="540" y="648">viviste la jornada!</tspan>
	</text>
	<text text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="38" fill="#FFFFFF" fill-opacity="0.93">
		<tspan x="540" y="745">Escanea el código y responde</tspan><tspan x="540" y="795">una encuesta de 2 minutos.</tspan>
	</text>
	<rect x="190" y="870" width="700" height="760" rx="48" fill="#FFFFFF"/>
	<g fill="#0C3F82" shape-rendering="crispEdges">${rects}</g>
	<text x="540" y="1545" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="32" fill="#104C98">Apunta la cámara de tu celular</text>
	<text x="540" y="1590" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="21" fill="#5A6472">${shortUrl}</text>
	<image href="${b64("gte_blanco.png")}" x="${(W - 250) / 2}" y="1730" width="250" height="81"/>
</svg>`;
	fs.writeFileSync(OUT + ".svg", svg);
	await sharp(Buffer.from(svg), { density: 72 }).png().toFile(OUT + ".png");
	fs.unlinkSync(path.join(A, "_esq_izq.png")); fs.unlinkSync(path.join(A, "_esq_der.png"));
	console.log("ok", n, "módulos", URL);
})();
