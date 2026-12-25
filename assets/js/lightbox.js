// Click a figure to see it uncropped; click again or press Esc to close.
(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  const full = dialog.appendChild(document.createElement('img'));
  document.body.append(dialog);
  document.addEventListener('click', (event) => {
    const img = event.target.closest('.zoom')?.querySelector('img');
    if (!img) return;
    full.src = img.src;
    full.alt = img.alt;
    dialog.showModal();
  });
  dialog.addEventListener('click', () => dialog.close());
})();
