import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-3xl">Refund Policy</CardTitle>
            <p className="text-gray-600 text-sm">Last Updated: January 16, 2026</p>
          </CardHeader>
          <CardContent className="prose prose-gray max-w-none">
            <h2>Overview</h2>
            <p>
              At Calling Navigator, we want you to be completely satisfied with your subscription. This Refund Policy outlines our refund procedures for Premium and Organizational tier subscriptions.
            </p>

            <h2>Free Tier</h2>
            <p>
              The basic personal assessment is provided free of charge. No refunds are applicable as there is no payment required.
            </p>

            <h2>Premium Tier Subscriptions</h2>
            <h3>30-Day Money-Back Guarantee</h3>
            <p>
              We offer a 30-day money-back guarantee on all Premium tier subscriptions. If you are not satisfied with your subscription within the first 30 days, you may request a full refund.
            </p>

            <h3>After 30 Days</h3>
            <p>
              After the initial 30-day period, Premium subscriptions are non-refundable. However, you may cancel your subscription at any time to prevent future charges. You will retain access to Premium features until the end of your current billing period.
            </p>

            <h2>Organizational Tier Subscriptions</h2>
            <h3>14-Day Money-Back Guarantee</h3>
            <p>
              Organizational subscriptions come with a 14-day money-back guarantee. If you are not satisfied within the first 14 days, you may request a full refund.
            </p>

            <h3>Prorated Refunds</h3>
            <p>
              After the initial 14-day period, we may consider prorated refunds on a case-by-case basis for annual organizational subscriptions, particularly in cases of technical issues or service disruptions on our end.
            </p>

            <h2>How to Request a Refund</h2>
            <p>To request a refund, please contact us at:</p>
            <ul>
              <li>Email: support@callingnavigator.com</li>
              <li>Include your account email address</li>
              <li>Provide your subscription details</li>
              <li>Briefly explain the reason for your refund request</li>
            </ul>

            <h2>Processing Time</h2>
            <p>
              Refund requests are typically processed within 5-7 business days. Once approved, refunds will be credited to the original payment method within 10-14 business days, depending on your financial institution.
            </p>

            <h2>Cancellation vs. Refund</h2>
            <p>
              Cancelling your subscription stops future billing but does not automatically trigger a refund. To receive a refund, you must submit a separate refund request within the applicable guarantee period.
            </p>

            <h2>Non-Refundable Items</h2>
            <p>The following are non-refundable:</p>
            <ul>
              <li>Partial months of service</li>
              <li>Subscriptions cancelled after the guarantee period</li>
              <li>Services already rendered (e.g., past weekly emails sent)</li>
            </ul>

            <h2>Exceptions</h2>
            <p>
              We reserve the right to issue refunds outside of this policy in exceptional circumstances, such as technical failures, billing errors, or other extenuating situations. Each case will be reviewed individually.
            </p>

            <h2>Changes to This Policy</h2>
            <p>
              We may update this Refund Policy from time to time. Any changes will be posted on this page with an updated "Last Updated" date.
            </p>

            <h2>Contact Us</h2>
            <p>
              If you have questions about our Refund Policy, please contact us at:
              <br />
              Email: support@callingnavigator.com
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}