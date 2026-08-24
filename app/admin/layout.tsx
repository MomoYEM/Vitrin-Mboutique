import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getServerSession } from "@/lib/supabase/server";
import { isStoreConfigured } from "@/lib/store/settings";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Le proxy (proxy.ts) redirige déjà les visiteurs non authentifiés vers
  // /admin/login, mais on revérifie ici côté serveur par défense en
  // profondeur (jamais confiance uniquement au frontend, section 12).
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") ?? "";
  const isLoginRoute = pathname.startsWith("/admin/login");

  const user = await getServerSession();
  if (!user && !isLoginRoute) {
    redirect("/admin/login");
  }

  if (isLoginRoute) {
    return <>{children}</>;
  }

  const configured = await isStoreConfigured();
  if (!configured && pathname !== "/admin/configuration") {
    redirect("/admin/configuration?onboarding=1");
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[var(--paper)] font-body text-[var(--ink)]">
        <AdminHeader />
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </ToastProvider>
  );
}
