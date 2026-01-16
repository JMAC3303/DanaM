import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function Footer() {
  return (
    <footer className="bg-[#1e3a5f] border-t border-[#2a4c6f] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Section */}
          <div>
            <h3 className="text-white font-semibold mb-4">Calling Navigator</h3>
            <p className="text-[#5fb3d6] text-sm">
              Discover your God-given design and walk in obedience to your divine calling.
            </p>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <div className="space-y-2">
              <Link 
                to={createPageUrl('PrivacyPolicy')} 
                className="block text-[#5fb3d6] hover:text-white text-sm transition-colors"
              >
                Privacy Policy
              </Link>
              <Link 
                to={createPageUrl('TermsOfService')} 
                className="block text-[#5fb3d6] hover:text-white text-sm transition-colors"
              >
                Terms of Service
              </Link>
              <Link 
                to={createPageUrl('RefundPolicy')} 
                className="block text-[#5fb3d6] hover:text-white text-sm transition-colors"
              >
                Refund Policy
              </Link>
              <Link 
                to={createPageUrl('CookiePolicy')} 
                className="block text-[#5fb3d6] hover:text-white text-sm transition-colors"
              >
                Cookie Policy
              </Link>
            </div>
          </div>

          {/* Contact Section */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <p className="text-[#5fb3d6] text-sm">
              Questions? Contact us at<br />
              <a href="mailto:support@callingnavigator.com" className="hover:text-white transition-colors">
                support@callingnavigator.com
              </a>
            </p>
          </div>
        </div>

        <div className="border-t border-[#2a4c6f] mt-8 pt-6 text-center">
          <p className="text-[#5fb3d6] text-sm">
            © {new Date().getFullYear()} Calling Navigator. All rights reserved.
          </p>
          <p className="text-[#5fb3d6] text-xs mt-2">
            Owned and operated by Stay the Course, LLC
          </p>
        </div>
      </div>
    </footer>
  );
}