
(() => {
  const section = document.querySelector('#conheca-o-divehair');
  if (!section?.classList.contains('dh26-product')) return;
  const main = section.querySelector('#lfMain');
  const thumbs = [...section.querySelectorAll('.dh26-thumb')];
  const counter = section.querySelector('[data-dh26-count]');
  function updateGallery() {
    const current = thumbs.findIndex((button) => button.firstElementChild.classList.contains('on'));
    thumbs.forEach((button, index) => button.setAttribute('aria-pressed', String(index === current)));
    counter.textContent = `${current + 1} / ${thumbs.length}`;
  }
  thumbs.forEach((button) => button.addEventListener('click', (event) => {
    if (event.target === button) button.firstElementChild.click();
  }));
  new MutationObserver(updateGallery).observe(main, {attributes: true, attributeFilter: ['src']});
  updateGallery();
})();
