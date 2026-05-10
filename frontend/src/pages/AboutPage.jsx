import { useState } from "react"

export default function AboutPage() {
  const [open, setOpen] = useState("")

  function toggle(id) {
    if (open === id) {
      setOpen("")
    } else {
      setOpen(id)
    }
  }

  return (
    <div className="container">
      <h1>About / Info</h1>
      <div className="card">
        <h3>Team</h3>
        <p>Nilay Gautam</p>
        <p>Advait Deshpande</p>
      </div>

      <div className="card">
        <button onClick={() => toggle("q1")}>What is this platform?</button>
        {open === "q1" && <p>Cyclone Events Hub centralizes campus event discovery and management.</p>}

        <button onClick={() => toggle("q2")}>Who can create events?</button>
        {open === "q2" && <p>Hosts and admins can create and edit event records.</p>}

        <button onClick={() => toggle("q3")}>How does personalization work?</button>
        {open === "q3" && <p>User preferences store categories that guide highlighted content.</p>}
      </div>
    </div>
  )
}
