import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "나의 전투력 측정기 | 스카우터",
  description: "당신의 숨겨진 전투력을 측정하세요! 드래곤볼 스타일로 당신만의 전투력과 특수능력을 확인해보세요.",
  keywords: ["전투력", "드래곤볼", "스카우터", "테스트", "전투력측정"],
  openGraph: {
    title: "나의 전투력 측정기 | 스카우터",
    description: "당신의 숨겨진 전투력을 측정하세요!",
    type: "website",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "나의 전투력 측정기",
    description: "당신의 숨겨진 전투력을 측정하세요!",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Noto+Sans+KR:wght@400;700;900&family=Orbitron:wght@400;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
