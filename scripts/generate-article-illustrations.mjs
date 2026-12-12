import { createRequire } from 'module';
import { randomUUID, createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { getDatabase } from '../lib/database.js';

const myRequire = createRequire('d:/per/Mycortex repo/web/mycortex-main/package.json');
const sharp = myRequire('sharp');

function escapeXml(unsafe) {
  return String(unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderScene(type) {
  if (type === 'compress-images') {
    return `
      <!-- Compression Visual -->
      <g transform="translate(680, 180)">
        <!-- Original Large Card -->
        <rect x="0" y="40" width="280" height="340" rx="20" fill="#1e293b" stroke="#334155" stroke-width="4"/>
        <rect x="25" y="65" width="230" height="160" rx="12" fill="#0f172a" stroke="#475569" stroke-width="2"/>
        <!-- Mountains & Sun -->
        <circle cx="195" cy="115" r="22" fill="#eab308" opacity="0.9"/>
        <path d="M45 205 L115 130 L165 175 L200 145 L245 205 Z" fill="#38bdf8" opacity="0.75"/>
        <text x="35" y="275" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#94a3b8">RAW PHOTO</text>
        <text x="35" y="325" font-family="system-ui, sans-serif" font-size="32" font-weight="800" fill="#f87171">4.8 MB</text>

        <!-- Dynamic Arrow -->
        <g transform="translate(315, 190)">
          <circle cx="50" cy="20" r="42" fill="#eab308" opacity="0.15"/>
          <path d="M20 20 L70 20 M55 5 L75 20 L55 35" fill="none" stroke="#eab308" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="50" y="-12" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#eab308">-92%</text>
        </g>

        <!-- Compressed Output Card -->
        <g transform="translate(450, 40)">
          <rect x="0" y="0" width="280" height="340" rx="20" fill="#1e293b" stroke="#eab308" stroke-width="4"/>
          <rect x="25" y="25" width="230" height="160" rx="12" fill="#0f172a" stroke="#eab308" stroke-width="2"/>
          <circle cx="195" cy="75" r="22" fill="#eab308"/>
          <path d="M45 165 L115 90 L165 135 L200 105 L245 165 Z" fill="#38bdf8"/>
          <!-- Quality Badge -->
          <rect x="155" y="35" width="90" height="28" rx="8" fill="#16a34a"/>
          <text x="200" y="54" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#ffffff">LOSSLESS</text>
          <text x="35" y="235" font-family="system-ui, sans-serif" font-size="20" font-weight="700" fill="#38bdf8">WEBP READY</text>
          <text x="35" y="285" font-family="system-ui, sans-serif" font-size="32" font-weight="800" fill="#4ade80">380 KB</text>
          <path d="M35 315 h210" stroke="#334155" stroke-width="3"/>
        </g>
      </g>
    `;
  }

  if (type === 'merge-pdf') {
    return `
      <!-- PDF Merge Visual -->
      <g transform="translate(700, 190)">
        <!-- Page 1 -->
        <g transform="translate(0, 40) rotate(-6)">
          <rect x="0" y="0" width="180" height="250" rx="14" fill="#1e293b" stroke="#ef4444" stroke-width="3"/>
          <rect x="18" y="18" width="55" height="24" rx="6" fill="#ef4444"/>
          <text x="45" y="35" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#fff">PDF 1</text>
          <line x1="20" y1="70" x2="160" y2="70" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="20" y1="95" x2="140" y2="95" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="20" y1="120" x2="155" y2="120" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
        </g>

        <!-- Page 2 -->
        <g transform="translate(100, 80) rotate(4)">
          <rect x="0" y="0" width="180" height="250" rx="14" fill="#1e293b" stroke="#f59e0b" stroke-width="3"/>
          <rect x="18" y="18" width="55" height="24" rx="6" fill="#f59e0b"/>
          <text x="45" y="35" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#0f172a">PDF 2</text>
          <line x1="20" y1="70" x2="160" y2="70" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
          <line x1="20" y1="95" x2="140" y2="95" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
        </g>

        <!-- Merge Binder Arrow -->
        <g transform="translate(310, 170)">
          <circle cx="35" cy="20" r="38" fill="#eab308" opacity="0.18"/>
          <path d="M10 20 L60 20 M45 5 L65 20 L45 35" fill="none" stroke="#eab308" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Unified Single Merged PDF -->
        <g transform="translate(420, 20)">
          <rect x="0" y="0" width="240" height="320" rx="18" fill="#1e293b" stroke="#22c55e" stroke-width="4"/>
          <rect x="25" y="25" width="190" height="40" rx="10" fill="#22c55e"/>
          <text x="120" y="51" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="800" fill="#ffffff">COMBINED PDF</text>
          <line x1="25" y1="95" x2="215" y2="95" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>
          <line x1="25" y1="125" x2="185" y2="125" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>
          <line x1="25" y1="155" x2="200" y2="155" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>
          <line x1="25" y1="185" x2="160" y2="185" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/>
          <!-- Binding Rings -->
          <circle cx="10" cy="80" r="8" fill="#eab308"/>
          <circle cx="10" cy="160" r="8" fill="#eab308"/>
          <circle cx="10" cy="240" r="8" fill="#eab308"/>
          <!-- Seal of Security -->
          <g transform="translate(130, 230)">
            <circle cx="35" cy="35" r="30" fill="#0f172a" stroke="#22c55e" stroke-width="3"/>
            <path d="M25 35 L33 43 L48 27" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </g>
    `;
  }

  if (type === 'extract-audio') {
    return `
      <!-- Audio Extraction Visual -->
      <g transform="translate(680, 180)">
        <!-- Video Input Reel -->
        <g transform="translate(0, 30)">
          <rect x="0" y="0" width="260" height="320" rx="18" fill="#1e293b" stroke="#8b5cf6" stroke-width="4"/>
          <!-- Video Frame View -->
          <rect x="25" y="25" width="210" height="150" rx="12" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <polygon points="110,80 155,100 110,120" fill="#8b5cf6"/>
          <text x="30" y="225" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#94a3b8">VIDEO SOURCE</text>
          <text x="30" y="270" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#c084fc">MP4 / MKV</text>
        </g>

        <!-- Wave Transfer Arrow -->
        <g transform="translate(290, 170)">
          <circle cx="45" cy="20" r="40" fill="#c084fc" opacity="0.15"/>
          <path d="M15 20 L75 20 M55 5 L80 20 L55 35" fill="none" stroke="#c084fc" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Extracted Audio Equalizer Card -->
        <g transform="translate(410, 30)">
          <rect x="0" y="0" width="310" height="320" rx="18" fill="#1e293b" stroke="#eab308" stroke-width="4"/>
          <!-- Equalizer Spectrum Bars -->
          <g transform="translate(30, 45)">
            <rect x="0" y="50" width="16" height="70" rx="8" fill="#eab308"/>
            <rect x="24" y="20" width="16" height="100" rx="8" fill="#38bdf8"/>
            <rect x="48" y="0" width="16" height="120" rx="8" fill="#c084fc"/>
            <rect x="72" y="30" width="16" height="90" rx="8" fill="#eab308"/>
            <rect x="96" y="10" width="16" height="110" rx="8" fill="#4ade80"/>
            <rect x="120" y="40" width="16" height="80" rx="8" fill="#38bdf8"/>
            <rect x="144" y="15" width="16" height="105" rx="8" fill="#c084fc"/>
            <rect x="168" y="60" width="16" height="60" rx="8" fill="#eab308"/>
            <rect x="192" y="35" width="16" height="85" rx="8" fill="#4ade80"/>
            <rect x="216" y="55" width="16" height="65" rx="8" fill="#38bdf8"/>
          </g>
          <text x="35" y="215" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#38bdf8">AUDIO OUTPUT</text>
          <text x="35" y="265" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#eab308">320 KBPS MP3</text>
          <rect x="35" y="280" width="100" height="20" rx="5" fill="#16a34a"/>
          <text x="85" y="294" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fff">CRYSTAL CLEAR</text>
        </g>
      </g>
    `;
  }

  if (type === 'image-to-text') {
    return `
      <!-- OCR Scanner Visual -->
      <g transform="translate(680, 180)">
        <!-- Scanned Document Card -->
        <g transform="translate(0, 30)">
          <rect x="0" y="0" width="280" height="320" rx="18" fill="#1e293b" stroke="#10b981" stroke-width="4"/>
          <!-- Document lines -->
          <line x1="30" y1="50" x2="250" y2="50" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="30" y1="85" x2="220" y2="85" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="30" y1="120" x2="240" y2="120" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="30" y1="155" x2="190" y2="155" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="30" y1="190" x2="230" y2="190" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="30" y1="225" x2="170" y2="225" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>

          <!-- Laser Scan Beam Effect -->
          <line x1="15" y1="140" x2="265" y2="140" stroke="#10b981" stroke-width="5" stroke-dasharray="10 5"/>
          <rect x="15" y="110" width="250" height="60" fill="#10b981" opacity="0.12"/>
          <circle cx="265" cy="140" r="8" fill="#34d399"/>
          <!-- Label -->
          <rect x="30" y="270" width="130" height="28" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
          <text x="95" y="289" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#10b981">OCR SCANNER</text>
        </g>

        <!-- Arrow -->
        <g transform="translate(310, 170)">
          <circle cx="45" cy="20" r="40" fill="#10b981" opacity="0.15"/>
          <path d="M15 20 L75 20 M55 5 L80 20 L55 35" fill="none" stroke="#10b981" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Editable Text Output Clipboard -->
        <g transform="translate(430, 30)">
          <rect x="0" y="0" width="280" height="320" rx="18" fill="#1e293b" stroke="#eab308" stroke-width="4"/>
          <!-- Clipboard Top Clip -->
          <rect x="90" y="-12" width="100" height="24" rx="8" fill="#eab308"/>
          <!-- Extracted characters snippet -->
          <text x="30" y="70" font-family="monospace" font-size="19" font-weight="700" fill="#f8fafc">Invoice #: 98410</text>
          <text x="30" y="110" font-family="monospace" font-size="19" font-weight="700" fill="#f8fafc">Total: $1,420.00</text>
          <text x="30" y="150" font-family="monospace" font-size="19" font-weight="700" fill="#4ade80">✓ 99.8% Accuracy</text>
          <line x1="30" y1="180" x2="250" y2="180" stroke="#334155" stroke-width="3"/>
          <text x="30" y="225" font-family="system-ui, sans-serif" font-size="17" font-weight="700" fill="#38bdf8">EDITABLE TEXT</text>
          <rect x="30" y="250" width="180" height="38" rx="8" fill="#eab308"/>
          <text x="120" y="275" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#0f172a">COPY CLIPBOARD</text>
        </g>
      </g>
    `;
  }

  if (type === 'video-to-gif') {
    return `
      <!-- Video to GIF Visual -->
      <g transform="translate(680, 180)">
        <!-- Video Stream Frame -->
        <g transform="translate(0, 30)">
          <rect x="0" y="0" width="260" height="320" rx="18" fill="#1e293b" stroke="#ec4899" stroke-width="4"/>
          <!-- Frame Strip Holes -->
          <g fill="#ec4899" opacity="0.6">
            <rect x="15" y="18" width="14" height="12" rx="3"/>
            <rect x="15" y="42" width="14" height="12" rx="3"/>
            <rect x="15" y="66" width="14" height="12" rx="3"/>
            <rect x="15" y="90" width="14" height="12" rx="3"/>
            <rect x="231" y="18" width="14" height="12" rx="3"/>
            <rect x="231" y="42" width="14" height="12" rx="3"/>
            <rect x="231" y="66" width="14" height="12" rx="3"/>
            <rect x="231" y="90" width="14" height="12" rx="3"/>
          </g>
          <rect x="42" y="20" width="176" height="100" rx="10" fill="#0f172a" stroke="#475569" stroke-width="2"/>
          <polygon points="115,55 145,70 115,85" fill="#ec4899"/>
          <text x="35" y="185" font-family="system-ui, sans-serif" font-size="17" font-weight="700" fill="#94a3b8">VIDEO CLIP</text>
          <text x="35" y="235" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#f472b6">60 FPS</text>
          <line x1="35" y1="270" x2="225" y2="270" stroke="#334155" stroke-width="4"/>
        </g>

        <!-- Arrow Loop -->
        <g transform="translate(290, 170)">
          <circle cx="45" cy="20" r="40" fill="#ec4899" opacity="0.15"/>
          <path d="M15 20 L75 20 M55 5 L80 20 L55 35" fill="none" stroke="#ec4899" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Animated GIF Output Card -->
        <g transform="translate(410, 30)">
          <rect x="0" y="0" width="310" height="320" rx="18" fill="#1e293b" stroke="#06b6d4" stroke-width="4"/>
          <!-- Loop Graphic -->
          <g transform="translate(155, 100)">
            <circle cx="0" cy="0" r="55" fill="none" stroke="#06b6d4" stroke-width="8" stroke-dasharray="140 30"/>
            <path d="M45 -15 L60 0 L45 15" fill="none" stroke="#06b6d4" stroke-width="6" stroke-linecap="round"/>
            <text x="0" y="10" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" font-weight="800" fill="#f8fafc">GIF</text>
          </g>
          <text x="35" y="215" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#38bdf8">INFINITE LOOP</text>
          <text x="35" y="260" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#06b6d4">SMOOTH MOTION</text>
          <rect x="35" y="275" width="110" height="22" rx="6" fill="#16a34a"/>
          <text x="90" y="291" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fff">WEB OPTIMIZED</text>
        </g>
      </g>
    `;
  }

  if (type === 'csv-to-json') {
    return `
      <!-- CSV to JSON Visual -->
      <g transform="translate(680, 180)">
        <!-- CSV Table Card -->
        <g transform="translate(0, 30)">
          <rect x="0" y="0" width="280" height="320" rx="18" fill="#1e293b" stroke="#6366f1" stroke-width="4"/>
          <text x="25" y="45" font-family="system-ui, sans-serif" font-size="16" font-weight="800" fill="#818cf8">CSV SPREADSHEET</text>
          <!-- Grid rows -->
          <rect x="25" y="65" width="230" height="35" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <text x="35" y="88" font-family="monospace" font-size="13" font-weight="700" fill="#94a3b8">id, name, status</text>
          
          <rect x="25" y="115" width="230" height="35" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <text x="35" y="138" font-family="monospace" font-size="13" font-weight="700" fill="#f8fafc">1, "Alpha", true</text>
          
          <rect x="25" y="165" width="230" height="35" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <text x="35" y="188" font-family="monospace" font-size="13" font-weight="700" fill="#f8fafc">2, "Beta", true</text>

          <text x="25" y="250" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#818cf8">FLAT ROWS</text>
          <text x="25" y="290" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#c7d2fe">TABULAR DATA</text>
        </g>

        <!-- Arrow -->
        <g transform="translate(310, 170)">
          <circle cx="45" cy="20" r="40" fill="#6366f1" opacity="0.18"/>
          <path d="M15 20 L75 20 M55 5 L80 20 L55 35" fill="none" stroke="#6366f1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- JSON Tree Output Card -->
        <g transform="translate(430, 30)">
          <rect x="0" y="0" width="280" height="320" rx="18" fill="#1e293b" stroke="#eab308" stroke-width="4"/>
          <text x="25" y="45" font-family="system-ui, sans-serif" font-size="16" font-weight="800" fill="#eab308">NESTED JSON</text>
          
          <!-- Code Tree syntax -->
          <rect x="25" y="65" width="230" height="150" rx="10" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <text x="38" y="95" font-family="monospace" font-size="14" font-weight="700" fill="#f87171">[</text>
          <text x="52" y="120" font-family="monospace" font-size="14" font-weight="700" fill="#38bdf8">{"id": 1,</text>
          <text x="66" y="145" font-family="monospace" font-size="14" font-weight="700" fill="#4ade80">"name": "Alpha"}</text>
          <text x="38" y="175" font-family="monospace" font-size="14" font-weight="700" fill="#f87171">]</text>

          <text x="25" y="250" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#38bdf8">API READY</text>
          <text x="25" y="290" font-family="system-ui, sans-serif" font-size="28" font-weight="800" fill="#eab308">TREE OBJECT</text>
        </g>
      </g>
    `;
  }

  // Fallback: WebP vs PNG vs JPG comparison
  return `
    <!-- WebP vs PNG vs JPG Visual -->
    <g transform="translate(680, 180)">
      <!-- JPG Card -->
      <g transform="translate(0, 50)">
        <rect x="0" y="0" width="200" height="280" rx="16" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <text x="25" y="45" font-family="system-ui, sans-serif" font-size="20" font-weight="800" fill="#94a3b8">JPG</text>
        <circle cx="100" cy="115" r="40" fill="#0f172a" stroke="#475569" stroke-width="3"/>
        <circle cx="100" cy="115" r="22" fill="#64748b"/>
        <text x="25" y="200" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#94a3b8">Photos Only</text>
        <text x="25" y="245" font-family="system-ui, sans-serif" font-size="24" font-weight="800" fill="#f87171">850 KB</text>
      </g>

      <!-- PNG Card -->
      <g transform="translate(230, 50)">
        <rect x="0" y="0" width="200" height="280" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/>
        <text x="25" y="45" font-family="system-ui, sans-serif" font-size="20" font-weight="800" fill="#38bdf8">PNG</text>
        <!-- Alpha Checkerboard -->
        <rect x="55" y="75" width="90" height="80" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
        <text x="100" y="122" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#38bdf8">ALPHA</text>
        <text x="25" y="200" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#94a3b8">Transparent</text>
        <text x="25" y="245" font-family="system-ui, sans-serif" font-size="24" font-weight="800" fill="#fb923c">1.4 MB</text>
      </g>

      <!-- WebP Winner Card -->
      <g transform="translate(460, 20)">
        <rect x="0" y="0" width="240" height="330" rx="20" fill="#1e293b" stroke="#eab308" stroke-width="5"/>
        <rect x="25" y="25" width="90" height="32" rx="8" fill="#eab308"/>
        <text x="70" y="47" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="900" fill="#0f172a">WEBP</text>
        <!-- Gauge speed circle -->
        <g transform="translate(120, 140)">
          <circle cx="0" cy="0" r="50" fill="#0f172a" stroke="#eab308" stroke-width="6"/>
          <text x="0" y="10" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" font-weight="900" fill="#4ade80">100</text>
          <text x="0" y="26" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="700" fill="#94a3b8">PERFORMANCE</text>
        </g>
        <text x="30" y="235" font-family="system-ui, sans-serif" font-size="17" font-weight="700" fill="#4ade80">✓ Smallest File</text>
        <text x="30" y="285" font-family="system-ui, sans-serif" font-size="32" font-weight="900" fill="#eab308">110 KB</text>
        <rect x="30" y="295" width="130" height="18" rx="4" fill="#16a34a"/>
        <text x="95" y="308" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="800" fill="#fff">CORE WEB VITALS</text>
      </g>
    </g>
  `;
}

export function generateSvgIllustration({ title, category, type }) {
  const safeTitle = escapeXml(title);
  const safeCat = escapeXml((category || 'ONLINE TOOL').toUpperCase());

  // Multi-line title wrap
  const words = safeTitle.split(' ');
  const titleLines = [];
  let curr = '';
  for (const w of words) {
    if (curr && (curr + ' ' + w).length > 28) {
      titleLines.push(curr);
      curr = w;
    } else {
      curr = curr ? curr + ' ' + w : w;
    }
  }
  if (curr) titleLines.push(curr);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
      <defs>
        <!-- Editorial Background Gradients -->
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b1120"/>
          <stop offset="45%" stop-color="#131c38"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>

        <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffe94a"/>
          <stop offset="100%" stop-color="#eab308"/>
        </linearGradient>

        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.04)" stroke-width="1"/>
        </pattern>
      </defs>

      <!-- Background -->
      <rect width="1600" height="900" fill="url(#bg)"/>
      <rect width="1600" height="900" fill="url(#grid)"/>

      <!-- Ambient Glow Orbs -->
      <circle cx="200" cy="150" r="300" fill="#4056A1" opacity="0.12" filter="blur(60px)"/>
      <circle cx="1300" cy="400" r="350" fill="#d4af37" opacity="0.09" filter="blur(80px)"/>

      <!-- Top Branding Bar -->
      <g transform="translate(100, 100)">
        <rect x="0" y="0" width="8" height="40" rx="4" fill="#eab308"/>
        <text x="24" y="28" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="800" letter-spacing="0.1em" fill="#94a3b8">
          FREEEDITINGTOOLS / <tspan fill="#ffe94a">${safeCat}</tspan>
        </text>
      </g>

      <!-- Main Headline (Left Column) -->
      <g transform="translate(100, 240)">
        ${titleLines.slice(0, 4).map((line, i) => `
          <text x="0" y="${i * 72}" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="800" letter-spacing="-0.03em" fill="#ffffff">
            ${line}
          </text>
        `).join('')}

        <!-- SEO Keyword / Trust Badges -->
        <g transform="translate(0, ${Math.min(titleLines.length, 4) * 72 + 50})">
          <rect x="0" y="0" width="160" height="40" rx="10" fill="rgba(234, 179, 8, 0.14)" stroke="#eab308" stroke-width="1.5"/>
          <text x="80" y="25" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#fde047">
            ⚡ 100% IN-BROWSER
          </text>

          <rect x="180" y="0" width="150" height="40" rx="10" fill="rgba(56, 189, 248, 0.14)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="255" y="25" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#38bdf8">
            🔒 PRIVATE &amp; FAST
          </text>

          <rect x="350" y="0" width="150" height="40" rx="10" fill="rgba(74, 222, 128, 0.14)" stroke="#4ade80" stroke-width="1.5"/>
          <text x="425" y="25" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#4ade80">
            ✓ ZERO INSTALL
          </text>
        </g>
      </g>

      <!-- Right Column Visual Scene -->
      ${renderScene(type)}

      <!-- Bottom Editorial Footer -->
      <g transform="translate(100, 830)">
        <line x1="0" y1="0" x2="1400" y2="0" stroke="rgba(255, 255, 255, 0.12)" stroke-width="1"/>
        <text x="0" y="30" font-family="system-ui, sans-serif" font-size="15" font-weight="600" fill="#64748b">
          FREEEDITINGTOOLS EDITORIAL GUIDE · ORIGINAL TECHNICAL ILLUSTRATION
        </text>
        <text x="1400" y="30" text-anchor="end" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#eab308">
          WWW.FREEEDITINGTOOLS.COM
        </text>
      </g>
    </svg>
  `;
}

async function run() {
  console.log('====================================================');
  console.log('  Generating Unique Illustrations for 7-Day Blog    ');
  console.log('====================================================\n');

  const sql = getDatabase();
  const scheduledPosts = await sql`
    SELECT id, title, slug, category, scheduled_for 
    FROM blog_posts 
    WHERE schedule_state = 'queued' 
    ORDER BY scheduled_for ASC;
  `;

  console.log(`Found ${scheduledPosts.length} queued articles to update.\n`);

  const publicMediaDir = path.resolve(process.cwd(), 'public', 'blog-media');
  if (!fs.existsSync(publicMediaDir)) {
    fs.mkdirSync(publicMediaDir, { recursive: true });
  }

  // Mapping types by topic keywords
  const getSceneType = (title, cat) => {
    const t = (title + ' ' + cat).toLowerCase();
    if (t.includes('compress') && t.includes('image')) return 'compress-images';
    if (t.includes('pdf')) return 'merge-pdf';
    if (t.includes('audio') || t.includes('mp4')) return 'extract-audio';
    if (t.includes('ocr') || t.includes('receipt') || t.includes('text')) return 'image-to-text';
    if (t.includes('gif') || t.includes('video')) return 'video-to-gif';
    if (t.includes('csv') || t.includes('json')) return 'csv-to-json';
    return 'image-formats';
  };

  for (const post of scheduledPosts) {
    const sceneType = getSceneType(post.title, post.category);
    console.log(`- Generating for: "${post.title}" -> Scene: [${sceneType}]`);

    const svg = generateSvgIllustration({
      title: post.title,
      category: post.category,
      type: sceneType
    });

    const webpBuffer = await sharp(Buffer.from(svg))
      .resize(1600, 900)
      .webp({ quality: 90 })
      .toBuffer();

    const mediaId = randomUUID();
    const digest = createHash('sha256').update(webpBuffer).digest('hex');
    const mediaUrl = `/blog-media/${mediaId}.webp`;

    // Save to local disk
    const diskPath = path.join(publicMediaDir, `${mediaId}.webp`);
    fs.writeFileSync(diskPath, webpBuffer);

    // Save to blog_media DB table
    await sql`
      INSERT INTO blog_media (id, filename, mime_type, byte_size, data)
      VALUES (${mediaId}, ${`${post.slug}.webp`}, 'image/webp', ${webpBuffer.length}, ${webpBuffer})
      ON CONFLICT (id) DO NOTHING;
    `;

    // Update blog_posts table with the new unique image
    await sql`
      UPDATE blog_posts 
      SET featured_image = ${mediaUrl},
          image_alt = ${post.title},
          draft = jsonb_set(
            jsonb_set(COALESCE(draft, '{}'::jsonb), '{featuredImage}', to_jsonb(${mediaUrl}::text)),
            '{imageAlt}', to_jsonb(${post.title}::text)
          )
      WHERE id = ${post.id};
    `;

    console.log(`  ✓ Saved: ${mediaUrl} (${(webpBuffer.length / 1024).toFixed(1)} KB)`);
  }

  console.log('\nAll 7 articles successfully updated with unique custom cover illustrations!');
  process.exit(0);
}

run().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
