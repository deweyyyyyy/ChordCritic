import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link, Text } from "@chakra-ui/react"
import { Avatar } from "@chakra-ui/react"
import { IconButton } from "@chakra-ui/react"
import { TfiHome } from "react-icons/tfi"
import { LuSearch } from "react-icons/lu"
import { FaUserFriends } from "react-icons/fa"
import { Button } from "@chakra-ui/react"
import { Link as RouterLink } from "react-router-dom"
import '../App.css'

function Home({ user, onLogout }) {
   const navigate = useNavigate()
   const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div>
          <h1>Welcome to ChordCritic</h1>
          <p>
            Create an account with <code>Sign Up</code> or if you have an account <code>Log In</code> to get started!
          </p>
        </div>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>If you're logged in, click on your username to customize your profile</h2>
          <p>You can also click on the icons at the bottom to go to search for tracks/albums, return home, or find friends! </p>
        </div>
      </section>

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

      <div className="ticks"></div>
      <section id="spacer"></section>

      <section id="signup">
        {user ? (
          <>
          <div className="user-summary">
            <Text> Hi, {" "}
              <Link 
                variant="underline" 
                href="/profile"
                colorPalette="purple"
                >
                  <RouterLink to="/profile">{user.display_name || user.username}</RouterLink>
              </Link>{" "}
            </Text>
            <Avatar.Root>
              <Avatar.Fallback name = {user.username} />
              <Avatar.Image src = {user.avatarUrl} alt = {user.username} />
            </Avatar.Root>
          </div>
            <Button className="logout-gap" colorPalette="purple" onClick={() => { console.log("logout clicked", onLogout); onLogout?.(); }}>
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