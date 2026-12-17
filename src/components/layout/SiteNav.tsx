"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { HomeLink } from "@/components/ui/HomeLink";
import { Icon } from "@/components/ui/Icon";
import type { LinkItem, SearchEntry } from "@/content/types";
import { cartCount, useCart } from "@/lib/cart";
import { MenuOverlay } from "./MenuOverlay";
import { SearchOverlay } from "./SearchOverlay";

type Overlay = "menu" | "search";

type Props = {
  menuLinks: LinkItem[];
  searchIndex: SearchEntry[];
  suggestions: LinkItem[];
  shop: LinkItem;
  /** The cart link's label; the cart shows in the header once it holds something. */
  cartLabel: string;
};

export function SiteNav({ menuLinks, searchIndex, suggestions, shop, cartLabel }: Props) {
  const pathname = usePathname();
  const inCart = cartCount(useCart());
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  // The overlay standing on its own history entry, so Back closes it instead of leaving the page.
  const entry = useRef<Overlay | null>(null);
  const afterBack = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = header.current;
    if (!el) return;

    // The header turns linen as soon as the page moves. The few pixels absorb jitter at the top.
    const onScroll = () => {
      el.dataset.scrolled = String(window.scrollY > 4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    menu.current?.close();
    search.current?.close();

    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    const onPop = () => {
      entry.current = null;
      menu.current?.close();
      search.current?.close();
      const then = afterBack.current;
      afterBack.current = null;
      // The browser puts the page's scroll back just after popstate, so this runs a task later.
      if (then) window.setTimeout(then);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Spreading the state keeps the router's own markers on the new entry.
  const show = (name: Overlay) => {
    (name === "menu" ? menu : search).current?.showModal();
    if (!entry.current) window.history.pushState({ ...window.history.state }, "");
    entry.current = name;
  };

  // Closed by hand (×, Escape, backdrop): step back off the overlay's entry. Safe to call twice.
  const closed = (name: Overlay) => () => {
    if (entry.current !== name) return;
    entry.current = null;
    window.history.back();
  };

  // Links out replace the overlay's entry; one to the page already open just closes the overlay.
  const leave = (event: MouseEvent, href: string) => {
    if (href === pathname) event.preventDefault();
    else entry.current = null;
    if (entry.current) closed(entry.current)();
    menu.current?.close();
    search.current?.close();
  };

  const homeFromMenu = () => {
    if (pathname === "/" && entry.current) {
      entry.current = null;
      afterBack.current = () => window.scrollTo({ top: 0 });
      window.history.back();
      return;
    }
    entry.current = null;
    menu.current?.close();
  };

  // A tap or click starts on the menu's hidden title, so no focus ring lands on a button. Keys keep the default.
  const openMenu = (event: MouseEvent) => {
    show("menu");
    if (event.detail > 0) menu.current?.querySelector<HTMLElement>("h2")?.focus();
  };
  const openSearch = () => show("search");
  // The search takes over the menu's history entry, so one Back still closes it.
  const searchFromMenu = () => {
    menu.current?.close();
    show("search");
  };

  return (
    <>
      <header
        ref={header}
        data-scrolled="false"
        className="sticky top-0 z-40 h-(--header-h) bg-paper text-ink transition-colors duration-300 ease-editorial over-hero:bg-transparent over-hero:text-paper"
      >
        {/* Over the floating hero card the contents clear its top edge and, from md, sit 1.5rem in from its
            sides. On phones on the home page they line up with the button and RISE panel (6px plus a gutter). */}
        <div className="page-width gutter flex h-full items-center justify-between gap-3 transition-[translate,padding] duration-300 ease-editorial max-md:on-home:px-[calc(var(--gutter)+0.375rem)] over-photo:translate-y-5 md:over-photo:px-10 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:over-photo:translate-y-0 lg:over-photo:items-start lg:over-photo:pt-10">
          {/* From xl the menu's links sit in the header itself; narrower screens open them as an overlay. */}
          <div className="hidden items-center gap-7 lg:flex lg:h-9">
            <button type="button" onClick={openMenu} aria-haspopup="dialog" className="flex items-center gap-2 text-body xl:hidden">
              <Icon name="menu" />
              Menu
            </button>
            <nav aria-label="Main" className="hidden xl:block">
              {/* Five links fill the space before the logo at 1280px, so they sit closer until 2xl. */}
              <ul className="flex items-center gap-5 2xl:gap-7">
                {menuLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className="link-line-in whitespace-nowrap text-body"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* On phones over the home hero the logo, cart and menu turn carbon against the bright photo. */}
          <HomeLink label="Joshua Black, home" className="lg:col-start-2 max-md:on-home:text-ink">
            <Logo decorative className="h-9 lg:h-11" />
          </HomeLink>

          {/* Below lg the cart, once it holds something, and the menu sit at the right. */}
          <div className="-mr-2.5 flex items-center max-md:on-home:text-ink lg:hidden">
            {inCart > 0 && (
              <Link
                href="/checkout"
                aria-label={`${cartLabel}, ${inCart}`}
                aria-current={pathname === "/checkout" ? "page" : undefined}
                className="relative grid size-11 place-items-center"
              >
                <Icon name="bag" size={24} />
                <span className="absolute right-0.5 top-1 grid min-w-4 place-items-center rounded-full bg-pine px-1 text-[0.625rem] leading-4 tracking-normal text-paper">
                  {inCart}
                </span>
              </Link>
            )}
            <button type="button" onClick={openMenu} aria-haspopup="dialog" aria-label="Open menu" className="grid size-11 place-items-center">
              <Icon name="menu" size={32} />
            </button>
          </div>

          <div className="col-start-3 hidden items-center justify-end gap-7 lg:flex lg:h-9">
            {inCart > 0 && (
              <Link href="/checkout" className="flex items-center gap-2 text-body">
                <Icon name="bag" />
                {cartLabel} ({inCart})
              </Link>
            )}
            <button type="button" onClick={openSearch} aria-haspopup="dialog" className="flex items-center gap-2 text-body">
              <Icon name="search" />
              Search
            </button>
            <Button
              href={shop.href}
              variant="solid"
              size="compact"
              className="over-photo:border-paper over-photo:bg-paper over-photo:text-ink over-photo:hover:bg-transparent over-photo:hover:text-paper"
            >
              {shop.label}
            </Button>
          </div>
        </div>
      </header>

      <MenuOverlay
        ref={menu}
        links={menuLinks}
        cta={shop}
        onSearch={searchFromMenu}
        onLeave={leave}
        onHome={homeFromMenu}
        onClose={closed("menu")}
      />
      <SearchOverlay ref={search} index={searchIndex} suggestions={suggestions} onLeave={leave} onClose={closed("search")} />
    </>
  );
}
