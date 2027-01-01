// Review copy: the forms show the next page and send nothing.
document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-review]');
  if (!form) return;
  e.preventDefault();
  location.href = form.getAttribute('action') || '/new-homepage/';
});
