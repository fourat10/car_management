"use client"
import { useEffect, useState } from "react"
import AuthGuard from "@/components/AuthGuard"
import Modal from "@/components/Modal"
import { useAuthStore } from "@/lib/auth-store"
import { getClient } from "@/lib/graphql-client"
import { GET_REVIEWS, GET_CARS, ADD_REVIEW, DELETE_REVIEW } from "@/lib/queries"
import { Review, Car } from "@/types"
import { Star, Plus, Trash2 } from "lucide-react"
import toast from "react-hot-toast"

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={12}
          className={i <= rating ? "text-amber-400 fill-amber-400" : "text-surface-200/20"}
        />
      ))}
    </div>
  )
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" onClick={() => onChange(i)}>
          <Star
            size={20}
            className={i <= value ? "text-amber-400 fill-amber-400" : "text-surface-200/20 hover:text-amber-400/50 transition-colors"}
          />
        </button>
      ))}
    </div>
  )
}

export default function ReviewsPage() {
  const token  = useAuthStore((s) => s.token)
  const me     = useAuthStore((s) => s.user)
  const client = getClient(token!)
  const [reviews, setReviews] = useState<Review[]>([])
  const [cars, setCars]       = useState<Car[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(false)
  const [form, setForm]       = useState({ carId: "", rating: 5, comment: "" })
  const [saving, setSaving]   = useState(false)

  async function load() {
    try {
      const [rv, cv]: any[] = await Promise.all([
        client.request(GET_REVIEWS),
        client.request(GET_CARS),
      ])
      setReviews(rv.reviews || [])
      setCars(cv.cars || [])
    } catch { toast.error("Failed to load reviews") }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [token])

  async function handleAdd() {
    if (!me?.id) { toast.error("Not authenticated"); return }
    setSaving(true)
    try {
      await client.request(ADD_REVIEW, {
        carId:   form.carId,
        userId:  me.id,
        rating:  form.rating,
        comment: form.comment,
      })
      toast.success("Review submitted")
      setModal(false)
      setForm({ carId: "", rating: 5, comment: "" })
      load()
    } catch (e: any) {
      toast.error(e?.response?.errors?.[0]?.message || "Failed to add review")
    } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this review?")) return
    try {
      await client.request(DELETE_REVIEW, { id })
      toast.success("Review deleted")
      load()
    } catch { toast.error("Delete failed") }
  }

  return (
    <AuthGuard>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl text-white mb-1">Reviews</h1>
            <p className="text-sm text-surface-200/40">{reviews.length} reviews submitted</p>
          </div>
          <button className="btn-primary flex items-center gap-2" onClick={() => setModal(true)}>
            <Plus size={16} /> Add Review
          </button>
        </div>

        {loading ? (
          <div className="text-surface-200/40 text-sm">Loading...</div>
        ) : reviews.length === 0 ? (
          <div className="card text-center py-16">
            <Star size={32} className="text-surface-200/20 mx-auto mb-3" />
            <p className="text-surface-200/40 text-sm">No reviews yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="card hover:border-surface-200/10 transition-all group flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 text-amber-400 font-bold text-sm">
                  {r.rating}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-3">
                      <Stars rating={r.rating} />
                      <span className="text-xs text-surface-200/30">
                        {r.car?.brand?.name} {r.car?.model}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-surface-200/20">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 text-surface-200/40 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-surface-200/70 mb-1">{r.comment}</p>
                  <p className="text-xs text-surface-200/30">by {r.user?.name}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <Modal title="Add Review" onClose={() => setModal(false)}>
          <div className="space-y-5">
            <div>
              <label className="label">Car</label>
              <select
                className="input"
                value={form.carId}
                onChange={(e) => setForm((f) => ({ ...f, carId: e.target.value }))}
              >
                <option value="">Select a car...</option>
                {cars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.brand?.name} {c.model} ({c.year})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Rating</label>
              <StarPicker value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
            </div>
            <div>
              <label className="label">Comment</label>
              <textarea
                className="input min-h-[100px] resize-none"
                placeholder="Share your experience..."
                value={form.comment}
                onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
              />
            </div>
            <div className="flex gap-3">
              <button className="btn-secondary flex-1" onClick={() => setModal(false)}>Cancel</button>
              <button
                className="btn-primary flex-1"
                onClick={handleAdd}
                disabled={saving || !form.carId || !form.comment}
              >
                {saving ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AuthGuard>
  )
}
