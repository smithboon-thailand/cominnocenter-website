import type { Locale } from "@/lib/locale";

/**
 * ตราพระเกี้ยว + ข้อความสังกัด — บอกผู้อ่านว่าศูนย์ฯ อยู่ใต้คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย
 *
 * ไฟล์ตราตัดมาจากโลโก้จุฬาฯ ฉบับทางการที่ผู้ใช้เก็บไว้ (Drive "Logo Chula.png") ไม่ได้ดึงจากอินเทอร์เน็ต
 * และไม่แก้สีหรือสัดส่วน · ใน Header วางคู่โลโก้ศูนย์ฯ โดยมีเส้นคั่นและระยะเว้น ไม่ซ้อนหรือชิดติดกัน
 * (ผู้ใช้สั่งทำ 16 ธ.ค. · ยังไม่ได้เทียบกับคู่มืออัตลักษณ์ของมหาวิทยาลัย)
 * ตราเป็นสีชมพูบนพื้นโปร่ง รายละเอียดด้านในเป็นช่องโปร่ง จึงต้องอยู่บนพื้นสว่างเท่านั้น
 * — บนพื้นเข้ม (Footer) ใช้ variant "plate" ที่รองแผ่นขาวให้
 */
export const PHRA_KIAO_SRC = "/images/logo/chula-phra-kiao.webp";

const COPY = {
  th: {
    alt: "ตราพระเกี้ยว จุฬาลงกรณ์มหาวิทยาลัย",
    label: "หน่วยงานในสังกัด",
    faculty: "คณะนิเทศศาสตร์",
    university: "จุฬาลงกรณ์มหาวิทยาลัย",
  },
  en: {
    alt: "Phra Kiao emblem of Chulalongkorn University",
    label: "A centre of",
    faculty: "Faculty of Communication Arts",
    university: "Chulalongkorn University",
  },
  zh: {
    alt: "朱拉隆功大学校徽",
    label: "隶属于",
    faculty: "传播艺术学院",
    university: "朱拉隆功大学",
  },
} as const;

/** alt ของตรา — ให้ Header ใช้ข้อความชุดเดียวกัน */
export const PHRA_KIAO_ALT: Record<Locale, string> = { th: COPY.th.alt, en: COPY.en.alt, zh: COPY.zh.alt };

type Props = {
  locale?: Locale;
  /**
   * "kicker" = ตราเล็กคู่ป้ายสีชมพูเหนือหัวเรื่อง (hero หน้าแรก)
   * "block"  = ตราใหญ่ + ป้าย + ชื่อคณะและมหาวิทยาลัยสองบรรทัด (หน้า about)
   * "plate"  = เหมือน block แต่ตรารองแผ่นขาว สำหรับพื้นเข้ม (Footer)
   */
  variant?: "kicker" | "block" | "plate";
  className?: string;
};

function Emblem({ alt, className }: { alt: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ไฟล์เดียวขนาดเล็ก ไม่ต้องการ srcset
    <img src={PHRA_KIAO_SRC} alt={alt} width={318} height={480} decoding="async" className={className} />
  );
}

export default function ChulaAffiliation({ locale = "th", variant = "block", className = "" }: Props) {
  const t = COPY[locale];
  const joined = locale === "zh" ? `${t.university}${t.faculty}` : `${t.faculty} ${t.university}`;

  if (variant === "kicker") {
    return (
      <p className={`flex items-center gap-3 text-[13px] font-medium leading-[1.4] tracking-[0.12em] text-pink-500 ${className}`}>
        <Emblem alt={t.alt} className="h-11 w-auto shrink-0" />
        <span>{locale === "en" ? `${t.faculty}, ${t.university}` : joined}</span>
      </p>
    );
  }

  const dark = variant === "plate";
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {dark ? (
        <span className="flex shrink-0 items-center justify-center rounded-lg bg-white p-2">
          <Emblem alt={t.alt} className="h-14 w-auto" />
        </span>
      ) : (
        <Emblem alt={t.alt} className="h-20 w-auto shrink-0" />
      )}
      <p className="text-[15px] leading-[1.5]">
        <span className={`block text-[13px] font-medium tracking-[0.08em] ${dark ? "text-neutral-400" : "text-ink-500"}`}>
          {t.label}
        </span>
        <span className={`block font-medium ${dark ? "text-white" : "text-ink-900"}`}>
          {locale === "zh" ? t.university : t.faculty}
        </span>
        <span className={`block ${dark ? "text-neutral-300" : "text-ink-700"}`}>
          {locale === "zh" ? t.faculty : t.university}
        </span>
      </p>
    </div>
  );
}
