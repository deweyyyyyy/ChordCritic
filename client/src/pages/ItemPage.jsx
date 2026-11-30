import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom'
import { useParams } from "react-router-dom";
import { API } from "../api";
import { Field, Textarea } from "@chakra-ui/react"
import { IconButton } from "@chakra-ui/react"
import { TfiHome } from "react-icons/tfi"
import { LuSearch } from "react-icons/lu"
import { FaUserFriends } from "react-icons/fa"
import { Button, ButtonGroup } from "@chakra-ui/react"

export default function ItemPage() {
  const navigate = useNavigate();
  const { type, id } = useParams(); // read album/track and the id from url
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reviewBody, setReviewBody] = useState("");

  // load album/track from the server whenever url changeds
  useEffect(() => {
    setData(null);
    setError("");

    fetch(API + "/api/items/" + type + "/" + id)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        return body;
      })
      .then(setData)
      .catch((err) => setError(err.message || "Could not load this page"));
  }, [type, id]);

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

        {/* the star rating form and the written review stuff goes here */}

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
        <Field.Root>
          <Field.Label>
            Write a review: 
          </Field.Label>
          <Textarea placeholder="Write Review Here..." variant="outline" autoresize maxLength={500} value={reviewBody} onChange={(e) => setReviewBody(e.target.value)} />
          <Field.HelperText>{reviewBody.length}/500 characters</Field.HelperText>
        </Field.Root>
      </div>

      <div className="submit-review">
        <Button colorPalette="purple">
          Submit Review
        </Button>
      </div>

      
      <div className="icon-buttons">
        <IconButton aria-label="Search for tracks/albums" colorPalette="purple" onClick={() => navigate("/Search")}>
          <LuSearch />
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