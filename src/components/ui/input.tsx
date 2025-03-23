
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
          "flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 hover:border-bus-light shadow-sm",
          isVersion2 && "backdrop-blur-sm bg-white/70 border-white/40 focus-visible:border-transparent focus-visible:ring-bus-primary/50 hover:border-bus-accent/50 placeholder:text-gray-400/70",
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
