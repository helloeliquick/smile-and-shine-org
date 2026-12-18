import { Award, Brain, Zap, Target, TrendingUp, Lightbulb } from 'lucide-react'

export function DemoAccess() {
  const principles = [
    {
      title: 'Spaced Repetition',
      subtitle: 'Long-term retention',
      icon: <Brain className="h-8 w-8" />,
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Active Recall',
      subtitle: 'Better memory',
      icon: <Zap className="h-8 w-8" />,
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Immediate Feedback',
      subtitle: 'Instant corrections',
      icon: <Target className="h-8 w-8" />,
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Mastery Learning',
      subtitle: 'Deep understanding',
      icon: <TrendingUp className="h-8 w-8" />,
      color: 'from-orange-500 to-orange-600'
    },
    {
      title: 'Growth Mindset',
      subtitle: 'Continuous improvement',
      icon: <Lightbulb className="h-8 w-8" />,
      color: 'from-pink-500 to-pink-600'
    },
    {
      title: 'Metacognition',
      subtitle: 'Think about thinking',
      icon: <Award className="h-8 w-8" />,
      color: 'from-indigo-500 to-indigo-600'
    }
  ]

  const row1 = principles.slice(0, 3)
  const row2 = principles.slice(3, 6)

  return (
    <section id="awards" className="px-4 sm:px-6 lg:px-8 py-20 bg-gradient-to-br from-primary/5 to-secondary/5 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-lg">
              <Award className="h-12 w-12 text-white" />
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Making Learning Accessible</h2>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            Empowering students and educators with modern tools for better learning outcomes
          </p>
        </div>

        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10"></div>

          <div className="space-y-6">
            <div className="relative overflow-hidden">
              <div className="flex gap-6 animate-marquee">
                {[...row1, ...row1, ...row1].map((principle, idx) => (
                  <div
                    key={`row1-${idx}`}
                    className={`flex-shrink-0 w-72 h-32 rounded-xl bg-gradient-to-br ${principle.color} flex flex-col items-center justify-center text-white p-4 shadow-lg`}
                  >
                    <div className="mb-2">
                      {principle.icon}
                    </div>
                    <p className="text-sm font-semibold leading-tight mb-1 text-center">{principle.title}</p>
                    <p className="text-xs font-medium opacity-90">{principle.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden">
              <div className="flex gap-6 animate-marquee-reverse">
                {[...row2, ...row2, ...row2].map((principle, idx) => (
                  <div
                    key={`row2-${idx}`}
                    className={`flex-shrink-0 w-72 h-32 rounded-xl bg-gradient-to-br ${principle.color} flex flex-col items-center justify-center text-white p-4 shadow-lg`}
                  >
                    <div className="mb-2">
                      {principle.icon}
                    </div>
                    <p className="text-sm font-semibold leading-tight mb-1 text-center">{principle.title}</p>
                    <p className="text-xs font-medium opacity-90">{principle.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes marquee-reverse {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0);
          }
        }

        .animate-marquee {
          animation: marquee 30s linear infinite;
        }

        .animate-marquee-reverse {
          animation: marquee-reverse 30s linear infinite;
        }
      `}</style>
    </section>
  )
}
