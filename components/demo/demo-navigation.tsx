"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Home, Calendar, Settings, TestTube } from "lucide-react"

export function DemoNavigation() {
  const pathname = usePathname()

  const navItems = [
    { href: "/", label: "Onboarding", icon: <Home className="w-4 h-4" /> },
    { href: "/schedule", label: "Dashboard", icon: <Calendar className="w-4 h-4" /> },
    { href: "/schedule/setup?type=electricity", label: "Setup Form", icon: <Settings className="w-4 h-4" /> },
    { href: "/demo-console.html", label: "API Console", icon: <TestTube className="w-4 h-4" /> }
  ]

  return (
    <div className="fixed top-4 right-4 z-50 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg p-2 shadow-lg">
      <div className="flex space-x-2">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <Button
              variant={pathname === item.href ? "default" : "outline"}
              size="sm"
              className="flex items-center space-x-1"
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </Button>
          </Link>
        ))}
      </div>
      <div className="text-xs text-gray-500 mt-2 text-center">
        Demo Navigation
      </div>
    </div>
  )
}
