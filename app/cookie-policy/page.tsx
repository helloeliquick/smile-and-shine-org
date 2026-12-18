import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Cookie Policy</h1>
          <p className="text-lg text-gray-600">
            Last updated: June 11, 2026
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="prose prose-lg max-w-none">
          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What Are Cookies</h2>
              <p className="text-gray-700 mb-4">
                Cookies are small text files that are placed on your device when you visit our platform. They are widely used to make websites work more efficiently and to provide information to the owners of the site.
              </p>
              <p className="text-gray-700">
                This Cookie Policy explains how Eliquick uses cookies and similar technologies on our platform.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">How We Use Cookies</h2>
              <p className="text-gray-700 mb-4">We use cookies for the following purposes:</p>
              <ul className="list-disc list-inside text-gray-700">
                <li><strong>Essential Cookies:</strong> Required for the platform to function properly, such as logging in and accessing secure areas</li>
                <li><strong>Performance Cookies:</strong> Help us understand how visitors use our platform by collecting anonymous usage data</li>
                <li><strong>Functionality Cookies:</strong> Remember your preferences and settings to provide enhanced features</li>
                <li><strong>Targeting/Advertising Cookies:</strong> Used to deliver relevant advertisements and measure campaign effectiveness</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Types of Cookies We Use</h2>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Session Cookies</h3>
              <p className="text-gray-700 mb-4">
                These are temporary cookies that expire when you close your browser. They are used to maintain your session and keep you logged in.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">Persistent Cookies</h3>
              <p className="text-gray-700 mb-4">
                These remain on your device for a set period or until you delete them. They help us recognize you when you return to our platform.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">First-Party Cookies</h3>
              <p className="text-gray-700 mb-4">
                These are set by Eliquick directly and are used for the purposes described in this policy.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">Third-Party Cookies</h3>
              <p className="text-gray-700">
                These are set by external services we use, such as analytics tools and social media platforms.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Third-Party Services</h2>
              <p className="text-gray-700 mb-4">We use the following third-party services that may set cookies:</p>
              <ul className="list-disc list-inside text-gray-700">
                <li><strong>Google Analytics:</strong> For website analytics and usage tracking</li>
                <li><strong>Vercel Analytics:</strong> For performance monitoring</li>
                <li><strong>Supabase:</strong> For authentication and database services</li>
              </ul>
              <p className="text-gray-700 mt-4">
                These third-party services have their own privacy policies and cookie policies. We encourage you to review their policies for more information.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Managing Cookies</h2>
              <p className="text-gray-700 mb-4">
                You can control and manage cookies in various ways. Please note that removing or blocking cookies may impact your user experience and parts of our platform may no longer be fully accessible.
              </p>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Browser Settings</h3>
              <p className="text-gray-700 mb-4">
                Most browsers allow you to control cookies through their settings. You can:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4">
                <li>Block all cookies</li>
                <li>Accept only first-party cookies</li>
                <li>Delete existing cookies</li>
                <li>Set notifications when cookies are set</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 mb-2">Cookie Consent Banner</h3>
              <p className="text-gray-700">
                When you first visit our platform, you will see a cookie consent banner where you can choose which types of cookies to accept.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Cookie Duration</h2>
              <p className="text-gray-700 mb-4">Different cookies have different lifespans:</p>
              <ul className="list-disc list-inside text-gray-700">
                <li><strong>Session cookies:</strong> Expire when you close your browser</li>
                <li><strong>Persistent cookies:</strong> Typically remain for 30 days to 2 years</li>
                <li><strong>Authentication cookies:</strong> Expire based on your session settings</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Updates to This Policy</h2>
              <p className="text-gray-700">
                We may update this Cookie Policy from time to time to reflect changes in our use of cookies or applicable laws. We will notify you of any significant changes by posting the new policy on this page.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
              <p className="text-gray-700 mb-4">
                If you have any questions about our use of cookies, please contact us:
              </p>
              <ul className="list-none text-gray-700">
                <li><strong>Email:</strong> privacy@eliquick.com</li>
                <li><strong>Phone:</strong> +254 743 253 763</li>
                <li><strong>Address:</strong> Nairobi, Kenya</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
