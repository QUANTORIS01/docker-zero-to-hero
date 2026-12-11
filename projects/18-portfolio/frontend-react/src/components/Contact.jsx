import { useState } from 'react'
import api from '../api/client'

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [status, setStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async e => {
    e.preventDefault()
    setStatus('sending')
    setErrorMsg('')
    try {
      await api.post('/contact/', form)
      setStatus('success')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setStatus('error')
      const data = err.response?.data
      setErrorMsg(data ? JSON.stringify(data) : err.message)
    }
  }

  return (
    <section id="contact" className="py-24 px-6 max-w-2xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-center">
        Get in Touch
      </h2>
      <p className="text-slate-400 text-center mb-12">
        Have a project in mind? Send me a message.
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Name"
            required
            className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:border-indigo-500 focus:outline-none transition"
          />
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="Email"
            required
            className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:border-indigo-500 focus:outline-none transition"
          />
        </div>
        <input
          name="subject"
          value={form.subject}
          onChange={onChange}
          placeholder="Subject (optional)"
          className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:border-indigo-500 focus:outline-none transition"
        />
        <textarea
          name="message"
          value={form.message}
          onChange={onChange}
          placeholder="Message"
          required
          rows={6}
          className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:border-indigo-500 focus:outline-none transition resize-none"
        />

        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 rounded-lg font-medium transition"
        >
          {status === 'sending' ? 'Sending...' : 'Send Message'}
        </button>

        {status === 'success' && (
          <p className="text-green-400 text-center text-sm">
            Thanks! Your message has been sent.
          </p>
        )}
        {status === 'error' && (
          <p className="text-red-400 text-center text-sm">{errorMsg}</p>
        )}
      </form>
    </section>
  )
}
