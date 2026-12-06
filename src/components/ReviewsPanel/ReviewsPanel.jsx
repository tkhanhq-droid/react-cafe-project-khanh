import { useEffect, useState } from "react";
import { fetchReviews } from "../../api";
import "./ReviewsPanel.css";

export default function ReviewsPanel({ itemId, onClose }) {
  const [result, setResult] = useState({
    itemId: null,
    status: "loading",
    reviews: [],
  });

  useEffect(() => {
    let ignore = false;

    async function loadReviews() {
      try {
        const data = await fetchReviews(itemId);

        if (!ignore) {
          setResult({
            itemId,
            status: "ready",
            reviews: data,
          });
        }
      } catch {
        if (!ignore) {
          setResult({
            itemId,
            status: "error",
            reviews: [],
          });
        }
      }
    }

    loadReviews();

    return () => {
      ignore = true;
    };
  }, [itemId]);

  const isCurrentItem = result.itemId === itemId;

  return (
    <div className="reviews-overlay">
      <div className="reviews-panel">
        <button className="reviews-close" onClick={onClose}>
          ×
        </button>

        <h3>Customer Reviews</h3>

        {!isCurrentItem || result.status === "loading" ? (
          <p>Loading reviews...</p>
        ) : result.status === "error" ? (
          <p>Could not load reviews.</p>
        ) : result.reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          result.reviews.map((review) => (
            <div className="review-item" key={review.id}>
              <strong>{review.author}</strong>
              <p>{"⭐".repeat(review.stars)}</p>
              <p>{review.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
