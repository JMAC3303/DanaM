import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CookiePolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl">Cookie Policy</CardTitle>
            <p className="text-gray-600 text-sm">Last Updated: January 16, 2026</p>
          </CardHeader>
          <CardContent className="prose prose-gray max-w-none space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">What Are Cookies?</h2>
              <p className="text-gray-700 leading-relaxed">
                Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our Service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">How We Use Cookies</h2>
              <p className="text-gray-700 mb-4">Calling Navigator uses cookies for the following purposes:</p>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Essential Cookies</h3>
              <p className="text-gray-700 mb-2">
                These cookies are necessary for the website to function properly. They enable core functionality such as security, authentication, and accessibility. The website cannot function properly without these cookies.
              </p>
              <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
                <li>Authentication and session management</li>
                <li>Security and fraud prevention</li>
                <li>Load balancing</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Analytics Cookies</h3>
              <p className="text-gray-700 mb-2">
                These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously. This helps us improve the Service.
              </p>
              <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
                <li>Page views and navigation patterns</li>
                <li>Time spent on pages</li>
                <li>Error tracking and performance monitoring</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Preference Cookies</h3>
              <p className="text-gray-700 mb-2">
                These cookies remember your preferences and settings to provide a personalized experience.
              </p>
              <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
                <li>Language preferences</li>
                <li>Display settings</li>
                <li>Previous assessment progress</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Marketing Cookies</h3>
              <p className="text-gray-700 mb-2">
                These cookies track your browsing habits to deliver relevant advertisements and measure campaign effectiveness.
              </p>
              <ul className="list-disc pl-6 space-y-1 text-gray-700">
                <li>Ad targeting and retargeting</li>
                <li>Email campaign tracking</li>
                <li>Conversion tracking</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Third-Party Cookies</h2>
              <p className="text-gray-700 mb-2">
                We may use third-party service providers who also set cookies on our website. These include:
              </p>
              <ul className="list-disc pl-6 space-y-1 text-gray-700">
                <li>Analytics providers (e.g., Google Analytics)</li>
                <li>Payment processors (e.g., Stripe)</li>
                <li>Email service providers</li>
                <li>Advertising networks</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">How Long Do Cookies Last?</h2>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Session Cookies</h3>
              <p className="text-gray-700 mb-4">
                These temporary cookies are deleted when you close your browser. They are used primarily for authentication and navigation.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Persistent Cookies</h3>
              <p className="text-gray-700">
                These cookies remain on your device for a set period (ranging from days to years) or until you delete them. They remember your preferences across multiple visits.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Managing Cookies</h2>
              <p className="text-gray-700 mb-4">
                You have the right to decide whether to accept or reject cookies. You can exercise your cookie preferences through:
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Browser Settings</h3>
              <p className="text-gray-700 mb-4">
                Most web browsers allow you to control cookies through their settings. You can set your browser to refuse cookies or alert you when cookies are being sent. However, disabling cookies may affect the functionality of our Service.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-2">Opt-Out Tools</h3>
              <p className="text-gray-700 mb-2">
                You can opt out of certain third-party cookies using industry opt-out tools:
              </p>
              <ul className="list-disc pl-6 space-y-1 text-gray-700">
                <li>Network Advertising Initiative opt-out page</li>
                <li>Digital Advertising Alliance opt-out page</li>
                <li>Google Analytics opt-out browser add-on</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Do Not Track</h2>
              <p className="text-gray-700 leading-relaxed">
                Some browsers include a "Do Not Track" (DNT) feature. Currently, there is no industry standard for responding to DNT signals. We do not currently respond to DNT signals, but we are committed to respecting your privacy choices.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Updates to This Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                We may update this Cookie Policy from time to time to reflect changes in technology, legislation, or our business practices. We encourage you to review this page periodically for the latest information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Contact Us</h2>
              <p className="text-gray-700 leading-relaxed">
                If you have questions about our use of cookies, please contact us at:
                <br />
                <span className="font-semibold">Email:</span> support@callingnavigator.com
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}