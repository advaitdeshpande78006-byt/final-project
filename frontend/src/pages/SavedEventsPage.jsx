import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { apiDelete, apiGet, apiPut } from "../api"

export default function SavedEventsPage() {
  const [saved, setSaved] = useState([])
  const [recommendations, setRecommendations] = useState({ similarByHost: [], nearbyByCampus: [] })
  const [editId, setEditId] = useState("")
  const [note, setNote] = useState("")
  const [notify, setNotify] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setError("")
    try {
      const userId = localStorage.getItem("userId")
      const rows = await apiGet("/saved-events/user/" + userId)
      const recs = await apiGet("/saved-events/recommendations/" + userId)

      setSaved(rows)
      setRecommendations(recs)
    } catch (e) {
      setError(e.message)
    }
  }

  function startEdit(row) {
    setEditId(row._id)
    setNote(row.note || "")
    setNotify(Boolean(row.notify))
  }

  async function saveUpdate() {
    setMessage("")
    setError("")
    if (!editId) {
      setError("Select a saved event first")
      return
    }

    try {
      await apiPut("/saved-events/" + editId, {
        note: note,
        notify: notify
      })
      setMessage("Saved event updated")
      setEditId("")
      setNote("")
      setNotify(false)
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function remove(id) {
    setMessage("")
    setError("")
    try {
      await apiDelete("/saved-events/" + id)
      setMessage("Saved event removed")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  function row(title, list) {
    return (
      <div className="card">
        <h3>{title}</h3>
        {list.length === 0 && <p>No events.</p>}
        <div className="row-scroll">
          {list.map((event) => (
            <div className="tile" key={event._id}>
              <p>{event.title}</p>
              <p>{event.organizer}</p>
              <p>{event.campusSection}</p>
              <Link to={"/events/" + event._id}>Open</Link>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const similar = recommendations.similarByHost || []
  const nearby = recommendations.nearbyByCampus || []

  return (
    <div className="container">
      <h1>Saved Events</h1>

      <div className="card">
        <h3>My Saved Events</h3>
        {saved.length === 0 && <p>No saved events.</p>}
        {saved.map((row) => (
          <div className="card" key={row._id}>
            <p>{row.eventId ? row.eventId.title : "Event missing"}</p>
            <p>Note: {row.note}</p>
            <p>Notify: {String(row.notify)}</p>
            <button onClick={() => startEdit(row)}>Edit Saved Record</button>
            <button className="secondary" onClick={() => remove(row._id)}>Remove</button>
          </div>
        ))}

        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Saved note" />
        <label>
          <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
          Notify me
        </label>
        <button onClick={saveUpdate}>Update Saved Record</button>
      </div>

      {row("Similar Events by Same Hosts", similar)}
      {row("Nearby Events by Same Campus Regions", nearby)}

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  )
}
