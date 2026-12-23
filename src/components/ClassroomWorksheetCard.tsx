"use client";

import { track, type AnalyticsEvent } from "@/lib/analytics";
import { useConsent } from "@/lib/consent";

const RESOURCES = [
  {
    title: "生徒用・先生用ワークシート",
    description: "A4の生徒用1枚と、教員用進行シート1枚。印刷・PDF保存に対応しています。",
    label: "ワークシートを開く",
    href: "/classroom-worksheet.html",
    pdfHref: "/classroom-worksheet.pdf",
    pdfResource: "worksheet",
    event: "worksheet_open",
  },
  {
    title: "授業の投影スライド",
    description: "そのまま画面に投影できる7枚。教員用の進行メモ付きで、全画面表示や印刷にも対応しています。",
    label: "スライドを開く",
    href: "/classroom-slides.html",
    pdfHref: "/classroom-slides.pdf",
    pdfResource: "slides",
    event: "classroom_slides_open",
  },
  {
    title: "QR付き配布資料",
    description: "無料ガイド・ワークシート・任意の診断へのQRコードを、A4用紙1枚で案内できます。",
    label: "QR配布資料を開く",
    href: "/classroom-qr-handout.html",
    pdfHref: "/classroom-qr-handout.pdf",
    pdfResource: "qr_handout",
    event: "classroom_qr_handout_open",
  },
] as const satisfies readonly {
  title: string;
  description: string;
  label: string;
  href: string;
  pdfHref: string;
  pdfResource: "worksheet" | "slides" | "qr_handout";
  event: Extract<AnalyticsEvent, { name: "worksheet_open" | "classroom_slides_open" | "classroom_qr_handout_open" }>["name"];
}[];

export function ClassroomWorksheetCard() {
  const consent = useConsent();
  return (
    <section className="card" aria-labelledby="classroom-worksheet-title" style={{ background: "var(--brand-soft)", marginBottom: 24 }}>
      <h2 id="classroom-worksheet-title" className="section-title">無料の15分授業用教材</h2>
      <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 16 }}>
        診断や結果の提出は不要。授業でそのまま使えるワークシート、投影スライド、QR配布資料です。
      </p>
      <div style={{ display: "grid", gap: 12 }}>
        {RESOURCES.map((resource, index) => (
          <div key={resource.href} className="card" style={{ margin: 0, padding: 16 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 4, fontSize: 16 }}>{resource.title}</h3>
            <p style={{ fontSize: 14, color: "var(--sub)", marginBottom: 12 }}>{resource.description}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <a className={index === 0 ? "primary-btn" : "secondary-btn"} style={{ minHeight: 44, padding: "10px 16px", fontSize: 14 }}
                href={resource.href} onClick={() => {
                  if (consent === "granted") track({ name: resource.event });
                }}>
                {resource.label} →
              </a>
              <a className="secondary-btn" style={{ minHeight: 44, padding: "10px 16px", fontSize: 14 }}
                href={resource.pdfHref} download onClick={() => {
                  if (consent === "granted") track({ name: "classroom_pdf_download", resource: resource.pdfResource });
                }}>
                PDFをダウンロード ↓
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
