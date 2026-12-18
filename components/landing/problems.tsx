import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, Users, Clock, BarChart3 } from 'lucide-react'

export function Problems() {
  const problems = [
    {
      icon: <AlertCircle className="h-6 w-6" />,
      title: 'Fragmented Systems',
      description: 'Using multiple tools scattered across different platforms. No unified communication channel.'
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: 'Disconnected Stakeholders',
      description: 'Teachers, students, and parents working in silos without real-time updates or visibility.'
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: 'Time-Consuming Tasks',
      description: 'Manual attendance, grading, and assignment tracking steal hours every week.'
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: 'Lack of Insights',
      description: 'No data-driven analytics to understand student performance and engagement trends.'
    },
  ]

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-20 bg-muted/50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">The challenge in modern education</h2>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            Schools struggle with outdated systems that don't communicate. Let's solve that together.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {problems.map((problem, idx) => (
            <Card key={idx} className="bg-background hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    {problem.icon}
                  </div>
                  <CardTitle className="text-lg">{problem.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/60">{problem.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
