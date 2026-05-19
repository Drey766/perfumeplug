"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import CartDrawer from "@/components/cart/CartDrawer";
import AuthModal from "@/components/ui/AuthModal";

export default function Navbar() {
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { user, profile, isAdmin, signOut } = useAuth();
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { href: "/shop", label: "Shop" },
    { href: "/shop?category=womens", label: "Women" },
    { href: "/shop?category=mens", label: "Men" },
    { href: "/shop?category=unisex", label: "Unisex" },
    { href: "/blog", label: "Journal" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      {/* ── Top announcement bar ── */}
      <div className="bg-brand-gold/10 border-b border-brand-gold/20 py-2 text-center">
        <p className="text-brand-gold text-xs font-body tracking-widest uppercase">
          Free delivery in Nairobi on orders above KSh 10,000 · Authentic fragrances guaranteed
        </p>
      </div>

      {/* ── Main navbar ── */}
      <nav className="sticky top-0 z-50 bg-brand-black/95 backdrop-blur-md border-b border-brand-mid">
        <div className="container-site flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <span className="font-display text-2xl font-light tracking-[0.15em] text-brand-white">
              PERFUME<span className="text-brand-gold">PLUG</span>
            </span>
            <span className="block text-[9px] font-body tracking-[0.4em] text-brand-muted uppercase -mt-1">
              Kenya
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-brand-muted hover:text-brand-white text-sm font-body tracking-wider uppercase transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-2 text-brand-muted hover:text-brand-white transition-colors"
              aria-label="Wishlist"
            >
              {/* Heart icon */}
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-rose text-white text-[10px] flex items-center justify-center font-body font-semibold">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 text-brand-muted hover:text-brand-white transition-colors"
              aria-label="Open cart"
            >
              {/* Shopping bag icon */}
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-gold text-brand-black text-[10px] flex items-center justify-center font-body font-semibold">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-sm text-brand-muted hover:text-brand-white transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-purple/40 flex items-center justify-center text-brand-purple-light text-xs font-semibold font-body">
                    {(profile?.full_name ?? user.email ?? "U")[0].toUpperCase()}
                  </div>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-brand-dark border border-brand-mid rounded-sm shadow-xl py-1 z-50">
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-brand-gold hover:bg-brand-dark2 font-body"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/wishlist"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-brand-light hover:bg-brand-dark2 font-body"
                    >
                      My Wishlist
                    </Link>
                    <hr className="border-brand-mid my-1" />
                    <button
                      onClick={() => { signOut(); setUserMenuOpen(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-brand-muted hover:text-brand-white hover:bg-brand-dark2 font-body"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setAuthOpen(true)} className="btn-outline text-xs py-2 px-4 hidden sm:inline-flex">
                Sign In
              </button>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 text-brand-muted hover:text-brand-white transition-colors"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="lg:hidden border-t border-brand-mid bg-brand-dark">
            <div className="container-site py-4 flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-brand-light hover:text-brand-white text-sm font-body tracking-wider uppercase py-2"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <button
                  onClick={() => { setAuthOpen(true); setMenuOpen(false); }}
                  className="btn-outline text-xs py-2 w-full mt-2"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Drawers & Modals */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
