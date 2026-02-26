import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import RatingStars from './RatingStars';
import type { Review } from '../../backend';

interface ReviewListProps {
  reviews: Review[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
    : 0;

  return (
    <div className="space-y-4">
      {reviews.length > 0 && (
        <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
          <div className="text-center">
            <div className="text-3xl font-bold">{averageRating.toFixed(1)}</div>
            <RatingStars rating={Math.round(averageRating)} size="sm" />
            <div className="mt-1 text-xs text-muted-foreground">{reviews.length} reviews</div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {reviews.map((review, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {review.reviewer.toString().slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <RatingStars rating={Number(review.rating)} size="sm" />
                    <span className="text-xs text-muted-foreground">
                      {new Date(Number(review.timestamp) / 1000000).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-2 text-sm">{review.comment}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {reviews.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No reviews yet. Be the first to review!
        </p>
      )}
    </div>
  );
}
