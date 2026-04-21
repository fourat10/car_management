"use client"
import { X } from "lucide-react"

interface ModalProps {
  title: string
  onClose: () => void
  children: React.ReactNode
}

export default function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg card animate-fade-up shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl text-white">{title}</h2>
          <button onClick={onClose} className="text-surface-200/40 hover:text-surface-200 transition-colors">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
