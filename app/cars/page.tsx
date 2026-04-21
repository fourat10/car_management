"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Modal from "@/components/Modal";
import { useAuthStore } from "@/lib/auth-store";
import { getClient } from "@/lib/graphql-client";
import {
  GET_CARS,
  GET_BRANDS,
  GET_USERS,
  ADD_CAR,
  UPDATE_CAR_STATUS,
  DELETE_CAR,
} from "@/lib/queries";
import { Car, Brand, User } from "@/types";
import { Plus, Trash2, Car as CarIcon, Filter } from "lucide-react";
import toast from "react-hot-toast";
import clsx from "clsx";

const STATUSES = ["disponible", "vendu", "réservé"];
const FUELS = ["Essence", "Diesel", "Électrique", "Hybride", "GPL"];

const statusBadge = (s: string) => {
  if (s === "disponible") return "badge-green";
  if (s === "vendu") return "badge-red";
  return "badge-yellow";
};

const emptyForm = {
  model: "",
  year: new Date().getFullYear(),
  fuelType: "Essence",
  price: "",
  brandId: "",
  userId: "",
  color: "",
  mileage: "",
  status: "disponible",
  imageUrl: "",
};

export default function CarsPage() {
  const token = useAuthStore((s) => s.token);
  const client = getClient(token!);

  const [cars, setCars] = useState<Car[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function load() {
    try {
      const [carsData, brandsData, usersData]: any[] = await Promise.all([
        client.request(GET_CARS),
        client.request(GET_BRANDS),
        client.request(GET_USERS),
      ]);
      setCars(carsData.cars || []);
      setBrands(brandsData.brands || []);
      setUsers(usersData.users || []);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  async function handleAdd() {
    setSaving(true);
    try {
      await client.request(ADD_CAR, {
        model: form.model,
        year: Number(form.year),
        fuelType: form.fuelType,
        price: Number(form.price),
        brandId: form.brandId,
        userId: form.userId || null,
        color: form.color || null,
        mileage: form.mileage ? Number(form.mileage) : null,
        status: form.status,
        imageUrl: form.imageUrl || null,
      });

      toast.success("Car added");
      setModal(false);
      setForm(emptyForm);
      load();
    } catch {
      toast.error("Failed to add car");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      await client.request(UPDATE_CAR_STATUS, { id, status });
      toast.success("Status updated");
      load();
    } catch {
      toast.error("Failed to update status");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this car?")) return;
    try {
      await client.request(DELETE_CAR, { id });
      toast.success("Car deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  }

  const filtered =
    filter === "all" ? cars : cars.filter((c) => c.status === filter);

  return (
    <AuthGuard>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl text-white mb-1">Cars</h1>
            <p className="text-sm text-surface-200/40">
              {cars.length} vehicles in fleet
            </p>
          </div>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => setModal(true)}
          >
            <Plus size={16} /> Add Car
          </button>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 mb-6">
          <Filter size={14} className="text-surface-200/30" />
          {["all", ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={clsx(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize",
                filter === s
                  ? "bg-brand-500 text-white"
                  : "text-surface-200/40 hover:text-surface-200 hover:bg-surface-800",
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-surface-200/40 text-sm">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16">
            <CarIcon size={32} className="text-surface-200/20 mx-auto mb-3" />
            <p className="text-surface-200/40 text-sm">No cars found</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="card hover:border-surface-200/10 transition-all group"
              >
                {c.imageUrl && (
                  <img
                    src={c.imageUrl}
                    alt={`${c.brand?.name} ${c.model}`}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        "none";
                    }}
                  />
                )}

                <div className="flex items-start justify-between mb-3">
                  <span className={statusBadge(c.status)}>{c.status}</span>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-surface-200/40 hover:text-red-400 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <h3 className="font-semibold text-white text-lg mb-0.5">
                  {c.brand?.name} {c.model}
                </h3>

                <p className="text-sm text-surface-200/40 mb-4">
                  {c.year} · {c.fuelType} {c.color ? `· ${c.color}` : ""}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-brand-400 font-semibold">
                    {Number(c.price).toLocaleString()}{" "}
                    <span className="text-xs text-surface-200/40">TND</span>
                  </span>
                  {c.mileage != null && (
                    <span className="text-xs text-surface-200/30">
                      {c.mileage.toLocaleString()} km
                    </span>
                  )}
                </div>

                {c.user && (
                  <p className="text-xs text-surface-200/30 mb-3">
                    Owner: {c.user.name}
                  </p>
                )}

                <select
                  value={c.status}
                  onChange={(e) => handleStatusChange(c.id, e.target.value)}
                  className="input text-xs py-1.5 mt-auto"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      {modal && (
        <Modal title="Add Car" onClose={() => setModal(false)}>
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Model</label>
                <input
                  className="input"
                  placeholder="Corolla"
                  value={form.model}
                  onChange={set("model")}
                />
              </div>

              <div>
                <label className="label">Year</label>
                <input
                  className="input"
                  type="number"
                  value={form.year}
                  onChange={set("year")}
                />
              </div>

              <div>
                <label className="label">Fuel</label>
                <select
                  className="input"
                  value={form.fuelType}
                  onChange={set("fuelType")}
                >
                  {FUELS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Price (TND)</label>
                <input
                  className="input"
                  type="number"
                  placeholder="25000"
                  value={form.price}
                  onChange={set("price")}
                />
              </div>

              <div>
                <label className="label">Color</label>
                <input
                  className="input"
                  placeholder="White"
                  value={form.color}
                  onChange={set("color")}
                />
              </div>

              <div>
                <label className="label">Mileage (km)</label>
                <input
                  className="input"
                  type="number"
                  placeholder="0"
                  value={form.mileage}
                  onChange={set("mileage")}
                />
              </div>

              <div>
                <label className="label">Status</label>
                <select
                  className="input"
                  value={form.status}
                  onChange={set("status")}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Image URL</label>
                <input
                  className="input"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={set("imageUrl")}
                />
              </div>

              <div className="col-span-2">
                <label className="label">
                  Brand <span className="text-red-400">*</span>
                </label>
                <select
                  className="input"
                  value={form.brandId}
                  onChange={set("brandId")}
                >
                  <option value="">Select brand...</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="label">Owner (optional)</label>
                <select
                  className="input"
                  value={form.userId}
                  onChange={set("userId")}
                >
                  <option value="">No owner</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                className="btn-secondary flex-1"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-primary flex-1"
                onClick={handleAdd}
                disabled={saving || !form.brandId || !form.model || !form.price}
              >
                {saving ? "Saving..." : "Add Car"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AuthGuard>
  );
}
