import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface MovieRatingProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRating: number;
  movieTitle: string;
  onSubmit: (rating: number) => Promise<void>;
}

const MovieRating = ({
  open,
  onOpenChange,
  currentRating,
  movieTitle,
  onSubmit,
}: MovieRatingProps) => {
  const [rating, setRating] = useState(currentRating);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setRating(currentRating);
    }
  }, [open, currentRating]);

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) return;

    try {
      setIsSubmitting(true);
      await onSubmit(rating);
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rate this movie</DialogTitle>
          <DialogDescription>
            How would you rate {movieTitle}?
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center gap-3 py-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              disabled={isSubmitting}
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} out of 5`}
              className="transition-transform hover:scale-110 disabled:opacity-50"
            >
              <Star
                size={34}
                className={
                  star <= rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground"
                }
              />
            </button>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          {rating > 0
            ? `You selected ${rating} out of 5 stars`
            : "Select your rating"}
        </p>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={rating === 0 || isSubmitting}
            className="cursor-pointer"
          >
            {isSubmitting ? "Submitting..." : "Submit Rating"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MovieRating;
