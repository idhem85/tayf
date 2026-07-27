import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { SettingsProvider } from "@/lib/settings-context";
import { useRegisterServiceWorker } from "@/hooks/use-register-sw";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#0D1117" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "TAYF" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "application-name", content: "TAYF" },
      { title: "TAYF — Color Spectrum & Palette Generator" },
      { name: "description", content: "TAYF: generate beautiful, harmonious color palettes with real-time preview and WCAG accessibility checking." },
      { name: "author", content: "TAYF" },
      { property: "og:title", content: "TAYF — Color Spectrum & Palette Generator" },
      { property: "og:description", content: "TAYF: generate beautiful, harmonious color palettes with real-time preview and WCAG accessibility checking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "TAYF — Color Spectrum & Palette Generator" },
      { name: "twitter:description", content: "TAYF: generate beautiful, harmonious color palettes with real-time preview and WCAG accessibility checking." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/a3192090-e41b-4433-9bc8-51ed93665ea9" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/a3192090-e41b-4433-9bc8-51ed93665ea9" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", type: "image/svg+xml", href: "/icons/icon-48.svg" },
      { rel: "icon", type: "image/svg+xml", sizes: "192x192", href: "/icons/icon-192.svg" },
      { rel: "icon", type: "image/svg+xml", sizes: "512x512", href: "/icons/icon-512.svg" },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  useRegisterServiceWorker();
  return (
    <SettingsProvider>
      <Outlet />
    </SettingsProvider>
  );
}
