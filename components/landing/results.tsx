'use client'

import { TrendingUp, Clock, Users, Award } from 'lucide-react'

export function Results() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Results that matter
          </h2>
          <p className="text-xl text-gray-600">
            See the impact Eliquick has on schools worldwide
          </p>
        </div>

        {/* 4 Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* 45% Improvement */}
          <div className="bg-green-100 rounded-xl p-6 text-center border-2 border-green-200">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="text-3xl font-bold text-green-700 mb-2">45%</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Improvement in Student Engagement
            </h3>
            <p className="text-gray-600 text-sm">
              Schools see significant increase in student participation
            </p>
          </div>

          {/* 10 hrs/week */}
          <div className="bg-blue-100 rounded-xl p-6 text-center border-2 border-blue-200">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div className="text-3xl font-bold text-blue-700 mb-2">10 hrs/week</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Time Saved
            </h3>
            <p className="text-gray-600 text-sm">
              Teachers save hours on administrative tasks weekly
            </p>
          </div>

          {/* 100% Parent Engagement */}
          <div className="bg-purple-100 rounded-xl p-6 text-center border-2 border-purple-200">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="text-3xl font-bold text-purple-700 mb-2">100%</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Parent Engagement
            </h3>
            <p className="text-gray-600 text-sm">
              Parents stay connected and informed
            </p>
          </div>

          {/* 30% Better Results */}
          <div className="bg-orange-100 rounded-xl p-6 text-center border-2 border-orange-200">
            <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div className="text-3xl font-bold text-orange-700 mb-2">30%</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Better Results
            </h3>
            <p className="text-gray-600 text-sm">
              Improved academic performance across all subjects
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
