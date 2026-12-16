"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { beginRouteTransition } from "./routeTransition";

/**
 * ลิงก์ที่เปลี่ยนหน้าแบบ "ภาพต่อเนื่อง" (ธ.ค. 2569)
 *
 * กดการ์ดแล้วภาพในการ์ด (ลูกที่ติด `data-vt-media`) ขยายไปเป็นภาพหัวของหน้าปลายทาง
 * (element ที่ติด class `vt-media`) ด้วย View Transitions API ของเบราว์เซอร์
 *
 * หลักความเสถียร
 * - เบราว์เซอร์ที่ไม่มี `document.startViewTransition` (Firefox รุ่นเก่า · Safari ก่อน 18 ·
 *   เครื่องเก่า) **ไม่เข้าเงื่อนไขเลย** ลิงก์ทำงานเป็น <Link> ธรรมดาทุกประการ
 * - ตั้งค่าลดการเคลื่อนไหว · กด Ctrl/⌘/Shift/กลาง (เปิดแท็บใหม่) · ลิงก์ออกนอกเว็บ = ไม่ยุ่ง
 * - ถ้าหน้าใหม่มาช้ากว่า 1.2 วินาที ปล่อยให้เปลี่ยนหน้าไปเลย ไม่ค้างภาพเก่าไว้
 * - HTML ที่ build ออกมาเป็น <a href> ปกติ ไม่มี JS ก็กดได้
 */
export default function TransitionLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  const { onClick, href, ...rest } = props;

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (typeof href !== "string" || !href.startsWith("/")) return;
    const media = e.currentTarget.querySelector<HTMLElement>("[data-vt-media]");
    if (!media) return;
    if (!beginRouteTransition(media, () => router.push(href))) return;
    e.preventDefault();
  };

  return <Link href={href} {...rest} onClick={handle} />;
}
