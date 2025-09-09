import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import Tree from 'react-d3-tree'
import AddPersonForm from './components/AddPersonForm.jsx'
import PersonDetail from './components/PersonDetail.jsx'
import 'bootstrap/dist/css/bootstrap.min.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export default function App() {
  const [people, setPeople] = useState([])
  const [rootId, setRootId] = useState(null)
  const [tree, setTree] = useState(null)
  const [selected, setSelected] = useState(null)

  async function refreshPeople(){
    const res = await axios.get(`${API}/persons`)
    setPeople(res.data)
  }

  async function refreshTree(id){
    if(!id) return
    const res = await axios.get(`${API}/tree/${id}`)
    setTree(res.data)
  }

  useEffect(() => { refreshPeople() }, [])
  useEffect(() => { refreshTree(rootId) }, [rootId])

  const nodesById = useMemo(() => Object.fromEntries(people.map(p => [p.id, p])), [people])

  const handleNodeClick = (nodeData) => {
    const id = nodeData?.data?.id || nodeData?.id || nodeData?.attributes?.id
    if (id) setSelected(nodesById[id])
  }

  return (
    <div className="container-fluid h-100">
      <div className="row h-100">
        
        {/* LEFT SIDEBAR */}
        <div className="col-3 border-end overflow-auto p-3">
          <h2>Family Tree</h2>
          <label>Root Person:</label>
          <select 
            value={rootId || ''} 
            onChange={e => setRootId(Number(e.target.value))}
            className="form-select mb-3"
          >
            <option value='' disabled>Select root</option>
            {people.map(p => (
              <option key={p.id} value={p.id}>{p.first_name} {p.last_name||''}</option>
            ))}
          </select>

          <AddPersonForm
            API={API}
            people={people}
            onCreated={async () => {
              await refreshPeople()
              await refreshTree(rootId)
            }}
          />
        </div>

        {/* TREE AREA */}
        <div className="col position-relative p-0">
          {tree ? (
            <div id="treeWrapper" style={{ width: '100%', height: '100%' }}>
              <Tree
                data={tree}
                orientation="vertical"
                translate={{ x: 500, y: 80 }}
                onNodeClick={handleNodeClick}
                collapsible={false}
                renderCustomNodeElement={({ nodeDatum }) => {
                  const nameLines = nodeDatum.name ? nodeDatum.name.split(' ') : [];
                  return(
                      <g onClick={() => handleNodeClick({ data: nodeDatum })} style={{ cursor: 'pointer' }}>
                        <circle r={20} fill="#ddd" stroke="#666" strokeWidth={2}></circle>
                          {/* Clip image inside circle */}
                          {nodeDatum.photo_url && (
                            <>
                              <clipPath id={`clip-${nodeDatum.id}`}>
                                <circle r={18} cx="0" cy="0" />
                              </clipPath>
                              <image
                                href={`https://family-tree-1372.onrender.com${nodeDatum.photo_url}`}
                                x="-18" y="-18"
                                width="36"
                                height="36"
                                clipPath={`url(#clip-${nodeDatum.id})`}
                              />
                            </>
                          )}
                        {nameLines.map((line, i) => (
                          <text key={i} x="24" dy={i === 0 ? '-6' : '12'} fontSize="12" fill="black">
                            <tspan x="24" dy={i === 0 ? '-6' : '12'}>{line}</tspan>
                          </text>
                        ))}
                        {/* Spouses */}
                        {nodeDatum.spouses?.length ? (
                          <text x="24" dy={nameLines.length * 12} fontSize="10">
                            Spouse(s): {nodeDatum.spouses.map(s => s.first_name).join(', ')}
                          </text>
                        ) : null}
                      </g>
                )}}
              />
            </div>
          ) : (
            <div className="d-flex justify-content-center align-items-center h-100">
              <p>Select a root person to visualize the tree.</p>
            </div>
          )}

          {/* RIGHT SIDEBAR OVERLAY */}
          <div 
            className={`position-absolute top-0 end-0 bg-white border-start h-100 p-3 shadow`}
            style={{
              width: selected ? '350px' : '0',
              overflow: 'hidden',
              transition: 'width 0.3s ease-in-out'
            }}
          >
            {selected && (
              <>
                <button
                  className="btn btn-sm btn-outline-secondary mb-2"
                  onClick={() => setSelected(null)}
                >
                  Close
                </button>
                <PersonDetail
                  API={API}
                  node={selected}
                  people={people}            // <-- this is important!
                  onUpdated={async () => { await refreshPeople(); await refreshTree(rootId); }}
                  onDeleted={async () => { setSelected(null); await refreshPeople(); await refreshTree(rootId); }}
                />
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
