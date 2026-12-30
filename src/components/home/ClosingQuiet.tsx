import { ArrowUp } from "lucide-react";
import { LogoMedallion } from "./LogoMedallion";

export interface ClosingQuietProps {
  featuredImageSrc?: string;
  featuredMobileSrc?: string;
  featuredImageAlt?: string;
  featuredHasAlpha?: boolean;
  featuredAspectRatio?: string;
  isMotionPaused?: boolean;
  onReturnTop: () => void;
}

const FOOTER_LINKS = [
  { href: "#asana-categories", label: "Poses" },
  { href: "#about", label: "About" },
  { href: "#schedule", label: "Schedule" },
  { href: "#pricing", label: "Pricing" },
  { href: "#author", label: "About the Author" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
] as const;

/**
 * Calm closing section and footer featuring the real seated cutout photograph
 * with no frame, no gradient blob, and the exact supplied Samatva Yoga logo.
 */
export function ClosingQuiet({
  featuredImageSrc,
  featuredMobileSrc,
  featuredImageAlt = "Samatva Yoga seated closing pose photograph",
  featuredHasAlpha = true,
  featuredAspectRatio = "0.8769",
  onReturnTop,
}: ClosingQuietProps) {
  return (
    <footer
      id="closing"
      className="relative z-30 w-full overflow-x-clip border-t border-samatva-linen bg-samatva-surface text-samatva-ink"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div
          className={`flex flex-col items-center gap-10 ${
            featuredImageSrc
              ? "lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16"
              : ""
          }`}
        >
          <div
            className={`flex flex-col items-center text-center ${
              featuredImageSrc ? "lg:items-start lg:text-left" : ""
            }`}
          >
            <button
              type="button"
              onClick={onReturnTop}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 border-b border-samatva-burgundy/40 px-1 text-sm font-medium text-samatva-burgundy transition-colors hover:border-samatva-burgundy hover:text-samatva-burgundy-deep"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>Return to the beginning</span>
            </button>
          </div>
        </div>

        <div className="mt-14 border-t border-samatva-linen pt-8">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:justify-start"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[44px] items-center text-sm text-samatva-muted transition-colors hover:text-samatva-burgundy"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-samatva-linen/70 pt-6 text-center text-xs leading-relaxed text-samatva-muted sm:flex-row sm:text-left">
            <p>
              © {new Date().getFullYear()} Samatva Yoga. All rights reserved.
            </p>
            <p>
              Policies (Privacy, Terms, Cancellation &amp; Refund, Health
              Disclaimer, Health Consent):{" "}
              <span className="font-medium text-samatva-ink">
                placeholder — to be added
              </span>
              .
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
