'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { MessageSquare, Users, Search, Home as HomeIcon, ArrowRight, Star, Users2, MapPin } from 'lucide-react';
import HomeDashboard from '@/components/HomeDashboard';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Show dashboard for authenticated users
  if (isAuthenticated) {
    return <HomeDashboard />;
  }

  const features = [
    {
      icon: MessageSquare,
      title: 'Committee Hub',
      description: 'Stay updated with official announcements and campus news.',
      color: 'bg-red-600'
    },
    {
      icon: Users,
      title: 'Club Space',
      description: 'Discover, manage, and promote student clubs and activities.',
      color: 'bg-blue-500'
    },
    {
      icon: Search,
      title: 'Lost & Found',
      description: 'Give items a second chance to find their owner.',
      color: 'bg-yellow-500'
    },
    {
      icon: HomeIcon,
      title: 'Colocation',
      description: 'Find roommates and housing opportunities hassle-free.',
      color: 'bg-green-500'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-red-600 to-red-800 text-white py-20 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 opacity-20">
          <img 
            src="/ESB2.jpg" 
            alt="ESPRIT School of Business" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              <span className="text-white">Esprit</span>
              <span className="text-black">VERSE</span>
            </h1>
            <p className="text-xl md:text-2xl mb-2 font-medium">
              Where Students Connect, Collaborate & Create
            </p>
            <p className="text-lg opacity-90">
              The all-in-one student platform to share news, find opportunities, join clubs, and stay connected with your campus life.
            </p>
            <p className="text-sm mt-2 opacity-75">
              Simple. Social. Student-first.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="bg-white text-red-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center justify-center"
            >
              Join the Verse
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              href="/login"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-red-600 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* ESPRIT School Showcase */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to ESPRIT School of Business
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Where leadership, innovation, and entrepreneurship come together
            </p>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl max-w-4xl mx-auto">
              <img 
                src="/ESB2.jpg" 
                alt="ESPRIT School of Business - Students and Faculty" 
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <h3 className="text-2xl font-bold mb-2">Building Tomorrow's Leaders</h3>
                <p className="text-lg opacity-90">
                  Join our vibrant community of students, faculty, and alumni shaping the future of business
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Your Campus. Your Network. Your Voice.
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to stay connected with your ESPRIT community
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className={`${feature.color === 'bg-red-600' ? 'bg-red-600' : feature.color} text-white p-4 rounded-lg w-fit mb-4`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Community Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-8">
              Build Your Student Network
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="text-center">
                <div className="bg-red-600 text-white p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Users2 className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Connect</h3>
                <p className="text-gray-600">Build meaningful relationships with fellow students</p>
              </div>
              <div className="text-center">
                <div className="bg-red-600 text-white p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <MessageSquare className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Share</h3>
                <p className="text-gray-600">Post updates, share experiences, and engage with content</p>
              </div>
              <div className="text-center">
                <div className="bg-red-600 text-white p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <MapPin className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Discover</h3>
                <p className="text-gray-600">Find opportunities, events, and campus resources</p>
              </div>
            </div>
            
            <div className="bg-esprit-light-gray rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Get Started?</h3>
              <p className="text-lg text-gray-600 mb-6">
                Join thousands of ESPRIT students who are already building their campus community
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/register"
                  className="bg-red-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-esprit-dark-red transition-colors inline-flex items-center justify-center"
                >
                  Create Your Profile
                  <Star className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="border-2 border-esprit-red text-esprit-red px-8 py-4 rounded-lg font-semibold hover:bg-red-600 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-esprit-black text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-2xl font-bold mb-4">
            <span className="text-white">Esprit</span>
            <span className="text-esprit-red">VERSE</span>
          </div>
          <p className="text-gray-400 mb-6">
            Your Campus. Your Network. Your Voice.
          </p>
          <div className="flex justify-center space-x-6">
            <Link href="/login" className="text-gray-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="text-gray-400 hover:text-white transition-colors">
              Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}