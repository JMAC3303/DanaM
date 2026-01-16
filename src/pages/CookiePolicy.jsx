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
          <CardContent className="prose prose-gray max-w-none">
            <h2>What Are Cookies?</h2>
            <p>
              Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our Service.
            </p>

            <h2>How We Use Cookies</h2>
            <p>Calling Navigator uses cookies for the following purposes:</p>

            <h3>Essential Cookies</h3>
            <p>
              These cookies are necessary for the website to function properly. They enable core functionality such as security, authentication, and accessibility. The website cannot function properly without these cookies.
            </p>
            <ul>
              <li>Authentication and session management</li>
              <li>Security and fraud prevention</li>
              <li>Load balancing</li>
            </ul>

            <h3>Analytics Cookies</h3>
            <p>
              These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously. This helps us improve the Service.
            </p>
            <ul>
              <li>Page views and navigation patterns</li>
              <li>Time spent on pages</li>
              <li>Error tracking and performance monitoring</li>
            </ul>

            <h3>Preference Cookies</h3>
            <p>
              These cookies remember your preferences and settings to provide a personalized experience.
            </p>
            <ul>
              <li>Language preferences</li>
              <li>Display settings</li>
              <li>Previous assessment progress</li>
            </ul>

            <h3>Marketing Cookies</h3>
            <p>
              These cookies track your browsing habits to deliver relevant advertisements and measure campaign effectiveness.
            </p>
            <ul>
              <li>Ad targeting and retargeting</li>
              <li>Email campaign tracking</li>
              <li>Conversion tracking</li>
            </ul>

            <h2>Third-Party Cookies</h2>
            <p>
              We may use third-party service providers who also set cookies on our website. These include:
            </p>
            <ul>
              <li>Analytics providers (e.g., Google Analytics)</li>
              <li>Payment processors (e.g., Stripe)</li>
              <li>Email service providers</li>
              <li>Advertising networks</li>
            </ul>

            <h2>How Long Do Cookies Last?</h2>
            <h3>Session Cookies</h3>
            <p>
              These temporary cookies are deleted when you close your browser. They are used primarily for authentication and navigation.
            </p>

            <h3>Persistent Cookies</h3>
            <p>
              These cookies remain on your device for a set period (ranging from days to years) or until you delete them. They remember your preferences across multiple visits.
            </p>

            <h2>Managing Cookies</h2>
            <p>
              You have the right to decide whether to accept or reject cookies. You can exercise your cookie preferences through:
            </p>

            <h3>Browser Settings</h3>
            <p>
              Most web browsers allow you to control cookies through their settings. You can set your browser to refuse cookies or alert you when cookies are being sent. However, disabling cookies may affect the functionality of our Service.
            </p>

            <h3>Opt-Out Tools</h3>
            <p>
              You can opt out of certain third-party cookies using industry opt-out tools:
            </p>
            <ul>
              <li>Network Advertising Initiative opt-out page</li>
              <li>Digital Advertising Alliance opt-out page</li>
              <li>Google Analytics opt-out browser add-on</li>
            </ul>

            <h2>Do Not Track</h2>
            <p>
              Some browsers include a "Do Not Track" (DNT) feature. Currently, there is no industry standard for responding to DNT signals. We do not currently respond to DNT signals, but we are committed to respecting your privacy choices.
            </p>

            <h2>Updates to This Policy</h2>
            <p>
              We may update this Cookie Policy from time to time to reflect changes in technology, legislation, or our business practices. We encourage you to review this page periodically for the latest information.
            </p>

            <h2>Contact Us</h2>
            <p>
              If you have questions about our use of cookies, please contact us at:
              <br />
              Email: support@callingnavigator.com
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}