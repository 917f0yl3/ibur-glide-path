
import * as React from "react"
import { useTheme } from "@/hooks/use-theme"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    const { isVersion2 } = useTheme();
    
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 hover:border-bus-light shadow-sm",
          isVersion2 && "h-12 rounded-xl backdrop-blur-xl bg-white/30 border-white/20 focus-visible:border-transparent focus-visible:ring-bus-primary/30 hover:border-bus-accent/30 shadow-lg placeholder:text-gray-500/60 text-gray-800 font-medium",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
