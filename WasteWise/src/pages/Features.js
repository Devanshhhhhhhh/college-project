import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { 
  QrCodeIcon,
  CameraIcon,
  TrophyIcon,
  ChartBarIcon,
  UsersIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  SparklesIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  PlayIcon,
  DevicePhoneMobileIcon,
  CloudIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline';

const Features = () => {
  const [activeTab, setActiveTab] = useState('qr');
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const features = [
    {
      id: 'qr',
      title: 'QR Code System',
      icon: QrCodeIcon,
      color: 'bg-blue-500',
      description: 'Smart QR codes revolutionize waste collection tracking',
      details: [
        'Unique QR codes for each waste bin',
        'Real-time collection tracking',
        'Automated scheduling system',
        'Location-based bin management',
        'Collection history and analytics'
      ],
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'ai',
      title: 'AI Photo Analysis',
      icon: CameraIcon,
      color: 'bg-green-500',
      description: 'Advanced AI technology for instant waste classification',
      details: [
        'Instant waste type identification',
        '95% classification accuracy',
        'Multi-language support',
        'Offline processing capability',
        'Continuous learning system'
      ],
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'gamification',
      title: 'Gamification',
      icon: TrophyIcon,
      color: 'bg-yellow-500',
      description: 'Engage users through rewards, points, and achievements',
      details: [
        'Point-based reward system',
        'Achievement badges and levels',
        'Leaderboards and competitions',
        'Redeemable rewards',
        'Social sharing features'
      ],
      image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'analytics',
      title: 'Analytics Dashboard',
      icon: ChartBarIcon,
      color: 'bg-purple-500',
      description: 'Comprehensive insights and performance tracking',
      details: [
        'Real-time data visualization',
        'Customizable reports',
        'Performance metrics',
        'Trend analysis',
        'Export capabilities'
      ],
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
    }
  ];

  const activeFeature = features.find(f => f.id === activeTab);

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary-50 via-white to-accent-50">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-100 text-primary-800 text-sm font-medium mb-6">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Powerful Features
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-secondary-900 mb-6">
              Everything You Need for{' '}
              <span className="text-gradient">Smart Waste Management</span>
            </h1>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              SWEEP combines cutting-edge technology with intuitive design to 
              create the most comprehensive waste management solution available.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Feature Tabs */}
      <section className="py-20 bg-white">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tab Navigation */}
          <div className="flex flex-wrap justify-center gap-4 mb-16">
            {features.map((feature) => (
              <button
                key={feature.id}
                onClick={() => setActiveTab(feature.id)}
                className={`flex items-center space-x-3 px-6 py-3 rounded-full transition-all duration-300 ${
                  activeTab === feature.id
                    ? 'bg-primary-600 text-white shadow-lg'
                    : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                }`}
              >
                <feature.icon className="w-5 h-5" />
                <span className="font-medium">{feature.title}</span>
              </button>
            ))}
          </div>

          {/* Feature Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className={`inline-flex items-center px-4 py-2 rounded-full ${activeFeature.color} text-white text-sm font-medium mb-6`}>
                <activeFeature.icon className="w-4 h-4 mr-2" />
                {activeFeature.title}
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
                {activeFeature.title}
              </h2>
              <p className="text-xl text-secondary-600 mb-8 leading-relaxed">
                {activeFeature.description}
              </p>
              <ul className="space-y-4">
                {activeFeature.details.map((detail, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-center space-x-3"
                  >
                    <CheckCircleIcon className="w-6 h-6 text-primary-600 flex-shrink-0" />
                    <span className="text-secondary-700">{detail}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8">
                <button className="btn-primary">
                  Learn More
                  <ArrowRightIcon className="w-5 h-5 ml-2" />
                </button>
              </div>
            </motion.div>

            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                <img
                  src={activeFeature.image}
                  alt={activeFeature.title}
                  className="w-full h-56 sm:h-64 object-cover"
                />
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-secondary-900">
                      {activeFeature.title}
                    </h3>
                    <div className={`w-12 h-12 ${activeFeature.color} rounded-xl flex items-center justify-center`}>
                      <activeFeature.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <p className="text-secondary-600 mb-4">
                    Experience the power of {activeFeature.title.toLowerCase()} in action.
                  </p>
                  <button className="btn-outline w-full">
                    <PlayIcon className="w-5 h-5 mr-2" />
                    Watch Demo
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Additional Features */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
              More Amazing Features
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              Discover additional capabilities that make SWEEP the ultimate 
              waste management solution.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                icon: DevicePhoneMobileIcon,
                title: 'Mobile App',
                description: 'Native mobile applications for iOS and Android with offline capabilities.',
                color: 'bg-blue-500'
              },
              {
                icon: CloudIcon,
                title: 'Cloud Platform',
                description: 'Scalable cloud infrastructure ensuring reliability and performance.',
                color: 'bg-green-500'
              },
              {
                icon: LockClosedIcon,
                title: 'Security',
                description: 'Enterprise-grade security with end-to-end encryption and compliance.',
                color: 'bg-red-500'
              },
              {
                icon: UsersIcon,
                title: 'Multi-User',
                description: 'Support for multiple user roles with granular permissions.',
                color: 'bg-purple-500'
              },
              {
                icon: GlobeAltIcon,
                title: 'Multi-Language',
                description: 'Support for multiple languages and regional customization.',
                color: 'bg-yellow-500'
              },
              {
                icon: ShieldCheckIcon,
                title: 'Compliance',
                description: 'Built-in compliance with environmental and waste management regulations.',
                color: 'bg-indigo-500'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="card p-6 group"
              >
                <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-secondary-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-secondary-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-accent-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Experience SWEEP?
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              Start your journey towards smarter waste management today. 
              Join thousands of users already making a difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-white text-primary-600 hover:bg-secondary-100 font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105">
                Start Free Trial
                <ArrowRightIcon className="w-5 h-5 ml-2 inline" />
              </button>
              <button className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105">
                Schedule Demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Features;
