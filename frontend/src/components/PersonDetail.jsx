import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function PersonDetail({ API, node, people, onUpdated, onDeleted }) {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    gender: '',
    birth_date: '',
    bio: '',
    primary_parent_id: ''
  })
  const [file, setFile] = useState(null)

  useEffect(() => {
    if (node) {
      setForm({
        first_name: node.first_name || '',
        last_name: node.last_name || '',
        gender: node.gender || '',
        birth_date: node.birth_date || '',
        bio: node.bio || '',
        primary_parent_id: node.primary_parent_id || ''
      })
    }
  }, [node])

  // Upload photo
  const savePhoto = async () => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await axios.post(`${API}/persons/${node.id}/photo`, fd, { headers: { 'Content-Type':'multipart/form-data' }})
  }

  // Save all changes
  const saveChanges = async () => {
    await axios.put(`${API}/persons/${node.id}`, {
      ...form,
      primary_parent_id: form.primary_parent_id ? Number(form.primary_parent_id) : null
    })
    if (file) await savePhoto()
    onUpdated && onUpdated()
  }

  // Delete person
  const deletePerson = async () => {
    if (!window.confirm('Are you sure you want to delete this person?')) return
    await axios.delete(`${API}/persons/${node.id}`)
    onDeleted && onDeleted()
  }

  return (
    <div className="mt-3">
      <h3>Details</h3>

      {/* Photo */}
      {node.photo_url && <img src={`https://family-tree-1372.onrender.com${node.photo_url}`} alt="" width={120} className="mb-3 rounded-circle" />}

      <div className="mb-2">
        <label className="form-label">First Name</label>
        <input
          type="text"
          className="form-control"
          value={form.first_name}
          onChange={e => setForm({ ...form, first_name: e.target.value })}
        />
      </div>

      <div className="mb-2">
        <label className="form-label">Last Name</label>
        <input
          type="text"
          className="form-control"
          value={form.last_name}
          onChange={e => setForm({ ...form, last_name: e.target.value })}
        />
      </div>

      <div className="mb-2">
        <label className="form-label">Gender</label>
        <select
          className="form-select"
          value={form.gender}
          onChange={e => setForm({ ...form, gender: e.target.value })}
        >
          <option value=''>-- select gender --</option>
          <option>Female</option>
          <option>Male</option>
          <option>Other</option>
        </select>
      </div>

      <div className="mb-2">
        <label className="form-label">Birth Date</label>
        <input
          type="date"
          className="form-control"
          value={form.birth_date}
          onChange={e => setForm({ ...form, birth_date: e.target.value })}
        />
      </div>

      <div className="mb-2">
        <label className="form-label">Bio</label>
        <textarea
          className="form-control"
          value={form.bio}
          onChange={e => setForm({ ...form, bio: e.target.value })}
        />
      </div>

      <div className="mb-2">
        <label className="form-label">Parent</label>
        <select
          className="form-select"
          value={form.primary_parent_id}
          onChange={e => setForm({ ...form, primary_parent_id: e.target.value })}
        >
          <option value=''>-- none (root) --</option>
          {people.filter(p => p.id !== node.id).map(p => (
            <option key={p.id} value={p.id}>{p.first_name} {p.last_name || ''}</option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label">Update Photo</label>
        <input
          type="file"
          className="form-control"
          onChange={e => setFile(e.target.files[0])}
        />
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-success" onClick={saveChanges}>Save Changes</button>
        <button className="btn btn-danger" onClick={deletePerson}>Delete</button>
      </div>
    </div>
  )
}
