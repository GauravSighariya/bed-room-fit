import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";
import { SITE_URL, BRAND, TAGLINE } from "@/lib/site";

const DEFAULT_TITLE = "Will a Bed Fit in My Room? Free Room Size Visualizer (US Sizes)";
const DEFAULT_DESC =
  "Instantly check if a Twin, Queen, King or Cal King bed fits your bedroom. Free to-scale layout + walking clearance. No sign-up.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Identity template: only the homepage carries the "Will It Fit?" brand name,
  // every other page's title stands on its own for higher CTR on its target query.
  title: { default: DEFAULT_TITLE, template: "%s" },
  description: DEFAULT_DESC,
  applicationName: BRAND,
  openGraph: { type: "website", siteName: BRAND, title: DEFAULT_TITLE, description: DEFAULT_DESC, url: SITE_URL },
  twitter: { card: "summary_large_image", title: DEFAULT_TITLE, description: DEFAULT_DESC },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0d9488" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-4VGWD60G0K"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-4VGWD60G0K');
          `}
        </Script>
        {/* Microsoft Clarity */}
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "x7coc0lu00");
          `}
        </Script>
        {/* Grow by Mediavine */}
        <script
          data-grow-initializer=""
          dangerouslySetInnerHTML={{
            __html: `!(function(){window.growMe||((window.growMe=function(e){window.growMe._.push(e);}),(window.growMe._=[]));var e=document.createElement("script");(e.type="text/javascript"),(e.src="https://faves.grow.me/main.js"),(e.defer=!0),e.setAttribute("data-grow-faves-site-id","U2l0ZTo1NWNmZTIxNi1kOWVkLTQ1OTQtYjA4NC01OTYzZTMxOGJhOGQ=");var t=document.getElementsByTagName("script")[0];t.parentNode.insertBefore(e,t);})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 text-white">🛏️</span>
              {BRAND}
            </Link>
            <nav className="text-sm text-slate-500">{TAGLINE}</nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl space-y-2 px-4 py-6">
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              <Link href="/" className="hover:text-teal-700">Home</Link>
              <Link href="/about" className="hover:text-teal-700">About</Link>
              <Link href="/privacy" className="hover:text-teal-700">Privacy</Link>
            </nav>
            <p className="text-xs text-slate-500">
              For planning only. Real fit also depends on doors, closets, windows, and outlets. Mattress dimensions are
              standard US sizes; bed footprints include a typical frame allowance.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
