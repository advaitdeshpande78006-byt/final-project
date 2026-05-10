import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiDelete, apiGet, apiPost, apiPut } from "../api"

export default function ProfilePage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [rsvps, setRsvps] = useState([])
  const [saved, setSaved] = useState([])
  const [hostApps, setHostApps] = useState([])
  const [usernameInput, setUsernameInput] = useState("")
  const [emailInput, setEmailInput] = useState("")
  const [imageInput, setImageInput] = useState("")
  const [fullName, setFullName] = useState("")
  const [applyEmail, setApplyEmail] = useState("")
  const [reason, setReason] = useState("")
  const [experience, setExperience] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setError("")
    try {
      const userId = localStorage.getItem("userId")
      const profile = await apiGet("/users/" + userId)
      const rsvpRows = await apiGet("/rsvps/user/" + userId)
      const savedRows = await apiGet("/saved-events/user/" + userId)
      const appRows = await apiGet("/host-applications/me")

      setUser(profile)
      setRsvps(rsvpRows)
      setSaved(savedRows)
      setHostApps(appRows)

      setUsernameInput(profile.username || "")
      setEmailInput(profile.email || "")
      setImageInput(profile.profileImage || "")

      if (profile.username) {
        setFullName(profile.username)
      }
      if (profile.email) {
        setApplyEmail(profile.email)
      }
    } catch (e) {
      setError(e.message)
    }
  }

  async function updateProfile() {
    setMessage("")
    setError("")
    try {
      const userId = localStorage.getItem("userId")
      await apiPut("/users/" + userId, {
        username: usernameInput,
        email: emailInput,
        profileImage: imageInput
      })
      setMessage("Profile updated")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function deleteAccount() {
    setMessage("")
    setError("")

    const ok = window.confirm("Delete your account permanently?")
    if (!ok) {
      return
    }

    try {
      const userId = localStorage.getItem("userId")
      await apiDelete("/users/" + userId)

      localStorage.removeItem("token")
      localStorage.removeItem("role")
      localStorage.removeItem("userId")
      localStorage.removeItem("username")

      navigate("/signup")
    } catch (e) {
      setError(e.message)
    }
  }

  async function applyHost() {
    setMessage("")
    setError("")
    try {
      await apiPost("/host-applications", {
        fullName: fullName,
        email: applyEmail,
        reason: reason,
        experience: experience
      })
      setMessage("Host application submitted")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function updateHostApp(id) {
    setMessage("")
    setError("")
    try {
      await apiPut("/host-applications/" + id, {
        fullName: fullName,
        email: applyEmail,
        reason: reason,
        experience: experience
      })
      setMessage("Host application updated")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function deleteHostApp(id) {
    setMessage("")
    setError("")
    try {
      await apiDelete("/host-applications/" + id)
      setMessage("Host application deleted")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="container">
      <h1>Profile</h1>

      {user && (
        <div className="card">
          <p>Username: {user.username}</p>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
          <input value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} placeholder="Username" />
          <input value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="Email" />
          <input value={imageInput} onChange={(e) => setImageInput(e.target.value)} placeholder="Profile Image URL" />
          <button onClick={updateProfile}>Update Profile</button>
          <button className="secondary" onClick={deleteAccount}>Delete Account</button>
        </div>
      )}

      <div className="card">
        <h3>RSVP'd Events</h3>
        {rsvps.length === 0 && <p>No RSVP records.</p>}
        {rsvps.map((x) => (
          <div key={x._id}>
            <p>{x.eventId ? x.eventId.title : "Event missing"}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Saved Events</h3>
        {saved.length === 0 && <p>No saved events.</p>}
        {saved.map((x) => (
          <div key={x._id}>
            <p>{x.eventId ? x.eventId.title : "Event missing"}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Apply for Host</h3>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" />
        <input value={applyEmail} onChange={(e) => setApplyEmail(e.target.value)} placeholder="Email" />
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
        <textarea value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Experience" />
        <button onClick={applyHost}>Submit Application</button>

        {hostApps.length === 0 && <p>No host applications.</p>}
        {hostApps.map((x) => (
          <div className="card" key={x._id}>
            <p>Status: {x.status}</p>
            <p>Reason: {x.reason}</p>
            <button onClick={() => updateHostApp(x._id)}>Update Application</button>
            <button className="secondary" onClick={() => deleteHostApp(x._id)}>Delete Application</button>
          </div>
        ))}
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  )
}

