import type { Metadata } from "next";
import "../(site)/fonts.css";
import "./rdi.css";

const url = "https://www.ryanzhang.work/rdi";
const title = "Ryan Zhang — Selected graphic & web design";
const description =
  "A launch page for CoolDrip, an OFX course project at USC, Peeko’s social preview and Digo’s bilingual website.";
const image = {
  url: `${url}/selected-work.jpg`,
  width: 1200,
  height: 630,
  alt: "Ryan Zhang’s selected work, with CoolDrip, OFX, Peeko and Digo.",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: { index: false, follow: false },
  openGraph: { type: "website", url, title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

// The shared link opens the selection directly, outside the main site's navigation.
export default function SelectedWorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
