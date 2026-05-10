import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { apiDelete, apiGet, apiPost, apiPut } from "../api"

export default function EventDetailsPage() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [detail, setDetail] = useState(null)
  const [eventRsvps, setEventRsvps] = useState([])
  const [myRsvp, setMyRsvp] = useState(null)
  const [bringingFriends, setBringingFriends] = useState(false)
  const [friendsCount, setFriendsCount] = useState(0)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    load()
  }, [id])

  async function load() {
    setError("")
    try {
      const e = await apiGet("/events/" + id)
      const d = await apiGet("/event-details/" + id)
      const list = await apiGet("/rsvps/event/" + id)

      setEvent(e)
      setDetail(d)
      setEventRsvps(list)

      const userId = localStorage.getItem("userId")
      const mine = await apiGet("/rsvps/user/" + userId)

      let found = null
      for (let i = 0; i < mine.length; i += 1) {
        const row = mine[i]
        let eventIdValue = ""
        if (row.eventId && row.eventId._id) {
          eventIdValue = String(row.eventId._id)
        } else {
          eventIdValue = String(row.eventId)
        }

        if (eventIdValue === String(id)) {
          found = row
        }
      }

      if (found) {
        setMyRsvp(found)
        setBringingFriends(found.bringingFriends)
        setFriendsCount(found.friendsCount)
      } else {
        setMyRsvp(null)
        setBringingFriends(false)
        setFriendsCount(0)
      }
    } catch (e) {
      setError(e.message)
    }
  }

  async function createRsvp() {
    setMessage("")
    setError("")
    try {
      await apiPost("/rsvps", {
        eventId: id,
        bringingFriends: bringingFriends,
        friendsCount: friendsCount
      })
      setMessage("RSVP created")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function updateRsvp() {
    setMessage("")
    setError("")
    if (!myRsvp) {
      return
    }

    try {
      await apiPut("/rsvps/" + myRsvp._id, {
        bringingFriends: bringingFriends,
        friendsCount: friendsCount
      })
      setMessage("RSVP updated")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function deleteRsvp() {
    setMessage("")
    setError("")
    if (!myRsvp) {
      return
    }

    try {
      await apiDelete("/rsvps/" + myRsvp._id)
      setMessage("RSVP deleted")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function saveEvent() {
    setMessage("")
    setError("")
    try {
      await apiPost("/saved-events", { eventId: id, note: "", notify: false })
      setMessage("Event saved")
    } catch (e) {
      setError(e.message)
    }
  }

  if (!event) {
    return (
      <div className="container">
        <p>Loading event details...</p>
        {error && <p>{error}</p>}
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Event Details</h1>

      <div className="card">
        <h2>{event.title}</h2>
        <p>{event.date} {event.time}</p>
        <p>{event.organizer}</p>
        <p>{event.campusSection}</p>
        <p>{detail ? detail.description : ""}</p>
        <p>{detail ? detail.imageUrl : ""}</p>
        <button onClick={saveEvent}>Save Event</button>
      </div>

      <div className="card">
        <h3>RSVP</h3>
        <label>
          <input
            type="checkbox"
            checked={bringingFriends}
            onChange={(e) => setBringingFriends(e.target.checked)}
          />
          Bringing Friends
        </label>
        <input
          type="number"
          value={friendsCount}
          onChange={(e) => setFriendsCount(Number(e.target.value))}
          min="0"
        />
        {!myRsvp && <button onClick={createRsvp}>Create RSVP</button>}
        {myRsvp && <button onClick={updateRsvp}>Update RSVP</button>}
        {myRsvp && <button className="secondary" onClick={deleteRsvp}>Delete RSVP</button>}
      </div>

      <div className="card">
        <h3>Popularity</h3>
        <p>RSVP Count: {eventRsvps.length}</p>
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  )
}
