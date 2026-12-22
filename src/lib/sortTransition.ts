/**
 * เปลี่ยนลำดับรายการแบบเห็นแต่ละชิ้นย้ายที่ (View Transitions ของเบราว์เซอร์ ไม่ใช่ไลบรารี)
 * คืน false ถ้าเบราว์เซอร์ไม่รองรับหรือผู้ใช้ตั้งลดการเคลื่อนไหว ให้ผู้เรียกเปลี่ยนค่าตามปกติ
 */
export function runSortTransition(update: () => void, onFinish: () => void): boolean {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const root = document.documentElement;
  root.dataset.sorting = '';
  document.startViewTransition(update).finished.finally(() => {
    delete root.dataset.sorting;
    onFinish();
  });
  return true;
}
