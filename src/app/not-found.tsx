import Link from "next/link";
import { TopNav } from "@/components/TopNav";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#050712] px-4 text-center text-stone-100">
      <TopNav />
      <h1 className="text-sm font-medium tracking-[0.22em] uppercase">Page not found</h1>
      <Link
        href="/"
        className="mt-4 text-sm text-stone-300 underline decoration-white/30 underline-offset-4 hover:text-white"
      >
        Back to the home page
      </Link>
    </main>
  );
}
