import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link, useParams } from "react-router-dom";
import { API } from "../api";
import { IconButton } from "@chakra-ui/react"
import { TfiHome } from "react-icons/tfi"
import { LuSearch } from "react-icons/lu"
import { FaUserFriends } from "react-icons/fa"
import { Button } from "@chakra-ui/react"
import { LuSparkles } from "react-icons/lu"

export default function Profile({ user, onUserUpdate }) {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [displayName, setDisplayName] = useState(user?.display_name || user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(Boolean(user));

  // load user's saved profile when the page opens
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;

    const token = localStorage.getItem("token");

    fetch(API + "/api/profile", {
      headers: { Authorization: "Bearer " + token },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load profile");
        return data.user;
      })
      .then((profile) => {
        setDisplayName(profile.display_name || profile.username);
        setBio(profile.bio || "");
      })
      .catch((err) => setError(err.message || "Could not load profile"))
      .finally(() => setLoading(false));
  }, [userId]);

        fetch(API + "/api/users/" + userId + "/reviews")
        .then((res) => res.json())
        .then((data) => setReviews(data.reviews || []))
        .catch(() => {});

  // save updated display name and bio
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const token = localStorage.getItem("token");

    try {
      const res = await fetch(API + "/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ displayName, bio }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not update profile");
        return;
      }

      onUserUpdate?.(data.user);
      setDisplayName(data.user.display_name || data.user.username);
      setBio(data.user.bio || "");
      setMessage("Profile updated successfully");
    } catch {
      setError("Could not reach the server. Is it running?");
    }
  }

  if (!user) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>Profile</h1>
          <p className="profile-login-message">You must log in to edit your profile.</p>
          <Button colorPalette="purple" onClick={() => navigate("/login")}>
            Log In
          </Button>
        </div>
      </section>
    );
  }

  if (loading) return <p>Loading profile...</p>;

  return (
    <>
      <section className="profile-page">
        <div className="profile-card">
          <div className="profile-heading">
            <div>
              <h1>Your Profile</h1>
              <p>@{user.display_name || user.username}</p>
            </div>
          </div>

          <div className="ticks profile-divider"></div>

          <div className="profile-info">
            <div>
              <span>Username</span>
              <strong>{user.username}</strong>
            </div>

            <div>
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div className="ticks profile-divider"></div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <label>
              Display Name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                required
              />
              <span className="profile-count">{displayName.length}/50</span>
            </label>

            <label>
              Bio
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={300}
                rows={5}
                placeholder="Introduce yourself! (max 300 characters)"
              />
              <span className="profile-count">{bio.length}/300</span>
            </label>

            {error && <p className="profile-error">{error}</p>}
            {message && <p className="profile-success">{message}</p>}

            <div className="profile-actions">
              <Button colorPalette="purple" type="submit">
                Save Changes
              </Button>

              <Button className="profile-cancel" type="button" variant="outline" onClick={() => navigate("/")}>
                Cancel
              </Button>
            </div>
          </form>
          <h2 className="review-heading">Your Reviews ({reviews.length})</h2>
            {reviews.length === 0 && <p>You haven't reviewed anything yet.</p>}
            {reviews.map((r) => (
            <div key={r.id} className="review">
                <Link to={"/ItemPage/" + r.item_type + "/" + r.item_id} className="profile-review">
                {r.item_image_url && <img src={r.item_image_url} alt="" width="56" height="56" />}
                <span>
                    <strong>{r.item_name}</strong> <span>★ {r.rating}</span>
                    <br />
                    {r.item_artist}
                </span>
                </Link>
                {r.body && <p className="profile-review-body">{r.body}</p>}
            </div>
            ))}
          <div className="ticks profile-divider profile-divider-bottom"></div>
        </div>
      </section>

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