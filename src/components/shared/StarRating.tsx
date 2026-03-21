import { Star } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface StarRatingProps {
  rating: number
  maxRating?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  className?: string
}

const sizeClasses = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
}

export default function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
  className,
}: StarRatingProps) {
  return (
    <div className={cn('flex items-center gap-0.5', className)} aria-label={`Rating: ${rating} out of ${maxRating}`}>
      {Array.from({ length: maxRating }).map((_, i) => {
        const filled = i < Math.floor(rating)
        const partial = !filled && i < rating
        return (
          <Star
            key={i}
            className={cn(
              sizeClasses[size],
              filled ? 'fill-accent text-accent' : 'text-neutral-300',
              partial && 'fill-accent/50 text-accent'
            )}
            aria-hidden="true"
          />
        )
      })}
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-neutral-700">{rating.toFixed(1)}</span>
      )}
    </div>
  )
}
