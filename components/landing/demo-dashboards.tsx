'use client'

import { Button } from '@/components/ui/button'
import { Eye, Users, GraduationCap, Shield } from 'lucide-react'

const dashboards = [
  {
    title: "Student Dashboard",
    description: "Access assignments, grades, and communicate with teachers",
    icon: <Eye className="w-8 h-8" />,
    color: "from-blue-500 to-blue-600",
    features: ["16 Features", "Real-time Updates", "Mobile Friendly"]
  },
  {
    title: "Teacher Dashboard", 
    description: "Manage classes, assignments, and track student progress",
    icon: <Users className="w-8 h-8" />,
    color: "from-green-500 to-green-600",
    features: ["15 Features", "Analytics", "Communication Tools"]
  },
  {
    title: "Parent Dashboard",
    description: "Monitor child's progress and stay connected",
    icon: <GraduationCap className="w-8 h-8" />,
    color: "from-purple-500 to-purple-600", 
    features: ["8 Features", "Real-time Updates", "Progress Tracking"]
  },
  {
    title: "Branch Admin",
    description: "Manage school-wide settings and user accounts",
    icon: <Shield className="w-8 h-8" />,
    color: "from-orange-500 to-orange-600",
    features: ["Complete Control", "User Management", "Reports"]
  }
]

export function DemoDashboards() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Try Live Demo Dashboards
          </h2>
          <p className="text-xl text-gray-600">
            Experience the power of Eliquick with our interactive demos
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboards.map((dashboard, index) => (
            <div key={index} className="group">
              <div className={`bg-gradient-to-br ${dashboard.color} rounded-2xl p-8 text-white text-center shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-xl`}>
                <div className="flex justify-center mb-6">
                  {dashboard.icon}
                </div>
                
                <h3 className="text-xl font-bold mb-3">
                  {dashboard.title}
                </h3>
                
                <p className="text-white/90 mb-6">
                  {dashboard.description}
                </p>

                {/* Features List */}
                <div className="space-y-2 mb-6">
                  {dashboard.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center justify-center space-x-2">
                      <div className="w-2 h-2 bg-white/80 rounded-full"></div>
                      <span className="text-sm text-white/90">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button className="w-full bg-white text-gray-900 hover:bg-gray-100">
                  <Eye className="w-4 h-4 mr-2" />
                  Instant access • No registration required
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
