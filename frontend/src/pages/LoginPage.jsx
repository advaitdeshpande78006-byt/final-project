import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiPost } from "../api"

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  async function submit() {
    setError("")
    try {
      const data = await apiPost("/auth/login", {
        email: email,
        password: password
      })

      localStorage.setItem("token", data.token)
      localStorage.setItem("role", data.user.role)
      localStorage.setItem("userId", String(data.user.id))
      localStorage.setItem("username", data.user.username)

      navigate("/")
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="container">
      <h1>Login</h1>
      <div className="card">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
        <button onClick={submit}>Login</button>
      </div>
      {error && <p>{error}</p>}
    </div>
  )
}
