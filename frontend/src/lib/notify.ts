import { toast } from "@/components/ui/toast";

export const notify = {
  success: (title: string, description?: string) =>
    toast.add({ type: "success", title, description }),

  error: (title: string, description?: string) =>
    toast.add({ type: "error", title, description }),

  info: (title: string, description?: string) =>
    toast.add({ type: "info", title, description }),
};

// Failed api call error message
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong",
) {
  const data = (error as any)?.response?.data;
  const detail = data?.detail;

  return (
    data?.message ??
    (typeof detail === "string" ? detail : detail?.message) ??
    fallback
  );
}

//Search and filter validation
export const MIN_YEAR = 1800;
export const MAX_YEAR = 2026;

export const MIN_RATING_OPTIONS = ["5", "6", "7", "7.5", "8", "8.5", "9"];
export const MAX_RATING_OPTIONS = ["6", "7", "7.5", "8", "8.5", "9", "10"];

// Returns a message if the year range is invalid, otherwise null
export const getYearError = (from: string, to: string) => {
  const isOutOfRange = (value: string) => {
    if (!value) return false; // empty means "no filter"
    const year = Number(value);
    return !Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR;
  };

  if (isOutOfRange(from) || isOutOfRange(to)) {
    return `Enter a year between ${MIN_YEAR} and ${MAX_YEAR}.`;
  }

  if (from && to && Number(from) > Number(to)) {
    return `"From" year cannot be later than "To" year.`;
  }

  return null;
};
