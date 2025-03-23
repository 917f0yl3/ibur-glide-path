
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
          "flex min-h-[80px] w-full rounded-lg border border-input bg-background px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-200 hover:border-bus-light resize-none shadow-sm",
          isVersion2 && "backdrop-blur-sm bg-white/70 border-white/40 focus-visible:border-transparent focus-visible:ring-bus-primary/50 hover:border-bus-accent/50 placeholder:text-gray-400/70",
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
