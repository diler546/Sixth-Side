export function initPrint() {
  document.getElementById('print-button')?.addEventListener('click', () => {
    window.print();
  });
}
