"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * พับเนื้อหารองไว้หลังปุ่ม **เฉพาะจอเล็ก** — จอ md ขึ้นไปแสดงครบเสมอและไม่มีปุ่ม
 *
 * ใช้กับประวัติผู้นำบนหน้า /about (ธ.ค. 2569): ส่วนนี้ยาว 10 จอมือถือเพราะประวัติ
 * การศึกษา งาน และข่าวของทั้งสามท่านกางครบ ผู้อ่านที่จะไปดูทีมหรือพันธมิตรต้องเลื่อนผ่านทั้งหมด
 *
 * เนื้อหาที่พับยังอยู่ใน HTML ครบ (ซ่อนด้วย CSS ไม่ได้ถอดออก) — บอตและตัวตรวจอ่านได้เหมือนเดิม
 * และไม่มี JS ก็ยังกางได้เพราะค่าเริ่มต้นฝั่งเซิร์ฟเวอร์คือ "ซ่อนบนจอเล็ก" ผ่าน class เท่านั้น
 * → จึงใส่ <noscript> บังคับให้แสดงเมื่อไม่มี JS
 */
export default function MobileCollapse({
  children,
  more,
  less,
}: {
  children: ReactNode;
  more: string;
  less: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-4 md:mt-0">
      <noscript>
        <style>{`[data-mobile-collapse]{display:block !important}`}</style>
      </noscript>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={id}
        className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-pink-700 transition-colors duration-150 ease-brand hover:text-pink-900 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--pink-100)] md:hidden"
      >
        {open ? less : more}
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className={`h-5 w-5 transition-transform duration-150 ease-brand motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={id} data-mobile-collapse className={open ? "block" : "hidden md:block"}>
        {children}
      </div>
    </div>
  );
}
