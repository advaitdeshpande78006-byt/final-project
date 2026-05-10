import { useEffect, useState } from "react"
import { apiDelete, apiGet, apiPost, apiPut } from "../api"

export default function EventFormPage() {
  const [mine, setMine] = useState([])
  const [selectedId, setSelectedId] = useState("")
  const [detailId, setDetailId] = useState("")
  const [title, setTitle] = useState("")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("")
  const [organizer, setOrganizer] = useState("")
  const [campusSection, setCampusSection] = useState("Central Campus")
  const [description, setDescription] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [mode, setMode] = useState("create")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    loadMine()
  }, [])

  async function loadMine() {
    setError("")
    try {
      const rows = await apiGet("/events?mine=true")
      setMine(rows)
    } catch (e) {
      setError(e.message)
    }
  }

  async function selectEvent(id) {
    setSelectedId(id)
    setDetailId("")
    if (!id) {
      setMode("create")
      return
    }

    setMode("edit")
    const row = mine.find((x) => x._id === id)
    if (row) {
      setTitle(row.title)
      setDate(row.date)
      setTime(row.time)
      setOrganizer(row.organizer)
      setCampusSection(row.campusSection)
    }

    try {
      const detail = await apiGet("/event-details/" + id)
      if (detail && detail._id) {
        setDetailId(detail._id)
      } else {
        setDetailId("")
      }

      setDescription(detail.description || "")
      setImageUrl(detail.imageUrl || "")
    } catch (e) {
      setDescription("")
      setImageUrl("")
      setDetailId("")
    }
  }

  async function createEventAndDetail() {
    setMessage("")
    setError("")
    try {
      const createdEvent = await apiPost("/events", {
        title: title,
        date: date,
        time: time,
        organizer: organizer,
        campusSection: campusSection
      })

      await apiPost("/event-details", {
        eventId: createdEvent._id,
        description: description,
        imageUrl: imageUrl
      })

      setMessage("Event submitted")
      await loadMine()
    } catch (e) {
      setError(e.message)
    }
  }

  async function updateEventAndDetail() {
    setMessage("")
    setError("")
    if (!selectedId) {
      setError("Select an event first")
      return
    }

    try {
      await apiPut("/events/" + selectedId, {
        title: title,
        date: date,
        time: time,
        organizer: organizer,
        campusSection: campusSection
      })

      if (detailId) {
        await apiPut("/event-details/" + detailId, {
          description: description,
          imageUrl: imageUrl
        })
      }

      setMessage("Event updated")
      await loadMine()
    } catch (e) {
      setError(e.message)
    }
  }

  async function deleteEvent() {
    setMessage("")
    setError("")
    if (!selectedId) {
      setError("Select an event first")
      return
    }

    try {
      if (detailId) {
        await apiDelete("/event-details/" + detailId)
      }
      await apiDelete("/events/" + selectedId)
      setMessage("Event deleted")
      setSelectedId("")
      setDetailId("")
      await loadMine()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="container">
      <h1>Event Form (Create/Edit)</h1>

      <div className="card">
        <select value={selectedId} onChange={(e) => selectEvent(e.target.value)}>
          <option value="">Create New Event</option>
          {mine.map((x) => (
            <option key={x._id} value={x._id}>{x.title}</option>
          ))}
        </select>

        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
        <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="Date" />
        <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="Time" />
        <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} placeholder="Organizer" />
        <select value={campusSection} onChange={(e) => setCampusSection(e.target.value)}>
          <option value="Central Campus">Central Campus</option>
          <option value="North Campus">North Campus</option>
          <option value="South Campus">South Campus</option>
          <option value="East Campus">East Campus</option>
          <option value="West Campus">West Campus</option>
          <option value="Off Campus">Off Campus</option>
        </select>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
        <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL" />

        {mode === "create" && <button onClick={createEventAndDetail}>Create</button>}
        {mode === "edit" && <button onClick={updateEventAndDetail}>Update</button>}
        {mode === "edit" && <button className="secondary" onClick={deleteEvent}>Delete</button>}
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  )
}
