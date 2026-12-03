import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../api";
import { Button, ButtonGroup } from "@chakra-ui/react"
import { IconButton } from "@chakra-ui/react";
import { TfiHome } from "react-icons/tfi";
import { LuSearch } from "react-icons/lu";
import { FaUserFriends } from "react-icons/fa";
import { LuSparkles } from "react-icons/lu"

export default function Search() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(API + "/api/search?q=" + encodeURIComponent(query));
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Search failed");
        return;
      }
      setResults(data);
    } catch {
      setError("Could not reach the server. Is it running?");
    }
  }

  return (
    <>
      <div>
        <h1>Search</h1>

        <form onSubmit={handleSearch} className="search-form">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search albums or tracks"
          />
          <div className="search-button"> 
            <Button colorPalette="purple" onClick={handleSearch}>
              Search
            </Button>
          </div>
        </form>

        {error && <p className="error">{error}</p>}

        {results && (
          <>
            <ResultList title="Albums" type="album" items={results.albums} />
            <ResultList title="Tracks" type="track" items={results.tracks} />
          </>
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

function ResultList({ title, type, items }) {
  return (
    <section>
      <h2>{title}</h2>
      {items.length === 0 && <p>No {title.toLowerCase()} found.</p>}

      <ul className="results">
        {items.map((item) => (
          <li key={item.id}>
            <Link to={"/ItemPage/" + type + "/" + item.id}>
              {item.image_url && <img src={item.image_url} alt="" width="56" height="56" />}
              <span>
                <strong>{item.name}</strong>
                <br />
                {item.artist}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}