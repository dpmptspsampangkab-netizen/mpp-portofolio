// Gulir halus untuk roda mouse/trackpad. Tanpa pustaka.
// - Hanya menghaluskan gulir halaman; daftar/modal yang bisa digulir sendiri, jendela dialog, dan zoom (Ctrl) dibiarkan bawaan.
// - Sentuhan (HP), keyboard, dan tarik scrollbar tetap bawaan browser.
// - Mati bila pengunjung memilih gerak dikurangi.

const LERP = 0.11; // makin kecil = makin lembut/lambat berhenti
const KALI = 1;    // pengali jarak per putaran roda

const bisaGulirSendiri = (el: Element | null): boolean => {
  for (let e = el; e && e !== document.documentElement && e !== document.body; e = e.parentElement) {
    if (e instanceof HTMLDialogElement && e.open) return true;
    const oy = getComputedStyle(e).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && e.scrollHeight > e.clientHeight + 1) return true;
    if (e instanceof HTMLTextAreaElement) return true;
  }
  return false;
};

export function mulaiGulirHalus(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const doc = document.documentElement;
  let target = window.scrollY;
  let sekarang = window.scrollY;
  let jalan = false;

  const maks = () => Math.max(0, doc.scrollHeight - window.innerHeight);

  const langkah = () => {
    sekarang += (target - sekarang) * LERP;
    if (Math.abs(target - sekarang) < 0.4) {
      sekarang = target;
      jalan = false;
    }
    window.scrollTo({ top: sekarang, behavior: 'instant' as ScrollBehavior });
    if (jalan) requestAnimationFrame(langkah);
  };

  window.addEventListener('wheel', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (bisaGulirSendiri(e.target as Element)) return;
    if (document.querySelector('dialog[open]')) return;

    e.preventDefault();
    let d = e.deltaY;
    if (e.deltaMode === 1) d *= 40;            // baris -> piksel
    else if (e.deltaMode === 2) d *= window.innerHeight; // halaman -> piksel
    if (!jalan) { target = window.scrollY; sekarang = target; }
    target = Math.min(maks(), Math.max(0, target + d * KALI));
    if (!jalan) { jalan = true; requestAnimationFrame(langkah); }
  }, { passive: false });

  // Gulir dari sumber lain (keyboard, scrollbar, tautan #) -> sinkronkan posisi.
  window.addEventListener('scroll', () => {
    if (jalan) return;
    target = sekarang = window.scrollY;
  }, { passive: true });
  window.addEventListener('resize', () => { if (!jalan) target = sekarang = window.scrollY; });
}
