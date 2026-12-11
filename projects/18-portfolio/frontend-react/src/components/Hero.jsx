export default function Hero() {
  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center px-6 pt-20"
    >
      <div className="max-w-3xl text-center">
        <p className="text-indigo-400 font-medium mb-4">Hello, I'm</p>
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
          Your{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Name
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
          Full-stack developer specializing in Django, React, and Docker.
          I build scalable web applications and ship them with confidence.
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="#projects"
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-lg font-medium transition"
          >
            View Projects
          </a>
          <a
            href="#contact"
            className="px-6 py-3 border border-slate-700 hover:border-indigo-500 rounded-lg font-medium transition"
          >
            Get in Touch
          </a>
        </div>
      </div>
    </section>
  )
}
