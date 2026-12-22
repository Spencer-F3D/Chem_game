// Pure-English Interactive Dot-and-Cross Engine for all 15 DOTCROSS entries.
// Supports both Ionic (brackets, charges, lone pairs) and Covalent (shared bond pairs, lone pairs).

import { DOTCROSS } from '../data/chemistry.js';

const OUTER_GOAL = { H: 2, He: 2, S: 10 }; // SO2 uses expanded-octet 10-e model in this course

export function getShellGoal(sym, isSO2 = false) {
  if (sym === 'H') return 2;
  if (sym === 'S' && isSO2) return 10;
  return 8;
}

export class DotCrossSession {
  constructor(dcId) {
    this.def = DOTCROSS.find((d) => d.id === dcId);
    if (!this.def) throw new Error(`Unknown Dot-and-Cross id: ${dcId}`);

    this.isIonic = this.def.type === 'ionic';
    this.isSO2 = this.def.id === 'dc-so2';
    this.tries = 0;
    this.solved = false;

    // Player editable state
    this.atoms = this.def.atoms.map((a) => ({
      sym: a.sym,
      x: a.x,
      y: a.y,
      r: a.r,
      // Editable fields start neutral/empty
      charge: 0,
      bracket: false,
      lonePairs: 0,
    }));

    this.bonds = (this.def.bonds || []).map((b) => ({
      a: b.a,
      b: b.b,
      pairs: 0, // start empty; player sets 1 (single), 2 (double), or 3 (triple)
    }));
  }

  setAtomCharge(idx, charge) {
    if (this.atoms[idx]) this.atoms[idx].charge = Math.max(-3, Math.min(3, charge));
  }

  toggleAtomBracket(idx) {
    if (this.atoms[idx]) this.atoms[idx].bracket = !this.atoms[idx].bracket;
  }

  setAtomLonePairs(idx, count) {
    if (this.atoms[idx]) this.atoms[idx].lonePairs = Math.max(0, Math.min(4, count));
  }

  setBondPairs(bondIdx, count) {
    if (this.bonds[bondIdx]) this.bonds[bondIdx].pairs = Math.max(0, Math.min(3, count));
  }

  getAtomBondPairs(atomIdx) {
    let sum = 0;
    for (const b of this.bonds) {
      if (b.a === atomIdx || b.b === atomIdx) sum += b.pairs;
    }
    return sum;
  }

  getAtomOuterElectrons(atomIdx) {
    const a = this.atoms[atomIdx];
    if (!a) return 0;
    return (a.lonePairs + this.getAtomBondPairs(atomIdx)) * 2;
  }

  getNetCharge() {
    return this.atoms.reduce((s, a) => s + a.charge, 0);
  }

  check() {
    this.tries++;
    const errors = [];

    if (this.isIonic) {
      for (let i = 0; i < this.def.atoms.length; i++) {
        const target = this.def.atoms[i];
        const cur = this.atoms[i];
        if (!cur.bracket) {
          errors.push(`Add square brackets [ ] around ion ${i + 1} (${target.sym}).`);
          break;
        }
        if (cur.charge !== target.charge) {
          const signStr = target.charge > 0 ? `+${target.charge}` : `${target.charge}`;
          errors.push(`Check the charge on ${target.sym} (ion ${i + 1}): expected ${signStr}.`);
          break;
        }
        if (cur.lonePairs !== target.lonePairs) {
          errors.push(
            target.charge > 0
              ? `${target.sym} loses its outer electrons to form a cation, so draw 0 outer lone pairs here.`
              : `${target.sym} gains electrons to complete its octet (4 lone pairs = 8 outer electrons).`,
          );
          break;
        }
      }
    } else {
      for (let i = 0; i < this.def.bonds.length; i++) {
        const tb = this.def.bonds[i];
        const cb = this.bonds[i];
        if (cb.pairs !== tb.pairs) {
          const symA = this.def.atoms[tb.a].sym;
          const symB = this.def.atoms[tb.b].sym;
          const bondKind = tb.pairs === 1 ? 'single (1 pair)' : tb.pairs === 2 ? 'double (2 pairs)' : 'triple (3 pairs)';
          errors.push(`Check the ${symA}–${symB} bond: it should be a ${bondKind} bond.`);
          break;
        }
      }
      if (errors.length === 0) {
        for (let i = 0; i < this.def.atoms.length; i++) {
          const target = this.def.atoms[i];
          const cur = this.atoms[i];
          if (cur.lonePairs !== target.lonePairs) {
            errors.push(
              `Check lone pairs on ${target.sym} (atom ${i + 1}): it needs ${target.lonePairs} lone pair(s) to complete its outer shell.`,
            );
            break;
          }
        }
      }
    }

    if (errors.length === 0) {
      this.solved = true;
      return {
        correct: true,
        firstTry: this.tries === 1,
        feedback: `Correct! ${this.def.hint.en}`,
      };
    }

    return {
      correct: false,
      feedback: `${errors[0]} Hint: ${this.def.hint.en}`,
    };
  }
}
