'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import {
  LayoutDashboard, Calendar, MessageCircle,
  User, DollarSign, Clock, BookOpen, Coins, CheckSquare, ShoppingBag
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const studentNav = [
  { href: '/dashboard/student',          label: 'Overview',    icon: LayoutDashboard },
  { href: '/dashboard/student/bookings', label: 'My Bookings', icon: Calendar },
  { href: '/dashboard/student/tasks',    label: 'My Tasks',    icon: CheckSquare },
  { href: '/dashboard/student/coins',    label: 'Coin Wallet', icon: Coins },
  { href: '/dashboard/student/ai-tools', label: 'AI Tools',    icon: MessageCircle },
]

const tutorNav = [
  { href: '/dashboard/tutor',              label: 'Overview',        icon: LayoutDashboard },
  { href: '/dashboard/tutor/tasks',        label: 'Task Marketplace', icon: ShoppingBag },
  { href: '/dashboard/tutor/bookings',     label: 'My Bookings',     icon: Calendar },
  { href: '/dashboard/tutor/coins',        label: 'Coin Wallet',     icon: Coins },
  { href: '/dashboard/tutor/profile',      label: 'My Profile',      icon: User },
  { href: '/dashboard/tutor/availability', label: 'Availability',    icon: Clock },
  { href: '/dashboard/tutor/earnings',     label: 'Earnings',        icon: DollarSign },
]

export default function DashboardSidebar() {
  const { user } = useAuth()
  const pathname = usePathname()
  const isStudent = user?.role === 'student'
  const nav = isStudent ? studentNav : tutorNav

  return (
    <aside className="w-56 shrink-0">
      <div className="sticky top-20 space-y-0.5">
        {nav.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/dashboard/student' && item.href !== '/dashboard/tutor' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}

        <div className="pt-3 mt-3 border-t border-border">
          <Link
            href="/tasks"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            Task Marketplace
          </Link>
          <Link
            href="/tutors"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            Find Tutors
          </Link>
        </div>
      </div>
    </aside>
  )
}
