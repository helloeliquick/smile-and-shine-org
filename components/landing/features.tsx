import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BookOpen,
  FileText,
  Users,
  BarChart3
} from 'lucide-react'

export function Features() {
  const features = [
    {
      icon: <BookOpen className="h-8 w-8" />,
      title: 'Class Management',
      description: 'Create and manage classes with multiple sections, assign teachers, and organize curriculum seamlessly.'
    },
    {
      icon: <FileText className="h-8 w-8" />,
      title: 'Assignments & Tests',
      description: 'Create assignments, manage submissions, build tests with multiple question types, and auto-grade.'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Student Enrollment',
      description: 'Bulk enroll students, manage class rosters, track enrollment status, and organize by groups.'
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: 'Analytics & Reports',
      description: 'Track student performance, generate detailed reports, identify trends, and make data-driven decisions.'
    },
  ]

  return (
    <section id="features" className="px-4 sm:px-6 lg:px-8 py-20 bg-muted/50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Powerful features for every role</h2>
          <p className="text-lg text-foreground/60">Everything you need to run your school efficiently</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <Card key={idx} className="bg-background hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="p-2 rounded-lg bg-primary/10 w-fit mb-3">
                  <div className="text-primary">{feature.icon}</div>
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/60 text-sm">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
