import Link from 'next/link'
import { BookOpen, Mail, Twitter, Linkedin, Github } from 'lucide-react'

const footerLinks = {
  Platform: [
    { href: '/tutors', label: 'Find a Tutor' },
    { href: '/register?role=tutor', label: 'Become a Tutor' },
    { href: '/ai-assistant', label: 'AI Homework Help' },
    { href: '/dashboard/student/ai-tools', label: 'Lesson Planner' },
  ],
  Subjects: [
    { href: '/tutors?subject=mathematics', label: 'Mathematics' },
    { href: '/tutors?subject=science', label: 'Science' },
    { href: '/tutors?subject=english', label: 'English' },
    { href: '/tutors?subject=history', label: 'History' },
  ],
  Company: [
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/about', label: 'About Us' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact' },
  ],
  Legal: [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/cookies', label: 'Cookie Policy' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-neutral-800 text-neutral-300" role="contentinfo">
      <div className="container-main py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white mb-4">
              <BookOpen className="h-6 w-6 text-secondary" aria-hidden="true" />
              <span>
                Tutor<span className="text-secondary">AI</span>
              </span>
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed mb-4">
              AI-powered tutoring marketplace connecting students with expert tutors.
              Smarter learning through technology.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" aria-label="Twitter" className="hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" aria-label="LinkedIn" className="hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href="#" aria-label="GitHub" className="hover:text-white transition-colors">
                <Github className="h-5 w-5" />
              </a>
              <a href="mailto:hello@tutorai.com" aria-label="Email" className="hover:text-white transition-colors">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Link groups */}
          {Object.entries(footerLinks).map(([groupName, links]) => (
            <div key={groupName}>
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
                {groupName}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-neutral-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-neutral-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-neutral-500">
            &copy; {new Date().getFullYear()} TutorAI. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-500">Made with</span>
            <span className="text-secondary" aria-label="love">♥</span>
            <span className="text-sm text-neutral-500">in the USA</span>
            <span className="text-xl" role="img" aria-label="American flag">🇺🇸</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
