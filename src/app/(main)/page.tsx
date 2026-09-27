import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SearchBar } from "@/components/search-bar";
import { DashboardStats } from "@/components/dashboard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const DISCOVER_QUERIES = [
  { label: "Rock Classics", tag: "rock", query: "rock classic album" },
  { label: "Electronic Beats", tag: "electronic", query: "electronic music" },
  { label: "Jazz Essentials", tag: "jazz", query: "jazz" },
  { label: "Hip Hop Hits", tag: "hip hop", query: "hip hop" },
  { label: "Pop Anthems", tag: "pop", query: "pop" },
  { label: "Classical Masterpieces", tag: "classical", query: "classical" },
];

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  
  return (
    <div className="container-main space-y-10">
      <section className="page-section pt-12 pb-8 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
          Discover Great Music
        </h1>
        <p className="mt-6 mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground">
          Search for your favorite albums, artists, or tracks and add them to your collection.
        </p>
        <div className="mt-10 mx-auto max-w-2xl">
          <SearchBar />
        </div>
      </section>

      {session?.user && (session.user as any).role === "admin" && (
        <section className="page-section pt-0">
          <DashboardStats user={{ role: (session.user as any).role }} />
        </section>
      )}

      <section className="page-section pt-0">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-foreground">Explore by Genre</h2>
          <p className="mt-3 max-w-xl mx-auto text-muted-foreground">
            Dive into different musical styles and find your next favorite.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {DISCOVER_QUERIES.map(({ label, tag, query }) => (
            <Link
              key={label}
              href={`/search?tag=${encodeURIComponent(tag)}`}
              className="group flex h-20 w-full items-center justify-between px-6 py-4 rounded-xl bg-card border border-border hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 card-hover"
            >
              <div className="flex-1">
                <span className="text-lg font-semibold text-foreground">{label}</span>
                <p className="mt-1 text-sm text-muted-foreground">{query}</p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-200" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}