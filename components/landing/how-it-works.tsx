export function HowItWorks() {
  const steps = [
    {
      number: '1',
      title: 'Sign Up',
      description: 'Create your school account and set up your profile in minutes.'
    },
    {
      number: '2',
      title: 'Invite Users',
      description: 'Add teachers, students, and parents to your school community.'
    },
    {
      number: '3',
      title: 'Create Classes',
      description: 'Set up your classes, assign teachers, and enroll students.'
    },
    {
      number: '4',
      title: 'Start Teaching',
      description: 'Create assignments, communicate, and manage your classroom effectively.'
    },
  ]

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">How it works</h2>
          <p className="text-lg text-foreground/60">Getting started with Eliquick is simple and straightforward</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <div key={idx} className="relative">
              {/* Step Card */}
              <div className="bg-muted rounded-lg p-6 text-center h-full flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold flex items-center justify-center mb-4 flex-shrink-0">
                  {step.number}
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-foreground/60 text-sm">{step.description}</p>
              </div>

              {/* Connector Line */}
              {idx < steps.length - 1 && (
                <div className="hidden md:block absolute top-24 -right-3 w-6 h-0.5 bg-primary/30" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
