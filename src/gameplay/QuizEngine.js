// Pure-English Multi-Step Chemistry Classification Engine (F4E Syllabus).
// Never reads .zh fields — all prompts, options, and explanations are English only.

import {
  COMPOUNDS,
  ELECTRON_BEHAVIOUR_OPTIONS,
  GIANT_IDS,
  NH4CL_ELECTRON_BEHAVIOUR_OPTIONS,
} from '../data/chemistry.js';

const COMP_OPTIONS = [
  { v: 1, label: 'Metal + non-metal' },
  { v: 2, label: 'Non-metals only' },
  { v: 3, label: 'Metal only' },
];

const BOND_OPTIONS = [
  { v: 1, label: 'Ionic bond' },
  { v: 2, label: 'Covalent bond' },
  { v: 3, label: 'Metallic bond' },
];

const STRUCT_OPTIONS = [
  { v: 'lattice', label: 'Giant ionic lattice' },
  { v: 'simplemol', label: 'Simple molecular structure' },
  { v: 'giantcov', label: 'Giant covalent network' },
  { v: 'metallic', label: 'Giant metallic lattice' },
];

function compExplanation(c) {
  if (c.id === 'nh4cl') {
    return `${c.f} contains only non-metals (N, H, Cl), yet it is ionic because it is built from NH₄⁺ and Cl⁻ ions.`;
  }
  if (c.comp === 1) return `${c.f} combines a metal and a non-metal, which typically transfers electrons to form ions.`;
  if (c.comp === 2) return `${c.f} contains non-metal atoms only.`;
  return `${c.f} consists of metal atoms only.`;
}

function ebehExplanation(c) {
  if (c.id === 'nh4cl') {
    return `In ${c.f}, covalent N–H bonds hold NH₄⁺ together, while electrostatic attraction between NH₄⁺ and Cl⁻ ions holds the lattice.`;
  }
  if (c.ebeh === 1) return `In ${c.f}, outer-shell electrons are transferred from metal atoms to non-metal atoms, forming oppositely charged ions.`;
  if (c.ebeh === 2) return `In ${c.f}, non-metal atoms share pairs of outer-shell electrons so each atom reaches a stable outer shell.`;
  return `In ${c.f}, metal atoms release outer electrons into a sea of delocalised electrons around positive metal ions.`;
}

function bondExplanation(c) {
  if (c.bond === 1) return `${c.f} is held together by ionic bonding — electrostatic attraction between oppositely charged ions.`;
  if (c.bond === 2) return `${c.f} is held together by covalent bonding — shared pairs of outer electrons between non-metal atoms.`;
  return `${c.f} is held together by metallic bonding — electrostatic attraction between positive metal ions and delocalised electrons.`;
}

function structTarget(c) {
  if (c.struct) return c.struct;
  if (c.bond === 1) return 'lattice';
  if (c.bond === 3) return 'metallic';
  return GIANT_IDS.has(c.id) ? 'giantcov' : 'simplemol';
}

function structExplanation(c, target) {
  if (target === 'lattice') {
    return `${c.f} forms a giant ionic lattice of alternating positive and negative ions — there are no separate molecules.`;
  }
  if (target === 'giantcov') {
    return `${c.f} forms a giant covalent network of atoms joined continuously by covalent bonds, giving a very high melting point.`;
  }
  if (target === 'metallic') {
    return `${c.f} forms a giant metallic lattice of positive ions in a sea of delocalised electrons.`;
  }
  return `${c.f} forms a simple molecular structure: strong covalent bonds inside each molecule, weak intermolecular forces between molecules.`;
}

function buildPairsStep(c) {
  const { sym, lone, bond } = c.pairs;
  const correctKey = `${lone}:${bond}`;
  const candidates = [
    { lone, bond },
    { lone: bond, bond: lone },
    { lone: Math.max(0, lone + 1), bond: Math.max(1, bond - 1) },
    { lone: lone + 2, bond },
    { lone: 0, bond: bond + lone },
    { lone, bond: bond + 1 },
  ];
  const seen = new Set();
  const options = [];
  for (const cand of candidates) {
    const key = `${cand.lone}:${cand.bond}`;
    if (seen.has(key)) continue;
    seen.add(key);
    options.push({
      v: key,
      label: `${cand.lone} lone pair${cand.lone === 1 ? '' : 's'}, ${cand.bond} bond pair${cand.bond === 1 ? '' : 's'}`,
      correct: key === correctKey,
    });
    if (options.length === 4) break;
  }

  return {
    id: 'pairs',
    prompt: `Around the ${sym} atom in ${c.f}, how many lone pairs and bond pairs are there?`,
    options,
    answer: correctKey,
    explain: `Around ${sym} in ${c.f}, there are ${lone} lone pair(s) and ${bond} shared bond pair(s) — ${(lone + bond) * 2} outer-shell electrons in total.`,
  };
}

export function buildQuizSteps(compound) {
  const c = typeof compound === 'string'
    ? COMPOUNDS.find((x) => x.id === compound)
    : compound;
  if (!c) throw new Error(`Unknown compound: ${compound}`);

  const steps = [];

  // Step 1: Element composition
  steps.push({
    id: 'comp',
    prompt: `What types of elements make up ${c.f}?`,
    options: COMP_OPTIONS.map((o) => ({ v: o.v, label: o.label, correct: o.v === c.comp })),
    answer: c.comp,
    explain: compExplanation(c),
  });

  // Step 2: Electron behaviour
  const ebOpts = c.id === 'nh4cl' ? NH4CL_ELECTRON_BEHAVIOUR_OPTIONS : ELECTRON_BEHAVIOUR_OPTIONS;
  steps.push({
    id: 'ebeh',
    prompt: `How do outer-shell electrons behave in ${c.f}?`,
    options: ebOpts.map((o) => ({ v: o.v, label: o.en, correct: o.v === c.ebeh })),
    answer: c.ebeh,
    explain: ebehExplanation(c),
  });

  // Step 3: Bond type (+ optional misconception distractor)
  const bondOpts = BOND_OPTIONS.map((o) => ({ v: o.v, label: o.label, correct: o.v === c.bond }));
  if (c.trap && c.trap.step === 3) {
    bondOpts.push({
      v: 'trap',
      label: c.trap.en,
      correct: false,
      isTrap: true,
      trapName: c.trap.name?.en || 'Common Misconception',
      trapWhy: c.trap.why?.en || bondExplanation(c),
    });
  }
  steps.push({
    id: 'bond',
    prompt: `Which type of chemical bonding holds ${c.f} together?`,
    options: bondOpts,
    answer: c.bond,
    explain: bondExplanation(c),
  });

  // Step 4: Pairs (strictly simple covalent with pairs data, never giant structures)
  if (c.pairs && c.bond === 2 && !GIANT_IDS.has(c.id)) {
    steps.push(buildPairsStep(c));
  }

  // Step 5: Structure
  const st = structTarget(c);
  steps.push({
    id: 'structure',
    prompt: `What structure does ${c.f} form?`,
    options: STRUCT_OPTIONS.map((o) => ({ v: o.v, label: o.label, correct: o.v === st })),
    answer: st,
    explain: structExplanation(c, st),
  });

  return steps;
}

export class QuizSession {
  constructor(compoundId) {
    this.compound = COMPOUNDS.find((c) => c.id === compoundId);
    if (!this.compound) throw new Error(`Compound not found: ${compoundId}`);
    this.steps = buildQuizSteps(this.compound);
    this.stepIndex = 0;
    this.stepHadWrong = false;
    this.firstTryCount = 0;
    this.wrongCount = 0;
    this.misconceptionsCaught = 0;
    this.completed = false;
  }

  currentStep() {
    return this.steps[this.stepIndex] || null;
  }

  submitOption(optionIndex) {
    const step = this.currentStep();
    if (!step || this.completed) return null;
    const opt = step.options[optionIndex];
    if (!opt) return null;

    if (opt.correct) {
      const firstTry = !this.stepHadWrong;
      if (firstTry) this.firstTryCount++;
      return {
        correct: true,
        firstTry,
        explanation: step.explain,
        isLastStep: this.stepIndex >= this.steps.length - 1,
      };
    }

    this.stepHadWrong = true;
    this.wrongCount++;
    if (opt.isTrap) {
      this.misconceptionsCaught++;
      return {
        correct: false,
        isTrap: true,
        trapName: opt.trapName,
        explanation: opt.trapWhy,
      };
    }

    return {
      correct: false,
      isTrap: false,
      explanation: `Not quite. ${step.explain}`,
    };
  }

  advance() {
    if (this.stepIndex < this.steps.length - 1) {
      this.stepIndex++;
      this.stepHadWrong = false;
      return true;
    }
    this.completed = true;
    return false;
  }
}
