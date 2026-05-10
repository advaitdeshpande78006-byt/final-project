import { Link, useNavigate } from "react-router-dom"

export default function Navbar() {
  const navigate = useNavigate()
  const token = localStorage.getItem("token")
  const username = localStorage.getItem("username")

  function logout() {
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    localStorage.removeItem("userId")
    localStorage.removeItem("username")
    navigate("/login")
  }

  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/browse">Browse</Link>
      <Link to="/about">About</Link>
      <Link to="/event-form">Event Form</Link>
      <Link to="/profile">Profile</Link>
      <Link to="/preferences">Preferences</Link>
      <Link to="/saved-events">Saved Events</Link>
      <Link to="/admin">Admin</Link>

      {!token && <Link to="/login">Login</Link>}
      {!token && <Link to="/signup">Signup</Link>}

      {token && <button className="secondary" onClick={logout}>Logout</button>}
      <span className="nav-user">{username || "Guest"}</span>
    </nav>
  )
}
