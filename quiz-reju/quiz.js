const main = document.querySelector('#step');
const progress = document.querySelector('progress');
const answers = new Map();
let step = 0;
let timer;
const single = new Set([0, 3, 4, 5, 6, 7, 8]);
const loading = new Set([9, 12]);

function add(parent, type, label, className) {
  const node = document.createElement(type);
  if (label) node.textContent = label;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

function move(target) {
  step = target;
  render();
  document.querySelector('#question').focus();
  window.scrollTo(0, 0);
}

function back() {
  move(loading.has(step - 1) ? step - 2 : step - 1);
}

function offerUrl() {
  const offer = new URL('https://www.divessencebeauty.com.br/ttk/');
  const params = new URLSearchParams(location.search);
  for (const [key, value] of params) {
    if (/^(utm_[a-z0-9_]+|rtkcid|rtkcmpid|rtkck|clickid|ttclid|fbclid|gclid|src)$/i.test(key)) {
      offer.searchParams.append(key, value);
    }
  }
  if (!offer.searchParams.get('src')) offer.searchParams.set('src', 'quiz-reju');
  if (!offer.searchParams.get('clickid') && offer.searchParams.get('rtkcid')) {
    offer.searchParams.set('clickid', offer.searchParams.get('rtkcid'));
  }
  if (!offer.searchParams.get('rtkcid') && offer.searchParams.get('clickid')) {
    offer.searchParams.set('rtkcid', offer.searchParams.get('clickid'));
  }
  return offer.href;
}

function render() {
  clearTimeout(timer);
  main.replaceChildren();
  main.dataset.stage = String(step + 1);
  main.classList.toggle('age', step === 0);
  progress.value = step + 1;
  const [title, ...lines] = copy[step];
  if (step > 0 && !loading.has(step)) add(main, 'button', '‹ Voltar', 'back').onclick = back;
  const heading = add(main, 'h1', title);
  heading.id = 'question';
  heading.tabIndex = -1;

  if (loading.has(step)) {
    const status = add(main, 'p', '', 'status');
    status.setAttribute('role', 'status');
    const meter = add(main, 'progress', '', 'analysis-meter');
    meter.max = lines.length;
    meter.setAttribute('aria-label', title);
    let position = 0;
    const advance = () => {
      if (position === lines.length) return move(step + 1);
      status.textContent = lines[position++];
      meter.value = position;
      timer = setTimeout(advance, 1100);
    };
    advance();
  } else if (single.has(step) || step === 1) {
    add(main, 'p', lines[0], 'subtitle');
    const container = add(main, 'div', '', 'answers');
    const selected = answers.get(step) || new Set();
    const multi = step === 1;
    const note = step === 0 ? lines.at(-1) : null;
    const whyIndex = lines.indexOf('Por que perguntamos');
    const choices = lines.slice(1, whyIndex >= 0 ? whyIndex : note || multi ? -1 : undefined);
    const options = step === 8 ? choices.filter((_, i) => i % 2 === 0) : choices;
    const buttons = options.map((label, index) => {
      const button = add(container, 'button', label, 'answer');
      if (step === 0) {
        const portrait = document.createElement('img');
        portrait.src = '/quiz-reju/img/idade-' + (index + 1) + '.webp';
        portrait.alt = '';
        portrait.width = 384;
        portrait.height = 384;
        button.prepend(portrait);
      }
      if (step === 8) add(button, 'small', choices[index * 2 + 1]);
      if (multi) button.setAttribute('aria-pressed', String(selected.has(label)));
      button.onclick = () => {
        if (!multi) {
          answers.set(step, label);
          move(step + 1);
          return;
        }
        const all = options.at(-1);
        if (label === all) {
          const hadAll = selected.has(all);
          selected.clear();
          if (!hadAll) options.forEach(option => selected.add(option));
        } else {
          selected.has(label) ? selected.delete(label) : selected.add(label);
          selected.delete(all);
          if (selected.size === options.length - 1) selected.add(all);
        }
        answers.set(step, selected);
        buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(selected.has(options[i]))));
        next.disabled = selected.size === 0;
      };
      return button;
    });
    let next;
    if (multi) {
      next = add(main, 'button', 'Continuar', 'action');
      next.disabled = selected.size === 0;
      next.onclick = () => move(step + 1);
    }
    if (note) add(main, 'p', note, 'footnote');
    if (whyIndex >= 0) {
      const box = add(main, 'aside', '', 'why');
      add(box, 'strong', lines[whyIndex]);
      lines.slice(whyIndex + 1).forEach(line => add(box, 'p', line));
    }
  } else {
    const body = lines.filter(line => !line.startsWith('Botão:'));
    if (step === 2) {
      const community = add(main, 'img', '', 'review-map');
      community.src = '/quiz-reju/img/comunidade-divessence.webp';
      community.width = 1080;
      community.height = 608;
      community.alt = 'Ilustração com cinco retratos, linhas de conexão e ícones de reação sobre um mapa-múndi';
    }
    const box = add(main, 'div', '', 'content');
    if (step === 10) {
      body.slice(0, 2).forEach(line => add(box, 'p', line, 'scale-label'));
      const scale = add(box, 'div', '', 'profile-meter');
      scale.setAttribute('aria-hidden', 'true');
      add(box, 'strong', body[2], 'profile-level');
      body.slice(3, 6).forEach(line => add(box, 'p', line));
      const cards = add(box, 'div', '', 'profile-cards');
      for (let i = 6; i < 14; i += 2) {
        const card = add(cards, 'article', '', 'profile-card');
        add(card, 'strong', body[i]);
        add(card, 'p', body[i + 1]);
      }
      add(box, 'p', body[14], 'footnote');
    } else if (step === 11) {
      body.slice(0, 2).forEach(line => add(box, 'p', line));
      const timeline = add(box, 'ol', '', 'timeline');
      const images = ['inicio','hidratacao','textura','tom','firmeza','meta'];
      for (let i = 2; i < body.length - 1; i += 2) {
        const item = add(timeline, 'li', '', 'milestone');
        const img = add(item, 'img');
        img.src = '/quiz-reju/img/plano-' + images[(i - 2) / 2] + '.webp';
        img.alt = '';
        img.loading = 'lazy';
        const detail = add(item, 'div');
        add(detail, 'strong', body[i]);
        add(detail, 'p', body[i + 1]);
      }
      add(box, 'p', body.at(-1), 'footnote');
    } else {
      body.forEach(line => add(box, 'p', line));
    }
    if (step === 13) {
      const cta = add(main, 'a', lines.at(-1).replace('Botão: ', ''), 'action');
      cta.href = offerUrl();
    } else {
      add(main, 'button', 'Continuar', 'action').onclick = () => move(step + 1);
    }
  }
}

render();
