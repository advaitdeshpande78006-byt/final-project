import { useEffect, useState } from "react"
import { apiDelete, apiGet, apiPost, apiPut } from "../api"

const OPTIONS = ["Technology", "Academics", "Clubs", "Culture", "Sports", "Social"]

export default function UserPreferencesPage() {
  const [pref, setPref] = useState(null)
  const [categories, setCategories] = useState([])
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setError("")
    try {
      const userId = localStorage.getItem("userId")
      const row = await apiGet("/preferences/" + userId)

      if (row && row._id) {
        setPref(row)
        setCategories(row.categories || [])
      } else {
        setPref(null)
        setCategories([])
      }
    } catch (e) {
      setError(e.message)
    }
  }

  function toggle(item) {
    const found = categories.includes(item)
    if (found) {
      const next = categories.filter((x) => x !== item)
      setCategories(next)
    } else {
      const next = categories.slice()
      next.push(item)
      setCategories(next)
    }
  }

  async function createPref() {
    setMessage("")
    setError("")
    try {
      await apiPost("/preferences", { categories: categories })
      setMessage("Preferences created")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function updatePref() {
    setMessage("")
    setError("")
    if (!pref) {
      setError("No preference record")
      return
    }

    try {
      await apiPut("/preferences/" + pref._id, { categories: categories })
      setMessage("Preferences updated")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function deletePref() {
    setMessage("")
    setError("")
    if (!pref) {
      setError("No preference record")
      return
    }

    try {
      await apiDelete("/preferences/" + pref._id)
      setMessage("Preferences deleted")
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="container">
      <h1>User Preferences</h1>

      <div className="card">
        {OPTIONS.map((item) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={categories.includes(item)}
              onChange={() => toggle(item)}
            />
            {item}
          </label>
        ))}

        {!pref && <button onClick={createPref}>Create Preferences</button>}
        {pref && <button onClick={updatePref}>Update Preferences</button>}
        {pref && <button className="secondary" onClick={deletePref}>Delete Preferences</button>}
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </div>
  )
}
