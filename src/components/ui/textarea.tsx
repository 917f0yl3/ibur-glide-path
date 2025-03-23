
import * as React from "react"
import { useTheme } from "@/hooks/use-theme"
import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    const { isVersion2 } = useTheme();
    
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-lg border border-input bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-300 hover:border-bus-light resize-none shadow-sm",
          isVersion2 && "rounded-xl backdrop-blur-xl bg-white/30 border-white/20 focus-visible:border-transparent focus-visible:ring-bus-primary/30 hover:border-bus-accent/30 shadow-lg placeholder:text-gray-500/60 text-gray-800 font-medium min-h-[100px]",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
