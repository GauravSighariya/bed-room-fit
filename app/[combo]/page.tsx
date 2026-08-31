import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RoomVisualizer from "@/components/RoomVisualizer";
import {
  BEDS, ROOMS, allCombos, parseCombo, comboSlug, computeFit, formatClearance,
  comboTitle, comboDescription, realWorldNote, bestAlternativeBed, betterRoomsFor,
} from "@/lib/beds";
import { SITE_URL, BRAND } from "@/lib/site";

type Props = { params: Promise<{ combo: string }> };

export function generateStaticParams() {
  return allCombos().map((c) => ({ combo: comboSlug(c.bed.slug, c.w, c.h) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { combo } = await params;
  const c = parseCombo(combo);
  if (!c) return {};
  const fit = computeFit(c.w, c.h, c.bed);
  const title = comboTitle(c.bed, c.w, c.h, fit);
  const description = comboDescription(c.bed, c.w, c.h, fit);
  const url = `${SITE_URL}/${combo}`;
  return {
    title,
    description,
    alternates: { canonical: `/${combo}` },
    openGraph: { title, description, url, siteName: BRAND, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ComboPage({ params }: Props) {
  const { combo } = await params;
  const c = parseCombo(combo);
  if (!c) notFound();

  const { bed, w, h } = c;
  const fit = computeFit(w, h, bed);
  const isGoodFit = fit.tier === "good" || fit.tier === "spacious";

  // How every bed fits in THIS room
  const bedsInRoom = BEDS.map((b) => ({ b, fit: computeFit(w, h, b) }));
  // Same bed in nearby rooms
  const otherRooms = ROOMS.filter(([rw, rh]) => !(rw === w && rh === h)).slice(0, 10);

  // Better alternatives: for a bad fit, the best other bed + best other rooms for THIS bed;
  // for a good fit, whether the room can comfortably handle an even bigger bed.
  const altBed = bestAlternativeBed(w, h, bed.slug);
  const upsizeBed = isGoodFit && altBed && altBed.w * altBed.l > bed.w * bed.l ? altBed : null;
  const betterFitBed = !isGoodFit ? altBed : null;
  const betterRooms = !isGoodFit ? betterRoomsFor(bed, w, h) : [];

  const faq = [
    {
      q: `Will a ${bed.name} bed fit in a ${w}×${h} room?`,
      a: fit.message,
    },
    {
      q: `What are the dimensions of a ${bed.name} bed?`,
      a: `A ${bed.name} mattress is ${bed.w}″ × ${bed.l}″ (about ${(bed.w / 12).toFixed(1)}′ × ${(bed.l / 12).toFixed(1)}′). With a typical frame it occupies roughly ${fit.bedW}″ × ${fit.bedL}″ of floor space.`,
    },
    {
      q: `How much walking space is left?`,
      a: fit.fits
        ? `In a ${w}×${h} room a centered ${bed.name} bed leaves about ${formatClearance(fit.side)} on each side and ${formatClearance(fit.foot)} at the foot of the bed.`
        : `A ${bed.name} bed does not fit in a ${w}×${h} room once a frame is included, so there is no usable walking clearance.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: `${bed.name} bed in a ${w}×${h} room`,
        url: `${SITE_URL}/${combo}`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: `${bed.name} in ${w}×${h} room`, item: `${SITE_URL}/${combo}` },
        ],
      },
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section>
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-teal-700">Home</Link> /{" "}
          <span className="text-slate-700">{bed.name} in {w}×{h} room</span>
        </nav>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Will a {bed.name} Bed Fit in a {w}×{h} Room?
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">{fit.message}</p>
      </section>

      <RoomVisualizer initialBedSlug={bed.slug} initialW={w} initialH={h} />

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Bed dimensions</h2>
          <dl className="space-y-1 text-slate-700">
            <div className="flex justify-between"><dt>Mattress only</dt><dd className="font-medium">{bed.w}″ × {bed.l}″</dd></div>
            <div className="flex justify-between"><dt>With typical frame</dt><dd className="font-medium">{fit.bedW}″ × {fit.bedL}″</dd></div>
          </dl>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Real-world take</h2>
          <p className="text-slate-700">
            {fit.fits
              ? `With about ${formatClearance(fit.minClear)} of clearance at the tightest point, ${realWorldNote(fit.tier)}.`
              : `This mattress doesn't fit a ${w}×${h} room once a frame is included — ${realWorldNote(fit.tier)}.`}
          </p>
        </div>
      </section>

      {(betterFitBed || betterRooms.length > 0 || upsizeBed) && (
        <section>
          <h2 className="mb-3 text-xl font-semibold text-slate-900">Better alternatives</h2>
          <div className="space-y-3">
            {betterFitBed && (
              <p className="text-slate-600">
                Want more breathing room? A{" "}
                <Link href={`/${comboSlug(betterFitBed.slug, w, h)}`} className="font-medium text-teal-700 hover:underline">
                  {betterFitBed.name} bed fits this {w}×{h} room well
                </Link>{" "}
                instead of a {bed.name}.
              </p>
            )}
            {betterRooms.length > 0 && (
              <div>
                <p className="mb-2 text-slate-600">Or keep the {bed.name} and look at a bigger room:</p>
                <div className="flex flex-wrap gap-2.5">
                  {betterRooms.map(([rw, rh]) => (
                    <Link
                      key={`${rw}x${rh}`}
                      href={`/${comboSlug(bed.slug, rw, rh)}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
                    >
                      {bed.name} in a {rw}×{rh} room →
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {upsizeBed && (
              <p className="text-slate-600">
                This room has room to spare — it also comfortably fits a{" "}
                <Link href={`/${comboSlug(upsizeBed.slug, w, h)}`} className="font-medium text-teal-700 hover:underline">
                  {upsizeBed.name} bed
                </Link>
                {" "}if you want to size up.
              </p>
            )}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xl font-semibold text-slate-900">How every bed size fits in a {w}×{h} room</h2>
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 font-semibold">Bed</th>
                <th className="px-4 py-2 font-semibold">Mattress</th>
                <th className="px-4 py-2 font-semibold">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bedsInRoom.map(({ b, fit: f }) => (
                <tr key={b.slug} className={b.slug === bed.slug ? "bg-teal-50/60" : ""}>
                  <td className="px-4 py-2 font-medium">
                    <Link href={`/${comboSlug(b.slug, w, h)}`} className="text-teal-700 hover:underline">{b.name}</Link>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{b.w}×{b.l}″</td>
                  <td className="px-4 py-2 text-slate-700">{f.title}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Will a {bed.name} fit in other room sizes?</h2>
        <div className="flex flex-wrap gap-2.5">
          {otherRooms.map(([rw, rh]) => (
            <Link
              key={`${rw}x${rh}`}
              href={`/${comboSlug(bed.slug, rw, rh)}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
            >
              {rw}×{rh} room →
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold text-slate-900">Frequently asked questions</h2>
        <div className="space-y-4">
          {faq.map((f) => (
            <div key={f.q} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold text-slate-900">{f.q}</h3>
              <p className="mt-1 text-slate-600">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
