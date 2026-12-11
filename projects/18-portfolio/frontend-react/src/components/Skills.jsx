import { useEffect, useState } from 'react'
import api from '../api/client'

const categoryLabels = {
  backend: 'Backend',
  frontend: 'Frontend',
  devops: 'DevOps',
  database: 'Database',
  other: 'Other',
}

export default function Skills() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/skills/')
      .then(res => setSkills(res.data.results ?? res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const grouped = skills.reduce((acc, s) => {
    ;(acc[s.category] ||= []).push(s)
    return acc
  }, {})

  return (
    <section id="skills" className="py-24 px-6 max-w-6xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
        Skills
      </h2>
      {loading && <p className="text-center text-slate-400">Loading...</p>}
      {error && <p className="text-center text-red-400">{error}</p>}
      {!loading && !error && skills.length === 0 && (
        <p className="text-center text-slate-500">
          No skills yet. Add some via the Django admin.
        </p>
      )}
      <div className="grid md:grid-cols-2 gap-8">
        {Object.entries(grouped).map(([cat, list]) => (
          <div
            key={cat}
            className="bg-slate-900 rounded-xl p-6 border border-slate-800"
          >
            <h3 className="text-lg font-semibold text-indigo-400 mb-4">
              {categoryLabels[cat] || cat}
            </h3>
            <ul className="space-y-4">
              {list.map(skill => (
                <li key={skill.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-200">{skill.name}</span>
                    <span className="text-slate-400">
                      {skill.proficiency}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
