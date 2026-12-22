// Pure-English Chemistry Classification Quiz Modal.
// Only the Sandbox compound selector bar label uses UI chrome i18n.

import { t } from '../config/i18n.js';
import { COMPOUNDS } from '../data/chemistry.js';
import { QuizSession } from '../gameplay/QuizEngine.js';

export class QuizModal {
  constructor() {
    this.root = document.getElementById('quizModal');
    this.sandboxBar = document.getElementById('quizSandboxBar');
    this.select = document.getElementById('quizCompoundSelect');
    this.formulaBadge = document.getElementById('quizFormulaBadge');
    this.stepDots = document.getElementById('quizStepDots');
    this.prompt = document.getElementById('quizPrompt');
    this.optionsWrap = document.getElementById('quizOptions');
    this.feedbackBox = document.getElementById('quizFeedback');
    this.feedbackTitle = document.getElementById('quizFeedbackTitle');
    this.feedbackText = document.getElementById('quizFeedbackText');
    this.btnContinue = document.getElementById('btnQuizContinue');
    this.btnCloseSandbox = document.getElementById('btnQuizCloseSandbox');

    this.session = null;
    this.onComplete = null;
    this.onAnswerEvent = null;
    this.onCloseSandbox = null;
    this.awaitingContinue = false;

    this._populateSelect();
    this._bind();
  }

  _populateSelect() {
    this.select.innerHTML = COMPOUNDS
      .map((c) => `<option value="${c.id}">${c.f} (${c.bond === 1 ? 'Ionic' : c.bond === 2 ? 'Covalent' : 'Metallic'})</option>`)
      .join('');
  }

  _bind() {
    this.btnContinue.addEventListener('click', () => this._handleContinue());
    this.select.addEventListener('change', () => {
      if (this.select.value) this._loadCompound(this.select.value);
    });
    this.btnCloseSandbox.addEventListener('click', () => this.close(false));
  }

  open(compoundId, { sandbox = false, lang = 'en', onAnswerEvent = null, onComplete = null, onCloseSandbox = null } = {}) {
    this.onAnswerEvent = onAnswerEvent;
    this.onComplete = onComplete;
    this.onCloseSandbox = onCloseSandbox;
    this.sandboxBar.classList.toggle('hidden', !sandbox);
    document.getElementById('lblSandboxQuiz').textContent = t(lang, 'sandboxQuizLabel');
    this.btnCloseSandbox.textContent = t(lang, 'sandboxClose');
    this.select.value = compoundId;

    this._loadCompound(compoundId);
    this.root.classList.remove('hidden');
  }

  _loadCompound(compoundId) {
    this.session = new QuizSession(compoundId);
    this.awaitingContinue = false;
    this._renderStep();
  }

  _renderStep() {
    const step = this.session.currentStep();
    if (!step) return;
    this.awaitingContinue = false;
    this.feedbackBox.classList.add('hidden');

    this.formulaBadge.textContent = this.session.compound.f;
    this.stepDots.innerHTML = this.session.steps
      .map((_, i) => `<span class="step-dot ${i < this.session.stepIndex ? 'done' : i === this.session.stepIndex ? 'active' : ''}"></span>`)
      .join('');

    this.prompt.textContent = step.prompt;
    this.optionsWrap.innerHTML = '';
    step.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.innerHTML = `<span class="opt-key">[${idx + 1}]</span><span>${opt.label}</span>`;
      btn.addEventListener('click', () => this._pickOption(idx, btn));
      this.optionsWrap.appendChild(btn);
    });
  }

  _pickOption(idx, btnEl) {
    if (this.awaitingContinue) return;
    const res = this.session.submitOption(idx);
    if (!res) return;

    this.onAnswerEvent?.(res);

    if (res.correct) {
      this.awaitingContinue = true;
      btnEl.classList.add('is-correct');
      this.optionsWrap.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      this.feedbackBox.className = 'feedback-box ok';
      this.feedbackTitle.textContent = res.isLastStep ? 'Correct · Compound Cleared!' : 'Correct!';
      this.feedbackText.textContent = res.explanation;
      this.btnContinue.textContent = res.isLastStep ? 'Finish [Enter]' : 'Next Step [Enter]';
    } else {
      btnEl.classList.add('is-wrong');
      btnEl.disabled = true;
      this.feedbackBox.className = 'feedback-box bad';
      this.feedbackTitle.textContent = res.isTrap ? `Misconception Alert: ${res.trapName}` : 'Check the Chemistry';
      this.feedbackText.textContent = res.explanation;
      this.btnContinue.classList.add('hidden');
      this.feedbackBox.classList.remove('hidden');
      return;
    }

    this.btnContinue.classList.remove('hidden');
    this.feedbackBox.classList.remove('hidden');
  }

  _handleContinue() {
    if (!this.awaitingContinue) return;
    const hasNext = this.session.advance();
    if (hasNext) {
      this._renderStep();
    } else {
      this.close(true);
    }
  }

  handleKey(code) {
    if (this.root.classList.contains('hidden')) return false;
    if (code >= 'Digit1' && code <= 'Digit4') {
      const idx = Number(code.slice(-1)) - 1;
      const btns = this.optionsWrap.querySelectorAll('button');
      if (btns[idx] && !btns[idx].disabled) btns[idx].click();
      return true;
    }
    if (code === 'Enter' && this.awaitingContinue) {
      this._handleContinue();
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
