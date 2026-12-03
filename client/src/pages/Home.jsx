import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API } from '../api'
import { Avatar, Button, IconButton, Text } from '@chakra-ui/react'
import { TfiHome } from 'react-icons/tfi'
import { LuSearch } from 'react-icons/lu'
import { FaUserFriends } from 'react-icons/fa'
import { LuSparkles } from "react-icons/lu"
import '../App.css'

// short relative timestamp for feed entries, e.g. "4h ago"
function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return minutes + 'm ago'
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours + 'h ago'
  const days = Math.floor(hours / 24)
  if (days < 30) return days + 'd ago'
  return new Date(dateString).toLocaleDateString()
}

function Home({ user, onLogout }) {
  const navigate = useNavigate()
  const [reviews, setReviews] = useState(null)
  const [scope, setScope] = useState('friends')
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch(API + '/api/feed', {
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Could not load the feed')
        return data
      })
      .then((data) => {
        setReviews(data.reviews)
        setScope(data.scope)
      })
      .catch((err) => setError(err.message || 'Could not load the feed'))
  }, [user])

  return (
    <>
      <section id="center">
        <div>
          <h1>Welcome to ChordCritic</h1>
          <p>
            See what you and your friends are listening to, then rate it yourself!
          </p>
        </div>
      </section>

      <div className="ticks"></div>

      <section id="feed">
        <h2>Recent reviews</h2>

        {error && <p className="error">{error}</p>}
        {!reviews && !error && <p>Loading...</p>}
        {reviews && reviews.length === 0 && (
          <p>No reviews yet. Search for an album or track and write the first one!</p>
        )}

        {reviews && scope === 'global' && reviews.length > 0 && (
          user ? (
            <p>
              These are the latest reviews from everyone. Add{' '}
              <Link to="/friends"><code>friends</code></Link> to fill your feed with people you
              follow.
            </p>
          ) : (
            <p>
              These are the latest reviews from everyone. <Link to="/login"><code>Log in</code></Link>{' '}
              to see your friends' reviews.
            </p>
          )
        )}

        <ul className="results">
          {(reviews ?? []).map((r) => (
            <li key={r.id}>
              <Link to={'/itempage/' + r.item_type + '/' + r.item_id}>
                {r.item_image_url && (
                  <img src={r.item_image_url} alt="" width="56" height="56" />
                )}
                <span>
                  <strong>{r.item_name}</strong> — {r.item_artist}
                  <br />
                  <span className="review-meta">
                    {r.username} gave it ★ {r.rating} · {timeAgo(r.created_at)}
                  </span>
                  {r.body && <p>{r.body}</p>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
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

      <div className="ticks"></div>
      <section id="spacer"></section>

      <section id="signup">
        {user ? (
          <>
          <div className="user-summary">
            <Text>
              Hi,{' '}
              <Link to="/profile">{user.display_name || user.username}</Link>{' '}
            </Text>
            <Avatar.Root>
              <Avatar.Fallback name = {user.display_name || user.username} />
              <Avatar.Image src = {user.avatarUrl} alt = {user.display_name || user.username} />
            </Avatar.Root>
          </div>
            <Button className="logout-gap" colorPalette="purple" onClick={() => onLogout?.()}>
              Log Out
            </Button>
          </>
        ) : (
          <>
            <Button colorPalette="purple" className="button-gap" onClick={() => navigate("/signup")}>
              Sign Up
            </Button>
            <Button colorPalette="purple" className="button-gap" onClick={() => navigate("/login")}>
              Log In
            </Button>
          </>
        )}
      </section>
    </>
  )
}

export default Home