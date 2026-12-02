import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../api";
import { IconButton } from "@chakra-ui/react";
import { TfiHome } from "react-icons/tfi";
import { LuSearch } from "react-icons/lu";
import { FaUserFriends } from "react-icons/fa";
import { LuSparkles } from "react-icons/lu"
import '../App.css'

async function authFetch(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(API + path, {
    ...options,
    headers: { ...options.headers, Authorization: "Bearer " + token },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || "Request failed");
  return body;
}

export default function Recommendations() {
  const navigate = useNavigate();
  const loggedIn = Boolean(localStorage.getItem("token"));
  const [personalized, setPersonalized] = useState(null);
  const [trending, setTrending] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loggedIn) return;

    authFetch("/api/recommendations")
      .then((data) => {
        setPersonalized(data.personalized);
        setTrending(data.trending);
      })
      .catch((err) => setError(err.message || "Could not load recommendations"));
  }, [loggedIn]);

  if (!loggedIn)
    return (
      <div>
        <h1>Recommendations</h1>
        <p>
          <Link to="/login">Log in</Link> to get recommendations from the music you
          review.
        </p>
      </div>
    );

  return (
    <>
      <div>
        <h1>Recommendations</h1>
        {error && <p className="error">{error}</p>}
        {!personalized && !error && <p>Loading...</p>}

        {personalized && personalized.length === 0 && (
          <p>
            Review a few albums or tracks and we'll find similar music for you.{' '}
            <Link to="/Search">Search</Link> for something to review.
          </p>
        )}

        {personalized && personalized.length > 0 && (
          <section>
            <h2>For You</h2>
            <ul className="results">
              {personalized.map((p) => (
                <li key={p.item_type + ":" + p.item_id}>
                  <Link to={"/itempage/" + p.item_type + "/" + p.item_id}>
                    {p.item_image_url && (
                      <img src={p.item_image_url} alt="" width="56" height="56" />
                    )}
                    <span>
                      <strong>{p.item_name}</strong> — {p.item_artist}
                      <br />
                      <span className="review-meta">{p.reason}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {trending && trending.length > 0 && (
          <section>
            <h2>Trending in ChordCritic</h2>
            <ul className="results">
              {trending.map((t) => (
                <li key={t.item_type + ":" + t.item_id}>
                  <Link to={"/itempage/" + t.item_type + "/" + t.item_id}>
                    {t.item_image_url && (
                      <img src={t.item_image_url} alt="" width="56" height="56" />
                    )}
                    <span>
                      <strong>{t.item_name}</strong> — {t.item_artist}
                      <br />
                      <span className="review-meta">
                        {t.review_count}{' '}
                        {t.review_count === 1 ? 'review' : 'reviews'} · ★{' '}
                        {Math.round(t.avg_rating * 10) / 10}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {trending && trending.length === 0 && (
          <p>Nothing is trending yet. Be the first to review something!</p>
        )}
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
