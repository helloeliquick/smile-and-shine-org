'use client'

import { CheckCircle, Users, BookOpen, MessageSquare } from 'lucide-react'

export function HowItWorksNew() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How it works
          </h2>
          <p className="text-xl text-gray-600">
            Getting started with Eliquick is simple and straightforward
          </p>
        </div>

        {/* 4 Horizontal Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Sign Up */}
          <div className="bg-blue-50 rounded-xl p-6 text-center border-2 border-blue-200">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Sign Up
            </h3>
            <p className="text-gray-600 text-sm">
              Create your school account in minutes
            </p>
          </div>

          {/* Invite Users */}
          <div className="bg-green-50 rounded-xl p-6 text-center border-2 border-green-200">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Invite Users
            </h3>
            <p className="text-gray-600 text-sm">
              Add teachers, students, and parents
            </p>
          </div>

          {/* Create Classes */}
          <div className="bg-purple-50 rounded-xl p-6 text-center border-2 border-purple-200">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Create Classes
            </h3>
            <p className="text-gray-600 text-sm">
              Assign teachers and enroll students
            </p>
          </div>

          {/* Start Teaching */}
          <div className="bg-orange-50 rounded-xl p-6 text-center border-2 border-orange-200">
            <div className="w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Start Teaching
            </h3>
            <p className="text-gray-600 text-sm">
              Manage classes and communication
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
