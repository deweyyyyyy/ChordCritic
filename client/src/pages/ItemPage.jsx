import { useCallback, useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom'
import { useParams } from "react-router-dom";
import { API } from "../api";
import { Field, Textarea } from "@chakra-ui/react"
import { IconButton } from "@chakra-ui/react"
import { TfiHome } from "react-icons/tfi"
import { LuSearch } from "react-icons/lu"
import { FaUserFriends } from "react-icons/fa"
import { LuSparkles } from "react-icons/lu"
import { Button, ButtonGroup } from "@chakra-ui/react"
import { RatingGroup } from "@chakra-ui/react"

export default function ItemPage() {
  const navigate = useNavigate();
  const { type, id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [rating, setRating] = useState(0);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadItem = useCallback(async () => {
    try {
      const res = await fetch(API + "/api/items/" + type + "/" + id);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setData(body);
    } catch (err) {
      setError(err.message || "Could not load this page");
    }
  }, [type, id]);

  useEffect(() => {
    setData(null);
    setError("");
    setReviewBody("");
    setRating(0);
    setFormError("");
    loadItem();
  }, [loadItem]);

  async function handleSubmit() {
    setFormError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setFormError("Log in to write a review.");
      return;
    }
    if (rating === 0) {
      setFormError("Pick a star rating first.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(API + "/api/items/" + type + "/" + id + "/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ rating, body: reviewBody }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not save review");

      setReviewBody("");
      setRating(0);
      await loadItem();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { item, average, count, reviews } = data;

  return (
    <>
      <div>
        <div className="item-header">
          {item.image_url && <img src={item.image_url} alt="" width="160" height="160" />}
          <div>
            <h1>{item.name}</h1>
            <p>{item.artist}</p>
            <p className="average">
              {average === null
                ? "No ratings yet"
                : "★ " + average + " / 5 (" + count + (count === 1 ? " review)" : " reviews)")}
            </p>
          </div>
        </div>

        <h2>Reviews</h2>
        {reviews.length === 0 && <p>No reviews yet. Be the first to review this {type}.</p>}

        {reviews.map((review) => (
          <div key={review.id} className="review">
            <strong>{review.username}</strong> <span>★ {review.rating}</span>
            {review.body && <p>{review.body}</p>}
          </div>
        ))}
      </div>

      <div>
        <RatingGroup.Root
          count={5}
          allowHalf
          colorPalette="purple"
          size="lg"
          value={rating}
          onValueChange={(e) => setRating(e.value)}
        >
          <RatingGroup.HiddenInput />
          <RatingGroup.Control />
        </RatingGroup.Root>

        <Field.Root>
          <Field.Label>
            Write a review: 
          </Field.Label>
          <Textarea placeholder="Write Review Here..." variant="outline" autoresize maxLength={500} value={reviewBody} onChange={(e) => setReviewBody(e.target.value)} />
          <Field.HelperText>{reviewBody.length}/500 characters</Field.HelperText>
        </Field.Root>
      </div>

      <div className="submit-review">
        {formError && <p className="error">{formError}</p>}
        <Button colorPalette="purple" onClick={handleSubmit} loading={saving}>
          Submit Review
        </Button>
      </div>

      
      <div className="icon-buttons">
        <IconButton aria-label="Search for tracks/albums" colorPalette="purple" onClick={() => navigate("/Search")}>
          <LuSearch />
        </IconButton>
        <IconButton aria-label="Recommendations" colorPalette="purple" onClick={() => navigate("/recommendations")}>
          <LuSparkles />
        </IconButton>
        <IconButton aria-label="Homepage" colorPalette="purple" onClick={() => navigate("/")}>
          <TfiHome />
        </IconButton>
        <IconButton aria-label="Find Friends" colorPalette="purple" onClick={() => navigate("/friends")}>
          <FaUserFriends />
        </IconButton>
      </div>
    </>
  );
}