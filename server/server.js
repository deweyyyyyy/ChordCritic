import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "./db.js";
import { validateProfileUpdate } from "./profileValidation.js";

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",") ?? true }));

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("JWT_SECRET is not set. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const signToken = (user) =>
  jwt.sign({ sub: String(user.id), username: user.username }, JWT_SECRET, { expiresIn: "7d" });

function requireAuth(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "missing bearer token" });
  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "invalid or expired token" });
  }
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/auth/register", async (req, res) => {
  const { username, email, password } = req.body ?? {};
  if (
    typeof username !== "string" || typeof email !== "string" || typeof password !== "string" ||
    !username.trim() || !email.trim() || !password
  )
    return res.status(400).json({ error: "username, email, and password are required" });
  if (password.length < 8)
    return res.status(400).json({ error: "password must be at least 8 characters" });

  try {
    const password_hash = await bcrypt.hash(password, 10);
    const sql =
      "insert into users (username, display_name, email, password_hash) " +
      "values ($1, $1, lower($2), $3) " +
      "returning id, username, email, display_name, created_at";
    const { rows } = await pool.query(sql, [username.trim(), email.trim(), password_hash]);
    res.status(201).json({ token: signToken(rows[0]), user: rows[0] });
  } catch (err) {
    if (err.code === "23505")
      return res.status(409).json({ error: "that username or email is already taken" });
    console.error(err);
    res.status(500).json({ error: "internal server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password)
    return res.status(400).json({ error: "email and password are required" });

  const sql = "select id, username, email, display_name, password_hash, created_at " +
    "from users where email = lower($1)";
  const { rows } = await pool.query(sql, [email.trim()]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: "invalid email or password" });

  delete user.password_hash;
  res.json({ token: signToken(user), user });
});

app.get("/api/auth/me", requireAuth, async (req, res) => {
  const { rows } = await pool.query(
    "select id, username, email, display_name, created_at from users where id = $1",
    [req.auth.sub]
  );
  if (!rows[0]) return res.status(404).json({ error: "user not found" });
  res.json({ user: rows[0] });
});

// profile editing
app.get("/api/profile", requireAuth, async (req, res) => {
  const { rows } = await pool.query(
    "select id, username, email, display_name, bio, created_at from users where id = $1",
    [req.auth.sub]
  );

  if (!rows[0]) return res.status(404).json({ error: "user not found" });
  res.json({ user: rows[0] });
});

app.patch("/api/profile", requireAuth, async (req, res) => {
  const { displayName, bio } = req.body ?? {};

  const errors = validateProfileUpdate({ displayName, bio });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0] });
  }

  const { rows } = await pool.query(
    "update users set display_name = $1, bio = $2 where id = $3 " +
      "returning id, username, email, display_name, bio, created_at",
    [displayName.trim(), bio, req.auth.sub]
  );

  if (!rows[0]) return res.status(404).json({ error: "user not found" });
  res.json({ user: rows[0] });
});

const SPOTIFY_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
let spotifyToken = null;
let spotifyTokenExpires = 0;

async function getSpotifyToken() {
  if (spotifyToken && Date.now() < spotifyTokenExpires) return spotifyToken;

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(SPOTIFY_ID + ":" + SPOTIFY_SECRET).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error("Spotify token request failed: " + res.status);

  const data = await res.json();
  spotifyToken = data.access_token;
  spotifyTokenExpires = Date.now() + (data.expires_in - 60) * 1000;
  return spotifyToken;
}

app.get("/api/search", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) return res.status(400).json({ error: "enter something to search for" });
  if (!SPOTIFY_ID || !SPOTIFY_SECRET)
    return res.status(500).json({ error: "Spotify credentials are not set on the server" });

  try {
    const token = await getSpotifyToken();
    const params = new URLSearchParams({ q, type: "album,track", limit: "10" });
    const spotifyRes = await fetch("https://api.spotify.com/v1/search?" + params, {
      headers: { Authorization: "Bearer " + token },
    });

    if (!spotifyRes.ok) {
      console.error("Spotify search failed:", spotifyRes.status, await spotifyRes.text());
      return res.status(502).json({ error: "Spotify search failed" });
    }

    const data = await spotifyRes.json();
    const image = (images) => images?.[1]?.url ?? images?.[0]?.url ?? null;

    res.json({
      albums: (data.albums?.items ?? []).filter(Boolean).map((a) => ({
        id: a.id,
        name: a.name,
        artist: a.artists.map((x) => x.name).join(", "),
        image_url: image(a.images),
      })),
      tracks: (data.tracks?.items ?? []).filter(Boolean).map((t) => ({
        id: t.id,
        name: t.name,
        artist: t.artists.map((x) => x.name).join(", "),
        image_url: image(t.album?.images),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Could not reach Spotify" });
  }
});

app.get("/api/items/:type/:id", async (req, res) => {
  const { type, id } = req.params;
  if (type !== "album" && type !== "track")
    return res.status(400).json({ error: "type must be album or track" });
  if (!SPOTIFY_ID || !SPOTIFY_SECRET)
    return res.status(500).json({ error: "Spotify credentials are not set on the server" });

  try {
    const token = await getSpotifyToken();
    const spotifyRes = await fetch(
      "https://api.spotify.com/v1/" + type + "s/" + encodeURIComponent(id),
      { headers: { Authorization: "Bearer " + token } }
    );
    if (spotifyRes.status === 404) return res.status(404).json({ error: "not found on Spotify" });
    if (!spotifyRes.ok) {
      console.error("Spotify item failed:", spotifyRes.status, await spotifyRes.text());
      return res.status(502).json({ error: "Spotify lookup failed" });
    }

    const s = await spotifyRes.json();
    const images = type === "album" ? s.images : s.album?.images;
    const item = {
      id: s.id,
      type,
      name: s.name,
      artist: s.artists.map((a) => a.name).join(", "),
      image_url: images?.[0]?.url ?? null,
    };

    const stats = await pool.query(
      "select avg(rating)::float as average, count(*)::int as count " +
        "from reviews where item_type = $1 and item_id = $2",
      [type, id]
    );
    const reviews = await pool.query(
      "select r.id, r.rating, r.body, r.created_at, u.username " +
        "from reviews r join users u on u.id = r.user_id " +
        "where r.item_type = $1 and r.item_id = $2 order by r.created_at desc",
      [type, id]
    );

    const { average, count } = stats.rows[0];
    res.json({
      item,
      average: average === null ? null : Math.round(average * 10) / 10,
      count,
      reviews: reviews.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "could not load this item" });
  }
});

// Express 5 forwards thrown async errors here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log("ChordCritic API listening on port " + port));