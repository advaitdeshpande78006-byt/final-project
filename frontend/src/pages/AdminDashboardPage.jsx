import { useEffect, useState } from "react"
import { apiDelete, apiGet, apiPut } from "../api"

export default function AdminDashboardPage() {
  const [events, setEvents] = useState([])
  const [apps, setApps] = useState([])
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setError("")
    try {
      const allEvents = await apiGet("/events")
      const allApps = await apiGet("/host-applications")
      setEvents(allEvents)
      setApps(allApps)
    } catch (e) {
      setError(e.message)
    }
  }

  async function approveEvent(id, approved) {
    setMessage("")
    setError("")
    try {
      await apiPut("/events/" + id + "/approval", { approved: approved })
      setMessage("Event moderation updated")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function updateHostStatus(id, status) {
    setMessage("")
    setError("")
    try {
      await apiPut("/host-applications/" + id + "/status", { status: status })
      setMessage("Host application status updated")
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
      <h1>Admin Dashboard</h1>

      <div className="card">
        <h3>Event Moderation</h3>
        {events.map((x) => (
          <div className="card" key={x._id}>
            <p>{x.title}</p>
            <p>Approved: {String(x.approved)}</p>
            <button onClick={() => approveEvent(x._id, true)}>Approve</button>
            <button className="secondary" onClick={() => approveEvent(x._id, false)}>Reject</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Host Applications</h3>
        {apps.map((x) => (
          <div className="card" key={x._id}>
            <p>{x.fullName}</p>
            <p>{x.email}</p>
            <p>{x.status}</p>
            <button onClick={() => updateHostStatus(x._id, "approved")}>Approve</button>
            <button className="secondary" onClick={() => updateHostStatus(x._id, "rejected")}>Reject</button>
            <button className="secondary" onClick={() => updateHostStatus(x._id, "pending")}>Pending</button>
            <button className="secondary" onClick={() => deleteHostApp(x._id)}>Delete</button>
          </div>
        ))}
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  )
}
