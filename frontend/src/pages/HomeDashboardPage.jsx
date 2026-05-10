import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { apiGet } from "../api"

export default function HomeDashboardPage() {
  const [trending, setTrending] = useState([])
  const [sections, setSections] = useState({})
  const [prefs, setPrefs] = useState([])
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

  function sortByPrefs(rows, selected) {
    const copy = rows.slice()
    copy.sort((a, b) => {
      const aScore = scoreEvent(a, selected)
      const bScore = scoreEvent(b, selected)

      if (aScore > bScore) {
        return -1
      }
      if (aScore < bScore) {
        return 1
      }
      return 0
    })
    return copy
  }

  async function load() {
    setError("")
    try {
      const trend = await apiGet("/events/trending")

      const names = ["Central Campus", "North Campus", "South Campus", "East Campus", "West Campus", "Off Campus"]
      const base = {}
      for (let i = 0; i < names.length; i += 1) {
        const name = names[i]
        const rows = await apiGet("/events/campus/" + encodeURIComponent(name))
        base[name] = rows
      }

      let selectedPrefs = []
      const token = localStorage.getItem("token")
      const userId = localStorage.getItem("userId")

      if (token && userId) {
        try {
          const prefRes = await apiGet("/preferences/" + userId)
          if (prefRes && Array.isArray(prefRes.categories)) {
            selectedPrefs = prefRes.categories
          }
        } catch (prefErr) {
          selectedPrefs = []
        }
      }

      setPrefs(selectedPrefs)

      const sortedTrend = sortByPrefs(trend, selectedPrefs)
      const sortedSections = {}

      const keys = Object.keys(base)
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i]
        sortedSections[key] = sortByPrefs(base[key], selectedPrefs)
      }

      setTrending(sortedTrend)
      setSections(sortedSections)
    } catch (e) {
      setError(e.message)
    }
  }

  function eventAction(eventId) {
    const token = localStorage.getItem("token")
    if (token) {
      return <Link to={"/events/" + eventId}>Open details</Link>
    }
    return <Link to="/signup">Signup to open details</Link>
  }

  function renderRow(title, rows) {
    return (
      <div className="card">
        <h3>{title}</h3>
        {rows.length === 0 && <p>No events in this row.</p>}
        <div className="row-scroll">
          {rows.map((event) => {
            const score = scoreEvent(event, prefs)
            return (
              <div className="tile" key={event._id}>
                <h4>{event.title}</h4>
                <p>{event.date} {event.time}</p>
                <p>{event.organizer}</p>
                <p>{event.campusSection}</p>
                {prefs.length > 0 && score > 0 && <p>Recommended for your interests</p>}
                {eventAction(event._id)}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const sectionKeys = Object.keys(sections)

  return (
    <div className="container">
      <h1>Home / Dashboard</h1>
      {error && <p>{error}</p>}
      {renderRow("Trending", trending)}
     {sectionKeys.map((name) => (
      <div key={name}>
        {renderRow(name, sections[name])}
      </div>
    ))}

    </div>
  )
}

