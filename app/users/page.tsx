"use client"
import { useEffect, useState } from "react"
import AuthGuard from "@/components/AuthGuard"
import { useAuthStore } from "@/lib/auth-store"
import { getClient } from "@/lib/graphql-client"
import { GET_USERS, DELETE_USER } from "@/lib/queries"
import { User } from "@/types"
import { Users as UsersIcon, Trash2, Mail, Phone, MapPin, Car, Star } from "lucide-react"
import toast from "react-hot-toast"

export default function UsersPage() {
  const token  = useAuthStore((s) => s.token)
  const me     = useAuthStore((s) => s.user)
  const client = getClient(token!)
  const [users, setUsers]     = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      const data: any = await client.request(GET_USERS)
      setUsers(data.users || [])
    } catch { toast.error("Failed to load users") }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [token])

  async function handleDelete(id: string) {
    if (id === me?.id) { toast.error("You cannot delete yourself"); return }
    if (!confirm("Delete this user?")) return
    try {
      await client.request(DELETE_USER, { id })
      toast.success("User deleted")
      load()
    } catch { toast.error("Delete failed") }
  }

  return (
    <AuthGuard>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-white mb-1">Users</h1>
          <p className="text-sm text-surface-200/40">{users.length} registered users</p>
        </div>

        {loading ? (
          <div className="text-surface-200/40 text-sm">Loading...</div>
        ) : users.length === 0 ? (
          <div className="card text-center py-16">
            <UsersIcon size={32} className="text-surface-200/20 mx-auto mb-3" />
            <p className="text-surface-200/40 text-sm">No users yet</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {users.map((u) => (
              <div key={u.id} className="card hover:border-surface-200/10 transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 font-semibold">
                      {u.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">{u.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === "admin" ? "bg-purple-500/15 text-purple-400" : "bg-surface-800 text-surface-200/40"}`}>
                        {u.role || "user"}
                      </span>
                    </div>
                  </div>
                  {me?.id !== u.id && (
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-surface-200/40 hover:text-red-400 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div className="space-y-2 text-xs text-surface-200/40">
                  <div className="flex items-center gap-2">
                    <Mail size={12} className="shrink-0" />
                    <span className="truncate">{u.email}</span>
                  </div>
                  {u.phone && (
                    <div className="flex items-center gap-2">
                      <Phone size={12} className="shrink-0" />
                      <span>{u.phone}</span>
                    </div>
                  )}
                  {u.city && (
                    <div className="flex items-center gap-2">
                      <MapPin size={12} className="shrink-0" />
                      <span>{u.city}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-4 mt-4 pt-4 border-t border-surface-800">
                  <div className="flex items-center gap-1.5 text-xs text-surface-200/30">
                    <Car size={12} />
                    <span>{u.cars?.length || 0} cars</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-surface-200/30">
                    <Star size={12} />
                    <span>{u.reviews?.length || 0} reviews</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AuthGuard>
  )
}
