import { useEffect, useState } from 'react'
import api from '../api/client'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/projects/')
      .then(res => setProjects(res.data.results ?? res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="projects" className="py-24 px-6 bg-slate-900/40">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 text-center">
          Projects
        </h2>
        {loading && <p className="text-center text-slate-400">Loading...</p>}
        {error && <p className="text-center text-red-400">{error}</p>}
        {!loading && !error && projects.length === 0 && (
          <p className="text-center text-slate-500">
            No projects yet. Add some via the Django admin.
          </p>
        )}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(p => (
            <article
              key={p.id}
              className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-indigo-500 transition group"
            >
              {p.image && (
                <div className="aspect-video overflow-hidden bg-slate-800">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
              )}
              <div className="p-5">
                {p.featured && (
                  <span className="text-xs font-medium text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
                    Featured
                  </span>
                )}
                <h3 className="text-lg font-semibold text-white mt-2 mb-2">
                  {p.title}
                </h3>
                <p className="text-sm text-slate-400 mb-4 line-clamp-3">
                  {p.description}
                </p>
                {p.tech_stack?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {p.tech_stack.map(t => (
                      <span
                        key={t}
                        className="text-xs px-2 py-0.5 bg-slate-800 text-slate-300 rounded"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-3 text-sm">
                  {p.live_url && (
                    <a
                      href={p.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300"
                    >
                      Live →
                    </a>
                  )}
                  {p.github_url && (
                    <a
                      href={p.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-slate-300"
                    >
                      GitHub →
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
