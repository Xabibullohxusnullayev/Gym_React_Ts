import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// cn - classlar bilan ishlaydi va bu funksiya
// <div className={cn("any class", any condition: color === "red" && "red-500")}></div>