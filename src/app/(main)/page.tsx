import { useState, useEffect } from 'react';
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SearchBar } from "@/components/search-bar";
import Dashboard from "@/components/dashboard";
import ProfileClient from "./profile/profile-client";
import Link from "next/link";
import { ArrowRight, Music as MusicIcon } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DISCOVER_QUERIES = [
  { label: "Rock Classics", tag: "rock", query: "rock classic album" },
  { label: "Electronic Beats", tag: "electronic", query: "electronic music" },
  { label: "Jazz Essentials", tag: "jazz", query: "jazz" },
  { label: "Hip Hop Hits", tag: "hip hop", query: "hip hop" },
  { label: "Pop Anthems", tag: "pop", query: "pop" },
  { label: "Classical Masterpieces", tag: "classical", query: "classical" },
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userId = (session?.user as any).id;
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [libraryCount, setLibraryCount] = useState(0);
  const [stats, setStats] = useState<{
    pending: number;
    approved: number;
    available: number;
    total: number;
  }>({ pending: 0, approved: 0, available: 0, total: 0 });
  const [formData, setFormData] = useState<{
    email: string;
    username: string;
    password: string;
  }>({ email: "", username: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  type User = {
    id: string;
    email: string;
    username: string;
    role: string;
    createdAt: string;
  };

  type Request = {
    id: string;
    type: string;
    title: string;
    subtitle?: string;
    coverUrl: string | null;
    externalId: string;
    externalUrl: string | null;
    status: string;
    userId: string;
    note: string | null;
    createdAt: string;
    updatedAt: string;
    approvedAt: Date | null;
    declinedAt: Date | null;
    fulfilledAt: Date | null;
    user: {
      username: string;
    };
  };

  type Collection = {
    id: string;
    name: string;
    isPublic: boolean;
    _count: {
      items: number;
    };
  };

  useEffect(() => {
    if (userId) {
      const fetchData = async () => {
        const [userData, requestsData, collectionsData, libraryCountData] = await Promise.all([
          prisma.user.findUnique({
            where: { id: userId },
            select: {
              id: true,
              email: true,
              username: true,
              role: true,
              createdAt: true,
            },
          }),
          prisma.request.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
          }),
          prisma.collection.findMany({
            where: { userId },
            include: { _count: { select: { items: true } } },
          }),
          prisma.libraryItem.count(),
        ]);

        setUser(userData);
        setRequests(requestsData);
        setCollections(collectionsData);
        setLibraryCount(libraryCountData);

        setFormData({
          email: userData?.email || "",
          username: userData?.username || "",
          password: "",
        });

        const statsData = {
          pending: requestsData.filter((r) => r.status === "pending").length,
          approved: requestsData.filter((r) => r.status === "approved").length,
          available: requestsData.filter((r) => r.status === "available").length,
          total: requestsData.length,
        };
        setStats(statsData);
      };
      fetchData();
    }
  }, [userId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        const updatedUser = { ...user, ...data.user };
        setUser(updatedUser);
        setFormData({ email: updatedUser.email, username: updatedUser.username, password: "" });
        toast.success('Profile updated successfully');
      } else {
        toast.error(data.error || 'Failed to update profile');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-main space-y-10">
      <section className="page-section pt-12 pb-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 border border-primary/20">
          <MusicIcon className="h-4 w-4" />
          <span className="text-sm font-medium">Discover & Request Music</span>
        </div>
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

{user && (
         <>
           <section className="page-section pt-0">
             <div className="bg-card rounded-xl border border-border p-6">
               <h2 className="text-2xl font-bold text-foreground mb-6">Edit Profile</h2>
               <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                   <input
                     type="email"
                     value={formData.email}
                     onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                   <input
                     type="text"
                     value={formData.username}
                     onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                   <input
                     type="password"
                     value={formData.password}
                     onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                   />
                 </div>
                 <button
                   type="submit"
                   disabled={isSubmitting}
                   className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   {isSubmitting ? 'Updating...' : 'Update Profile'}
                 </button>
               </form>
             </div>
           </section>
           <section className="page-section pt-0">
             <Card>
               <CardHeader>
                 <div className="flex items-center gap-4">
                   <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                     {user.username[0]?.toUpperCase()}
                   </div>
                   <div>
                     <div className="flex items-center gap-2">
                       <CardTitle className="text-2xl">{user.username}</CardTitle>
                       <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                         {user.role}
                       </Badge>
                     </div>
                     <p className="text-sm text-muted-foreground">{user.email}</p>
                   </div>
                 </div>
               </CardHeader>
             </Card>

             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
               <Card>
                 <CardHeader><CardTitle className="text-sm">Total requests</CardTitle></CardHeader>
                 <CardContent><p className="text-3xl font-bold">{stats.total}</p></CardContent>
               </Card>
               <Card>
                 <CardHeader><CardTitle className="text-sm">Pending</CardTitle></CardHeader>
                 <CardContent><p className="text-3xl font-bold">{stats.pending}</p></CardContent>
               </Card>
               <Card>
                 <CardHeader><CardTitle className="text-sm">Approved</CardTitle></CardHeader>
                 <CardContent><p className="text-3xl font-bold">{stats.approved}</p></CardContent>
               </Card>
               <Card>
                 <CardHeader><CardTitle className="text-sm">Available</CardTitle></CardHeader>
                 <CardContent><p className="text-3xl font-bold">{stats.available}</p></CardContent>
               </Card>
             </div>

             <div className="grid gap-6 lg:grid-cols-2">
               <div className="space-y-3">
                 <h2 className="text-lg font-semibold">Request history</h2>
                 <ProfileClient requests={requests} user={user} />
               </div>
               <div className="space-y-3">
                 <h2 className="text-lg font-semibold">My collections ({collections.length})</h2>
                 <div className="space-y-2">
                   {collections.map((c) => (
                     <a
                       key={c.id}
                       href={`/collections/${c.id}`}
                       className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 transition-colors hover:border-primary/50"
                     >
                       <div>
                         <p className="font-medium">{c.name}</p>
                         <p className="text-xs text-muted-foreground">
                           {c._count.items} items · {c.isPublic ? "public" : "private"}
                         </p>
                       </div>
                     </a>
                   ))}
                   {collections.length === 0 && (
                     <p className="text-sm text-muted-foreground">No collections yet.</p>
                   )}
                 </div>
               </div>
             </div>
           </section>
         </>
       )}

       <section className="page-section pt-0">
         {user ? <Dashboard user={user} /> : <p>Loading dashboard...</p>}
       </section>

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