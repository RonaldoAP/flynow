
(() => {
  const offer = document.querySelector('#comprar');
  const picker = offer?.querySelector('.dv-offer-picker');
  if (!picker) return;

  const choices = [...picker.querySelectorAll('input[type="radio"]')];
  const cards = [...offer.querySelectorAll('.kt-grid > .kt-card')];
  const visuals = [...offer.querySelectorAll('[data-visual-kit]')];
  if (choices.length !== cards.length || choices.length !== visuals.length) return;

  function updateKit() {
    const active = choices.findIndex((input) => input.checked);
    cards.forEach((card, index) => { card.hidden = index !== active; });
    visuals.forEach((visual, index) => { visual.hidden = index !== active; });
  }

  picker.addEventListener('change', updateKit);
  window.addEventListener('pageshow', updateKit);
  updateKit();
  picker.hidden = false;
  offer.querySelector('.dv-offer-visual').hidden = false;
  offer.classList.add('dv-offer-ready');
})();

