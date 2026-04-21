"use client";
import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { useAuthStore } from "@/lib/auth-store";
import { getClient } from "@/lib/graphql-client";
import { GET_CARS, GET_BRANDS, GET_USERS, GET_REVIEWS } from "@/lib/queries";
import { Car, Tag, Users, Star, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  const [stats, setStats] = useState({
    cars: 0,
    brands: 0,
    users: 0,
    reviews: 0,
    available: 0,
    avgRating: 0,
  });

  useEffect(() => {
    if (!token) return;

    const client = getClient(token);

    Promise.all([
      client.request(GET_CARS),
      client.request(GET_BRANDS),
      client.request(GET_USERS),
      client.request(GET_REVIEWS),
    ])
      .then(([carsData, brandsData, usersData, reviewsData]: any[]) => {
        const cars = carsData.cars || [];
        const brands = brandsData.brands || [];
        const users = usersData.users || [];
        const reviews = reviewsData.reviews || [];

        const available = cars.filter(
          (c: any) => c.status === "disponible",
        ).length;

        const avgRating = reviews.length
          ? reviews.reduce((s: number, r: any) => s + (r.rating || 0), 0) /
            reviews.length
          : 0;

        setStats({
          cars: cars.length,
          brands: brands.length,
          users: users.length,
          reviews: reviews.length,
          available,
          avgRating,
        });
      })
      .catch(() => {});
  }, [token]);

  const cards = [
    {
      label: "Total Cars",
      value: stats.cars,
      icon: Car,
      color: "text-brand-400",
      bg: "bg-brand-500/10",
    },
    {
      label: "Available Cars",
      value: stats.available,
      icon: TrendingUp,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Brands",
      value: stats.brands,
      icon: Tag,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Users",
      value: stats.users,
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      label: "Reviews",
      value: stats.reviews,
      icon: Star,
      color: "text-pink-400",
      bg: "bg-pink-500/10",
    },
    {
      label: "Avg Rating",
      value: (stats.avgRating ? stats.avgRating.toFixed(1) : "0.0") + " ★",
      icon: Star,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
  ];

  const firstName = user?.name?.split(" ")?.[0] ?? "User";

  return (
    <AuthGuard>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-white mb-1">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-surface-200/40 text-sm">
            Here&apos;s what&apos;s happening with your fleet.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className="card hover:border-surface-200/10 transition-colors"
            >
              <div
                className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-4`}
              >
                <Icon size={18} className={color} />
              </div>

              <p className="text-2xl font-semibold text-white mb-0.5">
                {value}
              </p>

              <p className="text-xs text-surface-200/40">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}
