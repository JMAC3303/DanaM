import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl">Terms of Service</CardTitle>
            <p className="text-gray-600 text-sm">Last Updated: January 16, 2026</p>
          </CardHeader>
          <CardContent className="prose prose-gray max-w-none">
            <h2>Agreement to Terms</h2>
            <p>
              By accessing or using Calling Navigator ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access the Service.
            </p>

            <h2>Description of Service</h2>
            <p>
              Calling Navigator provides a biblical assessment tool designed to help users discover their God-given design and calling. The Service includes personal assessments, personalized reports, communication insights, weekly encouragement emails, and organizational assessment tools.
            </p>

            <h2>User Accounts</h2>
            <p>When you create an account with us, you must:</p>
            <ul>
              <li>Provide accurate, complete, and current information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Promptly update your account information as necessary</li>
              <li>Accept responsibility for all activities under your account</li>
            </ul>

            <h2>Subscriptions and Payments</h2>
            <h3>Free Tier</h3>
            <p>The basic personal assessment is provided free of charge as a lead generation tool.</p>

            <h3>Premium Tier</h3>
            <p>
              Premium features including Communication Compass, Bible Heroes section, and weekly encouragement emails require a paid subscription. Subscriptions automatically renew unless cancelled.
            </p>

            <h3>Organizational Tier</h3>
            <p>
              Organizations may purchase tiered subscriptions for group and peer assessment features. Pricing is based on the number of active users.
            </p>

            <h2>Cancellation and Refunds</h2>
            <p>
              You may cancel your subscription at any time. Refund policies are outlined in our separate Refund Policy. Once cancelled, you will retain access until the end of your current billing period.
            </p>

            <h2>User Conduct</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Use the Service for any unlawful purpose</li>
              <li>Attempt to gain unauthorized access to the Service</li>
              <li>Share your account credentials with others</li>
              <li>Reverse engineer or attempt to extract source code</li>
              <li>Upload malicious code or viruses</li>
              <li>Harass, abuse, or harm other users</li>
            </ul>

            <h2>Intellectual Property</h2>
            <p>
              The Service and its original content, features, and functionality are owned by Calling Navigator and are protected by international copyright, trademark, and other intellectual property laws.
            </p>

            <h2>User Content</h2>
            <p>
              You retain ownership of your assessment responses and personal data. By using the Service, you grant us a limited license to use your data to provide the Service and improve our offerings.
            </p>

            <h2>Disclaimer of Warranties</h2>
            <p>
              The Service is provided "as is" without warranties of any kind. The assessment results are for informational and spiritual growth purposes only and should not replace professional counseling, medical advice, or pastoral guidance.
            </p>

            <h2>Limitation of Liability</h2>
            <p>
              In no event shall Calling Navigator be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service.
            </p>

            <h2>Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless Calling Navigator from any claims, damages, or expenses arising from your use of the Service or violation of these Terms.
            </p>

            <h2>Modifications to Service</h2>
            <p>
              We reserve the right to modify or discontinue the Service at any time, with or without notice. We will not be liable to you or any third party for any modification, suspension, or discontinuance of the Service.
            </p>

            <h2>Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will notify users of material changes via email or through the Service. Continued use of the Service after changes constitutes acceptance of the new Terms.
            </p>

            <h2>Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of [Your Jurisdiction], without regard to its conflict of law provisions.
            </p>

            <h2>Contact Information</h2>
            <p>
              For questions about these Terms, please contact us at:
              <br />
              Email: support@callingnavigator.com
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}