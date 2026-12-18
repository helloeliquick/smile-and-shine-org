import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, Clock, Users, Award } from 'lucide-react'

export function Benefits() {
  const benefits = [
    {
      icon: <TrendingUp className="h-10 w-10" />,
      stat: '45%',
      title: 'Improvement in Student Engagement',
      description: 'Real-time feedback and communication boost student participation and motivation.',
      gradient: 'from-emerald-400 to-emerald-600',
      bgLight: 'bg-emerald-50',
      bgDark: 'dark:bg-emerald-950'
    },
    {
      icon: <Clock className="h-10 w-10" />,
      stat: '10 hrs/week',
      title: 'Time Saved',
      description: 'Automated workflows and streamlined processes free up your time for teaching.',
      gradient: 'from-blue-400 to-blue-600',
      bgLight: 'bg-blue-50',
      bgDark: 'dark:bg-blue-950'
    },
    {
      icon: <Users className="h-10 w-10" />,
      stat: '100%',
      title: 'Parent Engagement',
      description: 'Connected parents stay informed and involved in their child\'s education.',
      gradient: 'from-purple-400 to-purple-600',
      bgLight: 'bg-purple-50',
      bgDark: 'dark:bg-purple-950'
    },
    {
      icon: <Award className="h-10 w-10" />,
      stat: '30%',
      title: 'Better Results',
      description: 'Data-driven insights help teachers personalize instruction and improve outcomes.',
      gradient: 'from-orange-400 to-orange-600',
      bgLight: 'bg-orange-50',
      bgDark: 'dark:bg-orange-950'
    },
  ]

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent">
            Results that matter
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            See the impact Eliquick has on schools worldwide
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, idx) => (
            <Card
              key={idx}
              className={`border-0 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden ${benefit.bgLight} ${benefit.bgDark}`}
            >
              <CardContent className="pt-8 pb-6 px-6">
                <div className={`mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br ${benefit.gradient} flex items-center justify-center text-white shadow-lg`}>
                  {benefit.icon}
                </div>
                <div className={`text-4xl font-bold mb-2 bg-gradient-to-r ${benefit.gradient} bg-clip-text text-transparent`}>
                  {benefit.stat}
                </div>
                <h3 className="font-bold text-lg mb-3 text-slate-800 dark:text-slate-100">{benefit.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
