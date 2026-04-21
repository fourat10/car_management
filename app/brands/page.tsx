"use client";
import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import Modal from "@/components/Modal";
import { useAuthStore } from "@/lib/auth-store";
import { getClient } from "@/lib/graphql-client";
import {
  GET_BRANDS,
  ADD_BRAND,
  UPDATE_BRAND,
  DELETE_BRAND,
} from "@/lib/queries";
import { Brand } from "@/types";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import toast from "react-hot-toast";

const empty = {
  name: "",
  country: "",
  foundedYear: new Date().getFullYear(),
  logoUrl: "",
};

export default function BrandsPage() {
  const token = useAuthStore((s) => s.token);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [selected, setSelected] = useState<Brand | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const client = getClient(token!);
  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({
        ...f,
        [k]: k === "foundedYear" ? Number(e.target.value) : e.target.value,
      }));

  async function load() {
    try {
      const data: any = await client.request(GET_BRANDS);
      setBrands(data.brands || []);
    } catch {
      toast.error("Failed to load brands");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  function openAdd() {
    setForm(empty);
    setModal("add");
  }
  function openEdit(b: Brand) {
    setSelected(b);
    setForm({
      name: b.name,
      country: b.country,
      foundedYear: b.foundedYear,
      logoUrl: b.logoUrl || "",
    });
    setModal("edit");
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (modal === "add") {
        await client.request(ADD_BRAND, {
          ...form,
          logoUrl: form.logoUrl || null,
        });
        toast.success("Brand added");
      } else {
        await client.request(UPDATE_BRAND, {
          id: selected!.id,
          ...form,
          logoUrl: form.logoUrl || null,
        });
        toast.success("Brand updated");
      }
      setModal(null);
      load();
    } catch {
      toast.error("Operation failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this brand?")) return;
    try {
      await client.request(DELETE_BRAND, { id });
      toast.success("Brand deleted");
      load();
    } catch {
      toast.error("Delete failed — brand may have cars");
    }
  }

  return (
    <AuthGuard>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-white mb-1">Brands</h1>
            <p className="text-sm text-surface-200/40">
              {brands.length} brands registered
            </p>
          </div>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={openAdd}
          >
            <Plus size={16} /> Add Brand
          </button>
        </div>

        {loading ? (
          <div className="text-surface-200/40 text-sm">Loading...</div>
        ) : brands.length === 0 ? (
          <div className="card text-center py-16">
            <Tag size={32} className="text-surface-200/20 mx-auto mb-3" />
            <p className="text-surface-200/40 text-sm">No brands yet</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((b) => (
              <div
                key={b.id}
                className="card hover:border-surface-200/10 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  {/* ── Logo ── */}
                  {b.logoUrl ? (
                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center overflow-hidden p-1">
                      <img
                        src={b.logoUrl}
                        alt={b.name}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          // fallback to icon if image fails to load
                          const target = e.currentTarget;
                          target.style.display = "none";
                          target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center">
                               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                                 fill="none" stroke="#6b8cff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                 <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                                 <line x1="7" y1="7" x2="7.01" y2="7"/>
                               </svg>
                             </div>`;
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center">
                      <Tag size={18} className="text-brand-400" />
                    </div>
                  )}

                  {/* ── Actions ── */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(b)}
                      className="p-1.5 rounded-lg hover:bg-surface-800 text-surface-200/40 hover:text-surface-200 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-surface-200/40 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h3 className="font-semibold text-white mb-1">{b.name}</h3>
                <p className="text-xs text-surface-200/40 mb-3">
                  {b.country} · Est. {b.foundedYear}
                </p>
                <div className="text-xs text-surface-200/30">
                  {b.cars?.length || 0} cars
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title={modal === "add" ? "Add Brand" : "Edit Brand"}
          onClose={() => setModal(null)}
        >
          <div className="space-y-4">
            {/* ── Logo preview inside modal ── */}
            {form.logoUrl && (
              <div className="flex justify-center">
                <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center overflow-hidden p-2 border border-surface-200/10">
                  <img
                    src={form.logoUrl}
                    alt="Logo preview"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        "none";
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label">Name</label>
              <input
                className="input"
                placeholder="Toyota"
                value={form.name}
                onChange={set("name")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Country</label>
                <input
                  className="input"
                  placeholder="Japan"
                  value={form.country}
                  onChange={set("country")}
                />
              </div>
              <div>
                <label className="label">Founded Year</label>
                <input
                  className="input"
                  type="number"
                  placeholder="1937"
                  value={form.foundedYear}
                  onChange={set("foundedYear")}
                />
              </div>
            </div>
            <div>
              <label className="label">Logo URL (optional)</label>
              <input
                className="input"
                placeholder="https://..."
                value={form.logoUrl}
                onChange={set("logoUrl")}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                className="btn-secondary flex-1"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn-primary flex-1"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AuthGuard>
  );
}
