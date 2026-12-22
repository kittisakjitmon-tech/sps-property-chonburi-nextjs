/** ไอคอนในปุ่มเด้งหนึ่งครั้งเมื่อกด (Web Animations API ไม่ต้องโหลดไลบรารี) */
export function popIcon(button: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  button.querySelector('svg')?.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(0.72)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }],
    { duration: 420, easing: 'cubic-bezier(0.22, 0.8, 0.2, 1)' },
  );
}
