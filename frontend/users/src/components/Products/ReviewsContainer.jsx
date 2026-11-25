import { useState, useEffect } from "react";
import { Star, Trash2, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { postReview, deleteReview } from "../../store/slices/productSlice";

const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
};

const ReviewsContainer = ({ product, productReviews }) => {
  const dispatch = useDispatch();
  const { authUser } = useSelector((state) => state.auth);
  const { isReviewDeleting, isPostingReview } = useSelector((state) => state.product);

  const myReview = authUser && productReviews?.find((review) => review.reviewer?.id === authUser.id);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [guestName, setGuestName] = useState("");

  useEffect(() => {
    setRating(Number(myReview?.rating ?? 0));
    setComment(myReview?.comment ?? "");
  }, [myReview]);

  const asGuest = !authUser;
  const reviewText = comment.trim();
  const reviewerName = guestName.trim();
  const canSubmit = rating > 0 && reviewText.length > 0 && (!asGuest || reviewerName.length > 0);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit || isPostingReview || isReviewDeleting) return;

    const result = await dispatch(
      postReview({
        productId: product.id,
        asGuest,
        review: { rating, comment: reviewText, ...(asGuest && { name: reviewerName }) },
      })
    );
    if (asGuest && postReview.fulfilled.match(result)) {
      setGuestName("");
      setRating(0);
      setComment("");
    }
  };

  const handleDeleteReview = () => {
    dispatch(deleteReview(product.id));
  };

  return (
    <section className="max-w-3xl mx-auto py-10 md:py-14 px-4">
      <h2
        className="text-2xl text-[#2A2420] mb-6"
        style={{ fontFamily: "'Cormorant Garamond', serif" }}
      >
        Customer Reviews {productReviews?.length > 0 && `(${productReviews.length})`}
      </h2>

      {/* Write / update a review */}
      <form
        onSubmit={handleReviewSubmit}
        className="bg-white border border-[#EFE8DA] rounded-2xl p-5 md:p-6 mb-8"
      >
        <h3 className="text-sm font-semibold text-[#2A2420] mb-3">
          {myReview ? "Update your review" : "Write a review"}
        </h3>

        {authUser ? (
          <p className="mb-4 text-sm text-[#5B564E]">Posting as {authUser.name}</p>
        ) : (
          <label className="mb-4 block text-sm font-medium text-[#2A2420]">
            Your name
            <input
              type="text"
              autoComplete="name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              maxLength={100}
              required
              className="mt-1 block w-full rounded-lg border border-[#E7DFD1] px-3.5 py-2.5 font-normal
                outline-none focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15"
            />
          </label>
        )}

        <div className="flex items-center gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
            >
              <Star
                size={22}
                className={
                  star <= (hoverRating || rating)
                    ? "text-[#D4AF37] fill-[#D4AF37]"
                    : "text-[#E7DFD1]"
                }
              />
            </button>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-label="Your review"
          required
          placeholder="Share your thoughts on the fabric, fit, and craftsmanship…"
          rows={3}
          className="w-full rounded-lg border border-[#E7DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2A2420]
            placeholder:text-[#A79E8E] outline-none focus:border-[#8B1E3F] focus:ring-2 focus:ring-[#8B1E3F]/15
            transition resize-none"
        />

        <div className="flex items-center gap-3 mt-4">
          <button
            type="submit"
            disabled={!canSubmit || isPostingReview || isReviewDeleting}
            className="rounded-lg bg-[#8B1E3F] text-white text-sm font-medium px-5 py-2.5
              hover:bg-[#6E1731] transition-colors disabled:opacity-60 disabled:cursor-not-allowed
              flex items-center gap-2"
          >
            {isPostingReview && <Loader2 size={15} className="animate-spin" />}
            {isPostingReview ? "Submitting…" : myReview ? "Update Review" : "Submit Review"}
          </button>

          {myReview && (
            <button
              type="button"
              onClick={handleDeleteReview}
              disabled={isReviewDeleting || isPostingReview}
              className="flex items-center gap-1.5 text-sm font-medium text-[#8B1E3F]
                hover:underline disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isReviewDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              Delete
            </button>
          )}
        </div>
      </form>

      {/* Existing reviews */}
      {!productReviews || productReviews.length === 0 ? (
        <p className="text-sm text-[#8C8577] text-center py-8">
          No reviews yet. Be the first to share your thoughts.
        </p>
      ) : (
        <div className="space-y-5">
          {productReviews.map((review) => (
            <div key={review.review_id} className="border-b border-[#EFE8DA] pb-5 last:border-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={review.reviewer?.avatar?.url || "/avatar-holder.avif"}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#2A2420]">{review.reviewer?.name}</p>
                    <p className="text-xs text-[#A79E8E]">{formatDate(review.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      className={i < review.rating ? "text-[#D4AF37] fill-[#D4AF37]" : "text-[#E7DFD1]"}
                    />
                  ))}
                </div>
              </div>
              {review.comment && (
                <p className="text-sm text-[#5B564E] mt-2 leading-relaxed">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ReviewsContainer;
