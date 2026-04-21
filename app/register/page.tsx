"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import { useAuthStore } from "@/lib/auth-store"
import { getClient } from "@/lib/graphql-client"
import { REGISTER_MUTATION } from "@/lib/queries"
import { Eye, EyeOff, Car } from "lucide-react"

export default function RegisterPage() {
  const router = useRouter()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", city: "" })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const client = getClient()
      const data: any = await client.request(REGISTER_MUTATION, {
        name:     form.name,
        email:    form.email,
        password: form.password,
        phone:    form.phone || null,
        city:     form.city || null,
      })
      const result = data.register
      if (result.success && result.token) {
        const payload = JSON.parse(atob(result.token.split(".")[1]))
        setAuth(result.token, {
          id:    payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || payload.sub,
          name:  payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || payload.name,
          email: payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] || payload.email,
          role:  payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || "user",
        })
        toast.success("Account created!")
        router.push("/dashboard")
      } else {
        toast.error(result.message)
      }
    } catch {
      toast.error("Connection failed. Is your backend running?")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-surface-950">
        <div className="absolute top-0 right-1/4 w-[500px] h-[300px] bg-brand-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
            <Car size={20} className="text-white" />
          </div>
          <span className="font-display text-xl text-white">CarManagement</span>
        </div>

        <div className="card">
          <h1 className="font-display text-2xl text-white mb-1">Create account</h1>
          <p className="text-sm text-surface-200/50 mb-8">Join the platform.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Full name</label>
                <input className="input" placeholder="John Doe" value={form.name} onChange={set("name")} required />
              </div>
              <div className="col-span-2">
                <label className="label">Email</label>
                <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} required />
              </div>
              <div className="col-span-2">
                <label className="label">Password</label>
                <div className="relative">
                  <input
                    className="input pr-10"
                    type={show ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={set("password")}
                    required
                  />
                  <button type="button" onClick={() => setShow(!show)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-200/40 hover:text-surface-200/80 transition-colors">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Phone (optional)</label>
                <input className="input" placeholder="+216..." value={form.phone} onChange={set("phone")} />
              </div>
              <div>
                <label className="label">City (optional)</label>
                <input className="input" placeholder="Tunis" value={form.city} onChange={set("city")} />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-surface-200/40 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-400 hover:text-brand-300 transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
