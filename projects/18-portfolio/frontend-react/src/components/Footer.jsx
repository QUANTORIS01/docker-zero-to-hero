export default function Footer() {
  return (
    <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-500">
      <p>
        © {new Date().getFullYear()} MyPortfolio. Built with Django, React, and
        Docker.
      </p>
    </footer>
  )
}
