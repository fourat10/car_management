"use client";
import { useEffect, useRef, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { useAuthStore } from "@/lib/auth-store";
import {
  Activity,
  Car,
  Tag,
  Star,
  Users,
  Wifi,
  WifiOff,
  Trash2,
  Circle,
} from "lucide-react";
import clsx from "clsx";

// ─── Types ────────────────────────────────────────────────────
type EventKind =
  | "CarCreated"
  | "CarUpdated"
  | "CarStatusUpdated"
  | "CarDeleted"
  | "BrandCreated"
  | "BrandUpdated"
  | "BrandDeleted"
  | "UserCreated"
  | "UserUpdated"
  | "UserDeleted"
  | "ReviewCreated"
  | "ReviewUpdated"
  | "ReviewDeleted";

interface LiveEvent {
  id: string;
  kind: EventKind;
  payload: any;
  ts: Date;
}

// ─── Config ───────────────────────────────────────────────────
const WS_URL = (
  process.env.NEXT_PUBLIC_GRAPHQL_URL || "https://localhost:5001/graphql"
)
  .replace(/^https/, "wss")
  .replace(/^http/, "ws");

const SUBSCRIPTIONS: { kind: EventKind; query: string }[] = [
  {
    kind: "CarCreated",
    query: `subscription { carCreated       { id model year price status brand { name } } }`,
  },
  {
    kind: "CarUpdated",
    query: `subscription { carUpdated       { id model year price status brand { name } } }`,
  },
  {
    kind: "CarStatusUpdated",
    query: `subscription { carStatusUpdated { id model status } }`,
  },
  { kind: "CarDeleted", query: `subscription { carDeleted }` },
  {
    kind: "BrandCreated",
    query: `subscription { brandCreated     { id name country foundedYear } }`,
  },
  {
    kind: "BrandUpdated",
    query: `subscription { brandUpdated     { id name country foundedYear } }`,
  },
  { kind: "BrandDeleted", query: `subscription { brandDeleted }` },
  {
    kind: "UserCreated",
    query: `subscription { userCreated      { id name email city } }`,
  },
  {
    kind: "UserUpdated",
    query: `subscription { userUpdated      { id name email } }`,
  },
  { kind: "UserDeleted", query: `subscription { userDeleted }` },
  {
    kind: "ReviewCreated",
    query: `subscription { reviewCreated    { id rating comment car { model } user { name } } }`,
  },
  {
    kind: "ReviewUpdated",
    query: `subscription { reviewUpdated    { id rating comment } }`,
  },
  { kind: "ReviewDeleted", query: `subscription { reviewDeleted }` },
];

// ─── Metadata ─────────────────────────────────────────────────
const META: {
  [K in EventKind]: { label: string; color: string; bg: string; icon: any };
} = {
  CarCreated: {
    label: "Car Created",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    icon: Car,
  },
  CarUpdated: {
    label: "Car Updated",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    icon: Car,
  },
  CarStatusUpdated: {
    label: "Car Status Changed",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    icon: Car,
  },
  CarDeleted: {
    label: "Car Deleted",
    color: "text-red-400",
    bg: "bg-red-500/10",
    icon: Car,
  },
  BrandCreated: {
    label: "Brand Created",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    icon: Tag,
  },
  BrandUpdated: {
    label: "Brand Updated",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    icon: Tag,
  },
  BrandDeleted: {
    label: "Brand Deleted",
    color: "text-red-400",
    bg: "bg-red-500/10",
    icon: Tag,
  },
  UserCreated: {
    label: "User Registered",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    icon: Users,
  },
  UserUpdated: {
    label: "User Updated",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    icon: Users,
  },
  UserDeleted: {
    label: "User Deleted",
    color: "text-red-400",
    bg: "bg-red-500/10",
    icon: Users,
  },
  ReviewCreated: {
    label: "Review Posted",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    icon: Star,
  },
  ReviewUpdated: {
    label: "Review Updated",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    icon: Star,
  },
  ReviewDeleted: {
    label: "Review Deleted",
    color: "text-red-400",
    bg: "bg-red-500/10",
    icon: Star,
  },
};

function formatPayload(kind: EventKind, payload: any): string {
  if (!payload) return "—";
  if (typeof payload === "string") return `ID: ${payload}`;
  if (kind.includes("Car")) {
    if (kind === "CarStatusUpdated")
      return `${payload.model} → ${payload.status}`;
    if (payload.model)
      return `${payload.brand?.name || ""} ${payload.model} (${payload.year || ""}) — ${payload.price ? Number(payload.price).toLocaleString() + " TND" : ""}`;
  }
  if (kind.includes("Brand")) {
    return `${payload.name} · ${payload.country} · Est. ${payload.foundedYear}`;
  }
  if (kind.includes("User")) {
    return `${payload.name} <${payload.email}>${payload.city ? " · " + payload.city : ""}`;
  }
  if (kind.includes("Review")) {
    return `★${payload.rating} — "${payload.comment}" on ${payload.car?.model || "car"} by ${payload.user?.name || "user"}`;
  }
  return JSON.stringify(payload);
}

function timeAgo(ts: Date): string {
  const s = Math.floor((Date.now() - ts.getTime()) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

// ─── WebSocket subscription manager ───────────────────────────
function useSubscriptions(
  token: string | null,
  onEventRef: React.MutableRefObject<(e: LiveEvent) => void>,
) {
  const [status, setStatus] = useState<
    "connecting" | "connected" | "disconnected"
  >("disconnected");

  const socketsRef = useRef<WebSocket[]>([]);
  const initializedRef = useRef(false); //  ADD THIS

  useEffect(() => {
    if (!token || initializedRef.current) return;

    initializedRef.current = true; //  PREVENT DOUBLE RUN
    setStatus("connecting");

    const sockets: WebSocket[] = [];

    SUBSCRIPTIONS.forEach(({ kind, query }) => {
      const ws = new WebSocket(WS_URL, "graphql-transport-ws");

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: "connection_init",
            payload: {
              headers: { Authorization: `Bearer ${token}` },
            },
          }),
        );
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        if (msg.type === "connection_ack") {
          ws.send(
            JSON.stringify({
              id: kind,
              type: "subscribe",
              payload: { query },
            }),
          );
          setStatus("connected");
        }

        if (msg.type === "next" && msg.payload?.data) {
          const dataKey = Object.keys(msg.payload.data)[0];
          const payload = msg.payload.data[dataKey];

          onEventRef.current({
            id: `${kind}-${Date.now()}-${Math.random()}`,
            kind,
            payload,
            ts: new Date(),
          });
        }
      };

      ws.onclose = () => setStatus("disconnected");
      ws.onerror = () => setStatus("disconnected");

      sockets.push(ws);
    });

    socketsRef.current = sockets;

    return () => {
      sockets.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "complete" }));
          ws.close();
        }
      });
      setStatus("disconnected");
    };
  }, [token]);

  return status;
}

// ─── FILTERS ──────────────────────────────────────────────────
const CATEGORIES = [
  { key: "all", label: "All", icon: Activity },
  { key: "Car", label: "Cars", icon: Car },
  { key: "Brand", label: "Brands", icon: Tag },
  { key: "User", label: "Users", icon: Users },
  { key: "Review", label: "Reviews", icon: Star },
];

// ─── Page ─────────────────────────────────────────────────────
export default function EventsPage() {
  const token = useAuthStore((s) => s.token);
  const _hasHydrated = useAuthStore((s) => s._hasHydrated);

  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [category, setCategory] = useState("all");
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const onEvent = (e: LiveEvent) => {
    if (pausedRef.current) return;
    setEvents((prev) => [e, ...prev].slice(0, 200));
  };

  // always call the latest onEvent via ref
  const onEventRef = useRef(onEvent);
  useEffect(() => {
    onEventRef.current = onEvent;
  });

  const status = useSubscriptions(token, onEventRef);

  // keep pausedRef in sync
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // auto-scroll when not paused
  useEffect(() => {
    if (!paused) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events, paused]);

  // refresh time labels every 10s
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 10_000);
    return () => clearInterval(t);
  }, []);

  // wait for Zustand to rehydrate from localStorage
  if (!_hasHydrated) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="w-5 h-5 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const filtered =
    category === "all"
      ? events
      : events.filter((e) => e.kind.startsWith(category));

  const statusColor =
    status === "connected"
      ? "text-emerald-400"
      : status === "connecting"
        ? "text-amber-400"
        : "text-red-400";

  const statusLabel =
    status === "connected"
      ? "Live"
      : status === "connecting"
        ? "Connecting…"
        : "Disconnected";

  return (
    <AuthGuard>
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-4rem)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 shrink-0">
          <div>
            <h1 className="font-display text-3xl text-white mb-1">
              Live Events
            </h1>
            <div className="flex items-center gap-2">
              <Circle
                size={8}
                className={clsx(
                  statusColor,
                  "fill-current",
                  status === "connected" && "animate-pulse",
                )}
              />
              <span className={clsx("text-xs font-medium", statusColor)}>
                {statusLabel}
              </span>
              <span className="text-xs text-surface-200/30">
                · {events.length} events captured
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaused((p) => !p)}
              className={clsx(
                "flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-all",
                paused
                  ? "bg-amber-500/15 text-amber-400 border-amber-500/20 hover:bg-amber-500/25"
                  : "bg-surface-800 text-surface-200/50 border-surface-200/10 hover:text-surface-200",
              )}
            >
              {paused ? <Wifi size={13} /> : <WifiOff size={13} />}
              {paused ? "Resume" : "Pause"}
            </button>
            <button
              onClick={() => setEvents([])}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-surface-800 text-surface-200/40 border border-surface-200/10 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all"
            >
              <Trash2 size={13} /> Clear
            </button>
          </div>
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 mb-4 shrink-0">
          {CATEGORIES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={clsx(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                category === key
                  ? "bg-brand-500 text-white"
                  : "text-surface-200/40 hover:text-surface-200 hover:bg-surface-800",
              )}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-4 gap-3 mb-4 shrink-0">
          {[
            {
              label: "Cars",
              count: events.filter((e) => e.kind.startsWith("Car")).length,
              color: "text-blue-400",
            },
            {
              label: "Brands",
              count: events.filter((e) => e.kind.startsWith("Brand")).length,
              color: "text-amber-400",
            },
            {
              label: "Users",
              count: events.filter((e) => e.kind.startsWith("User")).length,
              color: "text-purple-400",
            },
            {
              label: "Reviews",
              count: events.filter((e) => e.kind.startsWith("Review")).length,
              color: "text-pink-400",
            },
          ].map(({ label, count, color }) => (
            <div key={label} className="card py-3 text-center">
              <p className={clsx("text-xl font-semibold", color)}>{count}</p>
              <p className="text-xs text-surface-200/30 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Event feed */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
          {filtered.length === 0 ? (
            <div className="card text-center py-20">
              <Activity
                size={32}
                className="text-surface-200/10 mx-auto mb-3"
              />
              <p className="text-surface-200/30 text-sm mb-1">
                Waiting for events…
              </p>
              <p className="text-surface-200/20 text-xs">
                {status === "connected"
                  ? "Perform any mutation (add a car, brand, review…) to see it appear here."
                  : "Connect your backend to start streaming events."}
              </p>
            </div>
          ) : (
            filtered.map((e, i) => {
              const meta = META[e.kind];
              const Icon = meta.icon;
              return (
                <div
                  key={e.id}
                  className={clsx(
                    "flex items-start gap-3 p-3 rounded-xl border border-surface-800",
                    "bg-surface-900 hover:border-surface-200/10 transition-all",
                    i === 0 && !paused && "animate-fade-up",
                  )}
                >
                  {/* Icon */}
                  <div
                    className={clsx(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                      meta.bg,
                    )}
                  >
                    <Icon size={14} className={meta.color} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span
                        className={clsx("text-xs font-semibold", meta.color)}
                      >
                        {meta.label}
                      </span>
                      <span className="text-xs text-surface-200/25 shrink-0">
                        {timeAgo(e.ts)}
                      </span>
                    </div>
                    <p className="text-sm text-surface-200/70 truncate">
                      {formatPayload(e.kind, e.payload)}
                    </p>
                  </div>

                  {/* Live pulse for newest */}
                  {i === 0 && !paused && (
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0 mt-2" />
                  )}
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Paused banner */}
        {paused && (
          <div className="shrink-0 mt-3 flex items-center justify-center gap-2 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
            <WifiOff size={12} />
            Stream paused — new events are being dropped
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
