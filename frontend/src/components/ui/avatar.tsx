import * as React from "react"
import { cn } from "@/lib/utils"

export const Avatar = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full border border-slate-800 bg-slate-900",
      className
    )}
    {...props}
  />
)

export const AvatarImage = ({ className, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
  <img className={cn("h-full w-full object-cover", className)} {...props} />
)

export const AvatarFallback = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      "flex h-full w-full items-center justify-center text-[10px] font-medium text-slate-200",
      className
    )}
    {...props}
  />
)
