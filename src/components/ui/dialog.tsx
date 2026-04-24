import * as React from "react"
import { cn } from "@/lib/utils"

const Dialog = ({ children, open, onOpenChange }: { children: React.ReactNode, open: boolean, onOpenChange: () => void }) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-[850px]" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
      <div className="absolute inset-0 -z-10" onClick={onOpenChange} />
    </div>
  )
}

const DialogContent = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  return (
    <div className={cn("relative overflow-hidden rounded-lg bg-netflix-black shadow-xl", className)}>
      {children}
    </div>
  )
}

export { Dialog, DialogContent }
