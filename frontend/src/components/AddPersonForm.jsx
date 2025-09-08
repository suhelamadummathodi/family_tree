import React, { useState, useRef } from 'react'
import axios from 'axios'

export default function AddPersonForm({ API, people, onCreated }) {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    gender: '',
    birth_date: '',
    bio: '',
    primary_parent_id: ''
  })
  const [spouse, setSpouse] = useState({ add: false, partner_id: '', start_date: '' })
  const [photo, setPhoto] = useState(null)
  const fileInputRef = useRef(null) // 👈 add ref

  const submit = async (e) => {
    e.preventDefault()
    const payload = { ...form, primary_parent_id: form.primary_parent_id ? Number(form.primary_parent_id) : null }
    const personRes = await axios.post(`${API}/persons/`, payload)

    if (photo) {
      const fd = new FormData()
      fd.append('file', photo)
      await axios.post(`${API}/persons/${personRes.data.id}/photo`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }

    if (spouse.add && spouse.partner_id) {
      await axios.post(`${API}/marriages/`, {
        partner1_id: personRes.data.id,
        partner2_id: Number(spouse.partner_id),
        start_date: spouse.start_date || null,
        note: 'Added via UI'
      })
    }

    setForm({ first_name: '', last_name: '', gender: '', birth_date: '', bio: '', primary_parent_id: '' })
    setSpouse({ add: false, partner_id: '', start_date: '' })
    setPhoto(null)
    if (fileInputRef.current) fileInputRef.current.value = '' // 👈 reset file input

    onCreated && onCreated()
  }

  return ( 
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">First Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="First name"
              value={form.first_name}
              onChange={e => setForm({ ...form, first_name: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Last Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Last name"
              value={form.last_name}
              onChange={e => setForm({ ...form, last_name: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Birth Date</label>
            <input
              type="date"
              className="form-control"
              value={form.birth_date}
              onChange={e => setForm({ ...form, birth_date: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Gender</label>
            <select
              className="form-select"
              value={form.gender}
              onChange={e => setForm({ ...form, gender: e.target.value })}
            >
              <option value=''>Select gender</option>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Bio</label>
            <textarea
              className="form-control"
              placeholder="Bio"
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Parent</label>
            <select
              className="form-select"
              value={form.primary_parent_id}
              onChange={e => setForm({ ...form, primary_parent_id: e.target.value })}
            >
              <option value=''>-- none (root) --</option>
              {people.map(p => (
                <option key={p.id} value={p.id}>
                  {p.first_name} {p.last_name || ''}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Photo</label>
            <input
              ref={fileInputRef}
              type="file"
              className="form-control"
              accept="image/*"
              onChange={e => setPhoto(e.target.files[0])}
            />
          </div>

          <div className="form-check mb-3">
            <input
              type="checkbox"
              className="form-check-input"
              id="marriedCheck"
              checked={spouse.add}
              onChange={e => setSpouse({ ...spouse, add: e.target.checked })}
            />
            <label className="form-check-label" htmlFor="marriedCheck">
              Married? (add couple entry)
            </label>
          </div>

          {spouse.add && (
            <div className="border p-3 mb-3 rounded">
              <div className="mb-3">
                <label className="form-label">Spouse</label>
                <select
                  className="form-select"
                  value={spouse.partner_id}
                  onChange={e => setSpouse({ ...spouse, partner_id: e.target.value })}
                >
                  <option value=''>Select spouse</option>
                  {people.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.first_name} {p.last_name || ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Marriage Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={spouse.start_date}
                  onChange={e => setSpouse({ ...spouse, start_date: e.target.value })}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-success w-100">
            Add Person
          </button>
        </form>
  )
}
