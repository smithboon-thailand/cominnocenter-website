/**
 * ตัวกลางของการเปลี่ยนหน้าแบบภาพต่อเนื่อง — ใช้ร่วมระหว่าง TransitionLink (เริ่ม) กับ RouteTransition (จบ)
 * แยกเป็นไฟล์ธรรมดาเพราะสองฝั่งอยู่คนละ component และต้องเห็นตัวแปรเดียวกัน
 */

type VTDocument = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> };
};

let settle: (() => void) | null = null;

/** เรียกจาก RouteTransition เมื่อ pathname เปลี่ยนและหน้าใหม่วาดแล้ว */
export function settleRouteTransition() {
  const fn = settle;
  settle = null;
  fn?.();
}

/**
 * เริ่มเปลี่ยนหน้าแบบภาพต่อเนื่อง — คืน false ถ้าเครื่องนี้ไม่ควรทำ (ผู้เรียกต้องปล่อยให้ลิงก์ทำงานปกติ)
 */
export function beginRouteTransition(media: HTMLElement, navigate: () => void): boolean {
  const doc = document as VTDocument;
  if (typeof doc.startViewTransition !== "function") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (settle) return false; // มีรอบก่อนค้างอยู่ — ไม่ซ้อน

  const html = document.documentElement;
  media.style.setProperty("view-transition-name", "vt-media");
  html.classList.add("vt-active");

  const cleanup = () => {
    media.style.removeProperty("view-transition-name");
    html.classList.remove("vt-active");
    settle = null;
  };

  try {
    const t = doc.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          // ภาพเก่าถูกถ่ายแล้ว — ถอดชื่อออกจากการ์ดก่อนหน้าใหม่ขึ้น ไม่งั้นชื่อจะซ้ำกับภาพหัวของหน้าใหม่
          media.style.removeProperty("view-transition-name");
          const timer = window.setTimeout(resolve, 1200);
          settle = () => {
            window.clearTimeout(timer);
            resolve();
          };
          navigate();
        })
    );
    t.finished.then(cleanup, cleanup);
  } catch {
    cleanup();
    return false;
  }
  return true;
}
