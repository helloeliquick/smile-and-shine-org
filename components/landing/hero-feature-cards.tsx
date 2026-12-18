'use client'

import { Building2, BookOpen, ClipboardCheck, Users } from 'lucide-react'

export function HeroFeatureCards() {
  const features = [
    {
      icon: Building2,
      iconColor: 'text-blue-600',
      title: 'School Management',
      description: 'Manage everyday school operations.'
    },
    {
      icon: BookOpen,
      iconColor: 'text-green-600',
      title: 'Digital Learning',
      description: 'Access lessons and learning resources.'
    },
    {
      icon: ClipboardCheck,
      iconColor: 'text-orange-600',
      title: 'Assessments',
      description: 'Tools, assignments and examinations.'
    },
    {
      icon: Users,
      iconColor: 'text-purple-600',
      title: 'Connected Community',
      description: 'Bring teachers, learners and parents together.'
    }
  ]

  return (
    <div className="bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`${feature.iconColor} mb-4`}>
                <feature.icon className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
