const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 1100;
canvas.height = 750;

// Palet Warna Modern
const BG_COLOR = "#0d0d12", BOX_COLOR = "#050507";
const WHITE = "#f0f0f0", BLUE = "#0077ff", RED = "#ff3131", CYAN = "#00f2ff", GRAY = "#4a4a4f";

// State Global
let mode = "SINGLE";
let t_sim = 0.0;
let is_moving = false;
let points = [];
let m_pos = { x: 0, y: 0 }, m_click = false;

// Kelas Slider Futuristik
class ModernSlider {
    constructor(x, y, w, min, max, label, unit, val) {
        this.x = x; this.y = y; this.w = w;
        this.min = min; this.max = max;
        this.val = val;
        this.label = label; this.unit = unit;
        this.grabbed = false;
    }

    draw() {
        // Background Track
        ctx.fillStyle = "#1a1a24";
        ctx.beginPath();
        ctx.roundRect(this.x, this.y, this.w, 12, 6);
        ctx.fill();

        // Fill Track (Gradient-like)
        let percent = (this.val - this.min) / (this.max - this.min);
        let fillW = this.w * percent;
        
        ctx.fillStyle = BLUE;
        ctx.shadowBlur = 15; ctx.shadowColor = BLUE;
        ctx.beginPath();
        ctx.roundRect(this.x, this.y, fillW, 12, 6);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Knob
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(this.x + fillW, this.y + 6, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = BLUE; ctx.lineWidth = 3; ctx.stroke();

        // Text & Value
        ctx.fillStyle = GRAY; ctx.font = "bold 13px Consolas";
        ctx.fillText(this.label.toUpperCase(), this.x, this.y - 15);
        
        ctx.fillStyle = CYAN; ctx.font = "bold 15px Consolas";
        ctx.fillText(`${this.val.toFixed(1)} ${this.unit}`, this.x + this.w - 70, this.y - 15);
    }

    update(mx, my, click) {
        if (click && mx >= this.x && mx <= this.x + this.w && my >= this.y - 15 && my <= this.y + 25) this.grabbed = true;
        if (!click) this.grabbed = false;
        if (this.grabbed) {
            let rel_x = Math.max(0, Math.min(mx - this.x, this.w));
            this.val = this.min + (rel_x / this.w) * (this.max - this.min);
        }
    }
}

const s_k = new ModernSlider(420, 500, 260, 10, 200, "Konstanta Pegas", "N/m", 100.0);
const s_m = new ModernSlider(420, 580, 260, 0.5, 10, "Massa Beban", "kg", 2.0);

function draw_spring(x, start_y, end_y, segments = 15) {
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 5; ctx.shadowColor = "white";
    ctx.beginPath();
    let px = x, py = start_y;
    ctx.moveTo(px, py);
    for (let i = 1; i <= segments; i++) {
        py = start_y + (i * (end_y - start_y) / segments);
        px = x + (i === segments ? 0 : (i % 2 === 0 ? 22 : -22));
        ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.shadowBlur = 0;
}

// Mouse & Keyboard
window.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    m_pos.x = e.clientX - r.left; m_pos.y = e.clientY - r.top;
});
window.addEventListener('mousedown', () => m_click = true);
window.addEventListener('mouseup', () => m_click = false);
window.addEventListener('keydown', e => {
    if (e.code === "Space") is_moving = !is_moving;
    if (e.key === "1") { mode = "SINGLE"; points = []; }
    if (e.key === "2") { mode = "SERI"; points = []; }
    if (e.key === "3") { mode = "PARALEL"; points = []; }
});

function mainLoop() {
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Fisika Dasar
    let k_eff = (mode === "SINGLE") ? s_k.val : (mode === "SERI" ? s_k.val / 2 : s_k.val * 2);
    let omega = Math.sqrt(k_eff / s_m.val);
    let period = (2 * Math.PI) / omega;
    let pos_y = is_moving ? 40 * Math.cos(omega * t_sim) : 40;
    
    if (is_moving) {
        t_sim += 0.05;
        points.push(pos_y);
        if (points.length > 300) points.shift();
    }

    // Viewport Simulasi
    ctx.fillStyle = BOX_COLOR;
    ctx.beginPath(); ctx.roundRect(50, 50, 1000, 360, 15); ctx.fill();
    ctx.strokeStyle = "#222"; ctx.lineWidth = 3; ctx.stroke();

    let y_base = 210 + pos_y;
    if (mode === "SINGLE") draw_spring(250, 50, y_base);
    else if (mode === "SERI") {
        let mid = 50 + (y_base - 50) / 2;
        draw_spring(250, 50, mid, 10); draw_spring(250, mid, y_base, 10);
    } else if (mode === "PARALEL") {
        draw_spring(210, 50, y_base); draw_spring(290, 50, y_base);
    }

    // Beban
    ctx.fillStyle = RED; ctx.shadowBlur = 20; ctx.shadowColor = RED;
    ctx.beginPath(); ctx.roundRect(250 - 25, y_base, 50, 50, 5); ctx.fill();
    ctx.shadowBlur = 0;

    // Waveform Plot
    if (points.length > 2) {
        ctx.beginPath(); ctx.strokeStyle = CYAN; ctx.lineWidth = 3;
        ctx.shadowBlur = 10; ctx.shadowColor = CYAN;
        points.forEach((p, i) => {
            let x = 450 + i * 1.8, y = 230 + p;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke(); ctx.shadowBlur = 0;
    }

    // --- PANEL UI TERPADU ---
    s_k.update(m_pos.x, m_pos.y, m_click); s_k.draw();
    s_m.update(m_pos.x, m_pos.y, m_click); s_m.draw();

    // 1. Identitas (Kiri)
    ctx.fillStyle = BLUE; ctx.font = "bold 18px Consolas";
    ctx.fillText("■ IDENTITAS MAHASISWA", 50, 460);
    ctx.fillStyle = "#222"; ctx.fillRect(50, 472, 320, 2);

    const identitas = [["Nama", `: Heri Ariyanto`], ["NIM", `: A18.2025.00172`], ["Kelas", `: PJJ UDINUS`]];
    identitas.forEach((row, i) => {
        ctx.fillStyle = GRAY; ctx.font = "15px Consolas"; ctx.fillText(row[0], 50, 510 + i * 30);
        ctx.fillStyle = WHITE; ctx.fillText(row[1], 110, 510 + i * 30);
    });

    // 2. Kontrol (Bawah)
    ctx.fillStyle = CYAN; ctx.font = "bold 18px Consolas";
    ctx.fillText("■ KONTROL & STATUS", 50, 630);
    ctx.fillStyle = "#222"; ctx.fillRect(50, 642, 320, 2);
    
    ctx.fillStyle = WHITE; ctx.font = "14px Consolas";
    ctx.fillText(`MODE: [1]Single [2]Seri [3]Paralel`, 50, 675);
    ctx.fillStyle = is_moving ? RED : CYAN;
    ctx.fillText(`STATUS: ${is_moving ? "RUNNING (PRESS SPACE TO PAUSE)" : "READY (PRESS SPACE TO START)"}`, 50, 705);

    // 3. Data Output (Kanan)
    ctx.fillStyle = CYAN; ctx.font = "bold 18px Consolas";
    ctx.fillText("■ DATA ANALISIS", 730, 460);
    ctx.fillStyle = "#222"; ctx.fillRect(730, 472, 320, 2);

    const output = [
        ["Mode Susunan", `: ${mode}`],
        ["k Efektif", `: ${k_eff.toFixed(2)} N/m`],
        ["Frekuensi Sudut", `: ${omega.toFixed(2)} rad/s`],
        ["Periode (T)", `: ${period.toFixed(2)} s`],
        ["Gaya Hooke (F)", `: ${(k_eff * (Math.abs(pos_y) / 10)).toFixed(2)} N`]
    ];
    output.forEach((row, i) => {
        ctx.fillStyle = GRAY; ctx.font = "15px Consolas"; ctx.fillText(row[0], 730, 510 + i * 30);
        ctx.fillStyle = WHITE; ctx.fillText(row[1], 885, 510 + i * 30);
    });

    requestAnimationFrame(mainLoop);
}

mainLoop();