"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { settleRouteTransition } from "./routeTransition";

/**
 * บอก TransitionLink ว่าหน้าใหม่ขึ้นแล้ว — mount ครั้งเดียวใน root layout แต่ละภาษา
 *
 * ใช้ setTimeout ไม่ใช่ requestAnimationFrame: ระหว่างที่ View Transition รอหน้าใหม่ เบราว์เซอร์
 * **หยุดวาดหน้าจอ** rAF จึงไม่ถูกเรียกเลย สัญญาณจะไม่มีวันมาถึงและการเปลี่ยนหน้าจะค้างจนหมดเวลา 1.2 วินาที
 * (เจอจากการวัดด้วยเบราว์เซอร์จริง ไม่ใช่จากการอ่านโค้ด) · effect นี้รันหลัง React commit หน้าใหม่ลง DOM แล้ว
 * หน่วงสั้นๆ ให้ภาพหัวของหน้าใหม่ถอดรหัสทัน
 */
export default function RouteTransition() {
  const pathname = usePathname();
  useEffect(() => {
    const t = window.setTimeout(settleRouteTransition, 40);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return null;
}
