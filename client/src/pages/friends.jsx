import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../api";
import { Button, ButtonGroup } from "@chakra-ui/react"
import { IconButton } from "@chakra-ui/react";
import { TfiHome } from "react-icons/tfi";
import { LuSearch } from "react-icons/lu";
import { FaUserFriends } from "react-icons/fa";
import { FiUserPlus } from "react-icons/fi";
import { FiUsers } from "react-icons/fi";
import { FiUserMinus } from "react-icons/fi";
import { LuSparkles } from "react-icons/lu"
import '../App.css'
import { Tabs } from "@chakra-ui/react"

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

export default function Friends() {
  const loggedIn = Boolean(localStorage.getItem("token"));
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [others, setOthers] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function load(q = "") {
    setError("");
    try {
      const [f, u] = await Promise.all([
        authFetch("/api/friends"),
        authFetch("/api/users?q=" + encodeURIComponent(q)),
      ]);
      setFriends(f.friends);
      setOthers(u.users);
    } catch (err) {
      setError(err.message || "Could not load friends");
    }
  }

  useEffect(() => {
    if (loggedIn) load();
  }, [loggedIn]);

  async function addFriend(id) {
    try {
      await authFetch("/api/friends/" + id, { method: "POST" });
      await load(query);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeFriend(id) {
    try {
      await authFetch("/api/friends/" + id, { method: "DELETE" });
      await load(query);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    load(query);
  }

  if (!loggedIn)
    return (
      <div>
        <h1>Friends</h1>
        <p>
          <Link to="/login">Log in</Link> to find and add friends.
        </p>
      </div>
    );

  return (
    <>
        <div>
        <h1>Friends</h1>
        {error && <p className="error">{error}</p>}

        <Tabs.Root 
            defaultValue="friends" 
            variant="plain"
        >
            <Tabs.List>
            <Tabs.Trigger value="friends" _selected={{ color: "white"}}>My Friends ({friends.length}) <FiUsers /></Tabs.Trigger>
            <Tabs.Trigger value="find" _selected={{ color: "white"}}>Find Friends <FiUserPlus /> </Tabs.Trigger>
            <Tabs.Indicator rounded="full" bg="purple.solid"/>
            </Tabs.List>

            <Tabs.Content value="friends">
            {friends.length === 0 && <p>You haven't added anyone yet. Click the <code>Find People</code> tab.</p>}
            <ul className="people">
                {friends.map((f) => (
                <li key={f.id}>
                    <span>{f.username}</span>
                    <Button size="sm" variant="outline" colorPalette="purple" onClick={() => removeFriend(f.id)}>
                    Remove <FiUserMinus />
                    </Button>
                </li>
                ))}
            </ul>
            </Tabs.Content>

            <Tabs.Content value="find">
            <form onSubmit={handleSearch}>
                <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by username"
                />
                <Button type="submit" colorPalette="purple" className="search-friends">
                Search
                </Button>
            </form>

            {others.length === 0 && <p>No users to add.</p>}
            <ul className="people">
                {others.map((u) => (
                <li key={u.id}>
                    <span>{u.username}</span>
                    <Button size="sm" colorPalette="purple" onClick={() => addFriend(u.id)}>
                    Add Friend <FiUserPlus />
                    </Button>
                </li>
                ))}
            </ul>
            </Tabs.Content>
        </Tabs.Root>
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