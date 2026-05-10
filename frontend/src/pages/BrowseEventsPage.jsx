import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { apiGet } from "../api"

export default function BrowseEventsPage() {
  const [events, setEvents] = useState([])
  const [prefs, setPrefs] = useState([])
  const [query, setQuery] = useState("")
  const [campus, setCampus] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    load()
  }, [])

  function keywordMap() {
    return {
      Technology: ["tech", "coding", "programming", "software", "ai", "computer"],
      Academics: ["study", "academic", "research", "exam", "course", "lecture"],
      Clubs: ["club", "society", "organization", "member"],
      Culture: ["culture", "international", "festival", "dance", "music", "art"],
      Sports: ["sport", "game", "tournament", "fitness", "basketball", "soccer"],
      Social: ["social", "meet", "network", "party", "hangout"]
    }
  }

  function eventText(event) {
    const parts = []
    if (event.title) {
      parts.push(event.title)
    }
    if (event.organizer) {
      parts.push(event.organizer)
    }
    if (event.campusSection) {
      parts.push(event.campusSection)
    }
    return parts.join(" ").toLowerCase()
  }

  function scoreEvent(event, selected) {
    const map = keywordMap()
    const text = eventText(event)
    let score = 0

    for (let i = 0; i < selected.length; i += 1) {
      const category = selected[i]
      const words = map[category]
      if (!words) {
        continue
      }

      for (let j = 0; j < words.length; j += 1) {
        const word = words[j]
        if (text.includes(word)) {
          score += 1
        }
      }
    }

    return score
  }

  async function load() {
    setError("")
    try {
      const rows = await apiGet("/events")
      setEvents(rows)

      const userId = localStorage.getItem("userId")
      const prefRes = await apiGet("/preferences/" + userId)
      if (prefRes && Array.isArray(prefRes.categories)) {
        setPrefs(prefRes.categories)
      } else {
        setPrefs([])
      }
    } catch (e) {
      setError(e.message)
    }
  }

  function filteredRows() {
    let rows = events.slice()

    if (query.trim() !== "") {
      rows = rows.filter((x) => x.title.toLowerCase().includes(query.toLowerCase()))
    }

    if (campus !== "") {
      rows = rows.filter((x) => x.campusSection === campus)
    }

    rows.sort((a, b) => {
      const aScore = scoreEvent(a, prefs)
      const bScore = scoreEvent(b, prefs)

      if (aScore > bScore) {
        return -1
      }
      if (aScore < bScore) {
        return 1
      }
      return 0
    })

    return rows
  }

  const rows = filteredRows()

  return (
    <div className="container">
      <h1>Browse Events</h1>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title" />
      <select value={campus} onChange={(e) => setCampus(e.target.value)}>
        <option value="">All Campuses</option>
        <option value="Central Campus">Central Campus</option>
        <option value="North Campus">North Campus</option>
        <option value="South Campus">South Campus</option>
        <option value="East Campus">East Campus</option>
        <option value="West Campus">West Campus</option>
        <option value="Off Campus">Off Campus</option>
      </select>

      {error && <p>{error}</p>}
      {rows.length === 0 && <p>No matching events.</p>}

      {rows.map((event) => {
        const score = scoreEvent(event, prefs)
        return (
          <div className="card" key={event._id}>
            <h3>{event.title}</h3>
            <p>{event.date} {event.time}</p>
            <p>{event.organizer}</p>
            <p>{event.campusSection}</p>
            {prefs.length > 0 && score > 0 && <p>Recommended for your interests</p>}
            <Link to={"/events/" + event._id}>Open Details</Link>
          </div>
        )
      })}
    </div>
  )
}

