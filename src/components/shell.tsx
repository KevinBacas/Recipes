"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarPlus, ShoppingBasket, LogOut, CookingPot } from "lucide-react";
import { signOut } from "@/app/actions";
import clsx from "clsx";
import { useState, useTransition } from "react";
import { ErrorMessage, Spinner } from "./ui";

const links = [
  { href: "/recettes", label: "Recettes", icon: BookOpen },
  { href: "/preparer", label: "Préparer", icon: CalendarPlus },
  { href: "/courses", label: "Courses", icon: ShoppingBasket },
];

function LogoutButton({ mobile = false }: { mobile?: boolean }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const className = mobile ? "icon-button" : "logout";

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={mobile ? "Se déconnecter" : undefined}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError("");
            try {
              const result = await signOut();
              if (!result.ok) setError(result.error);
            } catch {
              setError("Déconnexion impossible. Vérifiez votre connexion puis réessayez.");
            }
          })
        }
      >
        {pending ? <Spinner /> : <LogOut size={16} />} {mobile ? null : "Se déconnecter"}
      </button>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="app-shell">
      <div className="sidebar">
        <Link href="/recettes" className="brand" aria-label="À table, accueil">
          <span className="brand-mark">
            <CookingPot size={23} aria-hidden="true" />
          </span>
          <span>
            à table<span className="brand-dot">.</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Navigation principale">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx("nav-link", path.startsWith(href) && "active")}
              aria-current={path.startsWith(href) ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <LogoutButton />
        </div>
      </div>
      <header className="mobile-header">
        <Link href="/recettes" className="brand" aria-label="À table, accueil">
          <span className="brand-mark">
            <CookingPot size={20} aria-hidden="true" />
          </span>
          <span>
            à table<span className="brand-dot">.</span>
          </span>
        </Link>
        <div className="mobile-logout">
          <LogoutButton mobile />
        </div>
      </header>
      <main className="main-content" id="main" tabIndex={-1}>
        {children}
      </main>
      <nav className="bottom-nav" aria-label="Navigation principale">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(path.startsWith(href) && "active")}
            aria-current={path.startsWith(href) ? "page" : undefined}
          >
            <Icon size={22} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
