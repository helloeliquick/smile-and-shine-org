import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle } from 'lucide-react'

export function Solution() {
  const solutions = [
    'Real-time collaboration platform',
    'Unified communication channels',
    'Automated workflows',
    'Comprehensive analytics',
    'Mobile-friendly interface',
    'Secure data storage'
  ]

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Why choose Eliquick?</h2>
              <p className="text-lg text-foreground/60">
                One platform connecting your entire school community with powerful tools built for education.
              </p>
            </div>

            <div className="space-y-3">
              {solutions.map((solution, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">{solution}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Cards */}
          <div className="space-y-4">
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="text-sm font-semibold text-primary mb-2">For Teachers</div>
                <p className="text-foreground/80">Create assignments, grade submissions, track attendance, and communicate with parents—all in one place.</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="text-sm font-semibold text-primary mb-2">For Students</div>
                <p className="text-foreground/80">Access assignments, submit work, view feedback, and track your progress with real-time notifications.</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="text-sm font-semibold text-primary mb-2">For Parents</div>
                <p className="text-foreground/80">Stay informed with updates on attendance, grades, and school announcements. Monitor your child's progress.</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="text-sm font-semibold text-primary mb-2">For Admins</div>
                <p className="text-foreground/80">Manage users, classes, reports, and school-wide settings with comprehensive admin dashboards.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
