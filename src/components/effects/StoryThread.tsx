/**
 * เส้นด้ายเล่าเรื่อง (ธ.ค. 2569) — เส้นด้ายแบบเดียวกับในภาพ hero วาดตัวเองลงมาตามขอบซ้ายของเนื้อหา
 * ตามจังหวะที่ผู้อ่านเลื่อน บอกว่าอ่านมาถึงไหนของเรื่องแล้ว
 *
 * **CSS ล้วน ไม่มี JavaScript** — ใช้ scroll-driven animation (`animation-timeline`) ใน globals.css
 * เบราว์เซอร์ที่ไม่รองรับ (Firefox · Safari รุ่นก่อน 26 · เครื่องเก่า) กฎ `@supports` ไม่เข้า
 * เส้นจึงไม่ถูกแสดงเลย หน้าเว็บเหมือนเดิมทุกประการ · ตั้งลดการเคลื่อนไหวก็ไม่แสดงเช่นกัน
 *
 * วางเป็นลูกของกล่องที่มี class `story-thread-scope` (กล่องนั้นคือช่วงที่เส้นจะวาดตาม)
 * แสดงเฉพาะจอกว้าง ≥ 1280px ซึ่งมีที่ว่างข้างคอลัมน์เนื้อหา
 */
export default function StoryThread({ color = "var(--pink-500)" }: { color?: string }) {
  return (
    <svg
      aria-hidden
      className="story-thread"
      viewBox="0 0 40 1000"
      preserveAspectRatio="none"
      style={{ "--thread": color } as React.CSSProperties}
    >
      <path
        className="story-thread-track"
        pathLength={1}
        d="M20 0 C 34 120, 6 240, 20 360 S 34 600, 20 720 S 6 900, 20 1000"
      />
      <path
        className="story-thread-ink"
        pathLength={1}
        d="M20 0 C 34 120, 6 240, 20 360 S 34 600, 20 720 S 6 900, 20 1000"
      />
    </svg>
  );
}
