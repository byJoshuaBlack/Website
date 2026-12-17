"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type MouseEvent, type RefObject } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { HomeLink } from "@/components/ui/HomeLink";
import { Icon } from "@/components/ui/Icon";
import type { LinkItem } from "@/content/types";

type Props = {
  ref: RefObject<HTMLDialogElement | null>;
  /** The page's header, whose logo and menu button the top row lands on. */
  header: RefObject<HTMLElement | null>;
  links: LinkItem[];
  cta: LinkItem;
  onLeave: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
  onHome: () => void;
  onClose: () => void;
};

// A full-screen carbon overlay with the menu centred both ways, wherever the menu opens.
export function MenuOverlay({ ref, header, links, cta, onLeave, onHome, onClose }: Props) {
  const titleId = useId();
  const logo = useRef<HTMLSpanElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const close = () => {
    ref.current?.close();
    onClose();
  };

  // The browser's top bar takes the page's theme colour, so it turns carbon while the menu is open.
  useEffect(() => {
    const dialog = ref.current;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!dialog || !meta) return;
    const page = meta.content;
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--color-ink").trim();
    const observer = new MutationObserver(() => {
      meta.content = dialog.open ? ink : page;
    });
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    return () => {
      observer.disconnect();
      meta.content = page;
    };
  }, [ref]);

  // The logo and close button open exactly where the page's logo and menu button sit, which differs by page.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const land = (el: HTMLElement | null, target: Element | null | undefined) => {
      if (!el) return;
      const to = target?.getBoundingClientRect();
      const shown = !!to && to.width > 0;
      const { width, height } = el.getBoundingClientRect();
      el.style.left = shown ? `${to.left + (to.width - width) / 2}px` : "";
      el.style.top = shown ? `${to.top + (to.height - height) / 2}px` : "";
      el.style.right = shown ? "auto" : "";
      el.style.translate = shown ? "none" : "";
    };
    const place = () => {
      if (!dialog.open) return;
      land(logo.current, header.current?.querySelector('a[href="/"] > span'));
      land(closeButton.current, header.current?.querySelector('[aria-label="Open menu"]'));
    };
    const observer = new MutationObserver(place);
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [ref, header]);

  return (
    <dialog
      ref={ref}
      data-menu
      aria-labelledby={titleId}
      onClose={onClose}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-paper backdrop:bg-transparent"
    >
      <div className="flex h-full animate-sheet-in flex-col">
        {/* Logo left and close right, with no Search, as the brand asked. */}
        <div className="relative h-(--header-h) shrink-0">
          <HomeLink label="Joshua Black, home" replace onClick={onHome}>
            <span ref={logo} className="absolute left-(--gutter) top-1/2 -translate-y-1/2">
              <Logo decorative className="h-9 lg:h-11" />
            </span>
          </HomeLink>
          <button
            ref={closeButton}
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="absolute right-[calc(var(--gutter)-0.625rem)] top-1/2 grid size-11 -translate-y-1/2 place-items-center"
          >
            <Icon name="close" />
          </button>
        </div>

        {/* A tap or click starts focus here. It follows the buttons above, so keys still start on them. */}
        <h2 id={titleId} tabIndex={-1} className="sr-only">
          Menu
        </h2>

        {/* The bottom padding matches the top row, so the links sit at the centre of the whole screen. */}
        <nav
          aria-label="Main"
          className="gutter flex flex-1 flex-col items-center justify-center overflow-y-auto pb-[max(calc(var(--header-h)+2.5rem),env(safe-area-inset-bottom))] pt-10 text-center"
        >
          <ul className="space-y-5 lg:space-y-6">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} replace onClick={(event) => onLeave(event, link.href)} className="heading-lg link-line-in">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 w-full max-w-xs lg:mt-12">
            <Button href={cta.href} variant="bronze" replace onClick={(event) => onLeave(event, cta.href)}>
              {cta.label}
            </Button>
          </div>
        </nav>
      </div>
    </dialog>
  );
}
