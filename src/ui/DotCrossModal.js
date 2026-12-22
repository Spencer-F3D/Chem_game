// Pure-English Interactive Dot-and-Cross Modal (all 15 Ionic & Covalent diagrams).

import { t } from '../config/i18n.js';
import { DOTCROSS } from '../data/chemistry.js';
import { DotCrossSession, getShellGoal } from '../gameplay/DotCrossEngine.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== null) el.textContent = text;
  return el;
}

function drawElectron(svg, x, y, isCross, color) {
  if (isCross) {
    const s = 5.5;
    svg.appendChild(svgEl('line', { x1: x - s, y1: y - s, x2: x + s, y2: y + s, stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('line', { x1: x - s, y1: y + s, x2: x + s, y2: y - s, stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
  } else {
    svg.appendChild(svgEl('circle', { cx: x, cy: y, r: 5.2, fill: color }));
  }
}

function formatCharge(c) {
  if (c === 0) return '0';
  if (c === 1) return '+';
  if (c === -1) return '−';
  return c > 0 ? `${c}+` : `${Math.abs(c)}−`;
}

export class DotCrossModal {
  constructor() {
    this.root = document.getElementById('dcModal');
    this.sandboxBar = document.getElementById('dcSandboxBar');
    this.select = document.getElementById('dcSelect');
    this.compoundBadge = document.getElementById('dcCompoundBadge');
    this.typeBadge = document.getElementById('dcTypeBadge');
    this.svg = document.getElementById('dcSvg');
    this.controlsList = document.getElementById('dcControlsList');
    this.tally = document.getElementById('dcTally');
    this.hintBox = document.getElementById('dcHintBox');
    this.feedbackBox = document.getElementById('dcFeedback');
    this.feedbackTitle = document.getElementById('dcFeedbackTitle');
    this.feedbackText = document.getElementById('dcFeedbackText');
    this.btnHint = document.getElementById('btnDcHint');
    this.btnCheck = document.getElementById('btnDcCheck');
    this.btnContinue = document.getElementById('btnDcContinue');
    this.btnCloseSandbox = document.getElementById('btnDcCloseSandbox');

    this.session = null;
    this.onResult = null;
    this.onComplete = null;
    this.onCloseSandbox = null;

    this._populateSelect();
    this._bind();
  }

  _populateSelect() {
    this.select.innerHTML = DOTCROSS
      .map((d) => `<option value="${d.id}">${d.compound} (${d.type === 'ionic' ? 'Ionic' : 'Covalent'})</option>`)
      .join('');
  }

  _bind() {
    this.btnHint.addEventListener('click', () => {
      this.hintBox.classList.toggle('hidden');
    });
    this.btnCheck.addEventListener('click', () => this._handleCheck());
    this.btnContinue.addEventListener('click', () => this.close(true));
    this.select.addEventListener('change', () => {
      if (this.select.value) this._loadDiagram(this.select.value);
    });
    this.btnCloseSandbox.addEventListener('click', () => this.close(false));
  }

  open(dcId, { sandbox = false, lang = 'en', onResult = null, onComplete = null, onCloseSandbox = null } = {}) {
    this.onResult = onResult;
    this.onComplete = onComplete;
    this.onCloseSandbox = onCloseSandbox;
    this.sandboxBar.classList.toggle('hidden', !sandbox);
    document.getElementById('lblSandboxDc').textContent = t(lang, 'sandboxDcLabel');
    this.btnCloseSandbox.textContent = t(lang, 'sandboxClose');
    this.select.value = dcId;

    this._loadDiagram(dcId);
    this.root.classList.remove('hidden');
  }

  _loadDiagram(dcId) {
    this.session = new DotCrossSession(dcId);
    this.compoundBadge.textContent = this.session.def.compound;
    this.typeBadge.textContent = this.session.isIonic ? 'Ionic Dot-and-Cross' : 'Covalent Dot-and-Cross';
    this.hintBox.textContent = this.session.def.hint.en;
    this.hintBox.classList.add('hidden');
    this.feedbackBox.classList.add('hidden');
    this.btnCheck.classList.remove('hidden');
    this.btnContinue.classList.add('hidden');
    this._renderAll();
  }

  _renderAll() {
    this._renderSvg();
    this._renderControls();
    this._renderTally();
  }

  _renderSvg() {
    const svg = this.svg;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const s = this.session;

    // 1. Atom shells + symbols + ionic brackets
    s.atoms.forEach((a, idx) => {
      const isCrossAtom = idx % 2 === 1;
      const color = isCrossAtom ? '#fbbf24' : '#38bdf8';

      svg.appendChild(svgEl('circle', {
        cx: a.x, cy: a.y, r: a.r,
        fill: 'rgba(30, 41, 59, 0.38)',
        stroke: color,
        'stroke-width': 2.6,
      }));

      svg.appendChild(svgEl('text', {
        x: a.x, y: a.y + 8,
        'text-anchor': 'middle',
        fill: '#f8fafc',
        'font-size': 26,
        'font-weight': 800,
      }, a.sym));

      // Draw lone pairs at cardinal/free angles away from bonds
      const bondAngles = [];
      for (const b of s.bonds) {
        if (b.a === idx || b.b === idx) {
          const other = s.atoms[b.a === idx ? b.b : b.a];
          bondAngles.push(Math.atan2(other.y - a.y, other.x - a.x));
        }
      }
      const candidateAngles = [-Math.PI / 2, Math.PI / 2, Math.PI, 0];
      const freeAngles = candidateAngles.filter((ang) =>
        bondAngles.every((ba) => Math.abs(Math.atan2(Math.sin(ang - ba), Math.cos(ang - ba))) > 0.65),
      );

      for (let p = 0; p < a.lonePairs; p++) {
        const ang = freeAngles[p] ?? (p * (Math.PI * 2)) / Math.max(1, a.lonePairs);
        const px = a.x + Math.cos(ang) * a.r;
        const py = a.y + Math.sin(ang) * a.r;
        const tx = -Math.sin(ang) * 9;
        const ty = Math.cos(ang) * 9;
        drawElectron(svg, px + tx, py + ty, isCrossAtom, color);
        drawElectron(svg, px - tx, py - ty, isCrossAtom, color);
      }

      // Ionic brackets + superscript charge
      if (s.isIonic && a.bracket) {
        const pad = a.r + 14;
        const top = a.y - pad;
        const bot = a.y + pad;
        const l = a.x - pad;
        const r = a.x + pad;
        const hook = 14;
        const dLeft = `M ${l + hook} ${top} L ${l} ${top} L ${l} ${bot} L ${l + hook} ${bot}`;
        const dRight = `M ${r - hook} ${top} L ${r} ${top} L ${r} ${bot} L ${r - hook} ${bot}`;
        svg.appendChild(svgEl('path', { d: dLeft, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 3 }));
        svg.appendChild(svgEl('path', { d: dRight, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 3 }));
      }
      if (s.isIonic && a.charge !== 0) {
        svg.appendChild(svgEl('text', {
          x: a.x + a.r + 22,
          y: a.y - a.r - 4,
          fill: a.charge > 0 ? '#38bdf8' : '#fbbf24',
          'font-size': 24,
          'font-weight': 800,
        }, formatCharge(a.charge)));
      }
    });

    // 2. Covalent shared pairs drawn along overlap midpoint
    s.bonds.forEach((b) => {
      const a1 = s.atoms[b.a];
      const a2 = s.atoms[b.b];
      const mx = (a1.x + a2.x) / 2;
      const my = (a1.y + a2.y) / 2;
      const dx = a2.x - a1.x;
      const dy = a2.y - a1.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;

      for (let k = 0; k < b.pairs; k++) {
        const offsetAlong = (k - (b.pairs - 1) / 2) * 18;
        const cx = mx + ux * offsetAlong;
        const cy = my + uy * offsetAlong;
        drawElectron(svg, cx + px * 8, cy + py * 8, false, '#38bdf8');
        drawElectron(svg, cx - px * 8, cy - py * 8, true, '#fbbf24');
      }
    });
  }

  _renderControls() {
    const s = this.session;
    this.controlsList.innerHTML = '';

    if (!s.isIonic && s.bonds.length > 0) {
      s.bonds.forEach((b, bIdx) => {
        const symA = s.atoms[b.a].sym;
        const symB = s.atoms[b.b].sym;
        const row = document.createElement('div');
        row.className = 'dc-ctrl-row';
        row.innerHTML = `
          <div class="dc-ctrl-head">
            <span>Shared Bond ${bIdx + 1}: ${symA}–${symB}</span>
            <span class="mono">${b.pairs} pair${b.pairs > 1 ? 's' : ''}</span>
          </div>
          <div class="dc-steppers">
            <span>Shared Pairs:</span>
            <span class="stepper">
              <button type="button" data-act="bdec">−</button>
              <span class="mono">${b.pairs}</span>
              <button type="button" data-act="binc">+</button>
            </span>
          </div>
        `;
        row.querySelector('[data-act="bdec"]').addEventListener('click', () => {
          s.setBondPairs(bIdx, b.pairs - 1);
          this._renderAll();
        });
        row.querySelector('[data-act="binc"]').addEventListener('click', () => {
          s.setBondPairs(bIdx, b.pairs + 1);
          this._renderAll();
        });
        this.controlsList.appendChild(row);
      });
    }

    s.atoms.forEach((a, idx) => {
      const row = document.createElement('div');
      row.className = 'dc-ctrl-row';
      const chargePart = s.isIonic
        ? `
          <button type="button" class="btn-chip" data-act="brk">${a.bracket ? '[ ] ON' : '[ ] OFF'}</button>
          <span class="stepper">
            <span>Charge</span>
            <button type="button" data-act="cdec">−</button>
            <span class="mono">${formatCharge(a.charge)}</span>
            <button type="button" data-act="cinc">+</button>
          </span>
        `
        : '';

      row.innerHTML = `
        <div class="dc-ctrl-head">
          <span>${s.isIonic ? 'Ion' : 'Atom'} ${idx + 1}: ${a.sym}</span>
          <span class="mono">${s.getAtomOuterElectrons(idx)} e⁻ outer</span>
        </div>
        <div class="dc-steppers">
          ${chargePart}
          <span class="stepper">
            <span>Lone Pairs</span>
            <button type="button" data-act="ldec">−</button>
            <span class="mono">${a.lonePairs}</span>
            <button type="button" data-act="linc">+</button>
          </span>
        </div>
      `;

      if (s.isIonic) {
        row.querySelector('[data-act="brk"]').addEventListener('click', () => {
          s.toggleAtomBracket(idx);
          this._renderAll();
        });
        row.querySelector('[data-act="cdec"]').addEventListener('click', () => {
          s.setAtomCharge(idx, a.charge - 1);
          this._renderAll();
        });
        row.querySelector('[data-act="cinc"]').addEventListener('click', () => {
          s.setAtomCharge(idx, a.charge + 1);
          this._renderAll();
        });
      }
      row.querySelector('[data-act="ldec"]').addEventListener('click', () => {
        s.setAtomLonePairs(idx, a.lonePairs - 1);
        this._renderAll();
      });
      row.querySelector('[data-act="linc"]').addEventListener('click', () => {
        s.setAtomLonePairs(idx, a.lonePairs + 1);
        this._renderAll();
      });
      this.controlsList.appendChild(row);
    });
  }

  _renderTally() {
    const s = this.session;
    if (s.isIonic) {
      const net = s.getNetCharge();
      const parts = s.atoms.map((a, i) => `${a.sym}${i + 1}: ${formatCharge(a.charge)} (${a.lonePairs * 2} e⁻)`);
      this.tally.textContent = `Net charge: ${net > 0 ? `+${net}` : net} · ${parts.join(' | ')}`;
    } else {
      const parts = s.atoms.map((a, i) => {
        const cur = s.getAtomOuterElectrons(i);
        const goal = getShellGoal(a.sym, s.isSO2);
        return `${a.sym}${i + 1}: ${cur}/${goal} e⁻`;
      });
      this.tally.textContent = `Outer shells: ${parts.join(' · ')}`;
    }
  }

  _handleCheck() {
    const res = this.session.check();
    this.onResult?.(res);

    this.feedbackBox.className = `feedback-box ${res.correct ? 'ok' : 'bad'}`;
    this.feedbackTitle.textContent = res.correct ? 'Diagram Verified!' : 'Check Your Diagram';
    this.feedbackText.textContent = res.feedback;
    this.feedbackBox.classList.remove('hidden');

    if (res.correct) {
      this.btnCheck.classList.add('hidden');
      this.btnContinue.classList.remove('hidden');
    }
  }

  handleKey(code) {
    if (this.root.classList.contains('hidden')) return false;
    if (code === 'Enter' && this.session?.solved) {
      this.close(true);
      return true;
    }
    if (code === 'Escape' && !this.sandboxBar.classList.contains('hidden')) {
      this.close(false);
      return true;
    }
    return false;
  }

  close(completed) {
    this.root.classList.add('hidden');
    if (completed) {
      this.onComplete?.(this.session);
    } else {
      this.onCloseSandbox?.();
    }
  }
}
