import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';
import { 
  QrCodeIcon,
  CameraIcon,
  TrophyIcon,
  ChartBarIcon,
  UsersIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ArrowRightIcon,
  PlayIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const features = [
    {
      icon: QrCodeIcon,
      title: "QR Code System",
      description: "Smart QR codes on bins for easy tracking and collection management",
      color: "bg-blue-500"
    },
    {
      icon: CameraIcon,
      title: "AI Photo Analysis",
      description: "Advanced AI to classify waste types from photos instantly",
      color: "bg-green-500"
    },
    {
      icon: TrophyIcon,
      title: "Gamification",
      description: "Earn points, badges, and rewards for sustainable practices",
      color: "bg-yellow-500"
    },
    {
      icon: ChartBarIcon,
      title: "Analytics Dashboard",
      description: "Real-time insights and performance tracking",
      color: "bg-purple-500"
    }
  ];

  const stats = [
    { number: 15000, label: "Active Users", suffix: "+" },
    { number: 5000, label: "QR Bins Deployed", suffix: "+" },
    { number: 95, label: "Waste Classification Accuracy", suffix: "%" },
    { number: 100000, label: "Kg Waste Collected", suffix: "+" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50"></div>
        <div className="relative max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary-100 text-primary-800 text-sm font-medium mb-6">
                <SparklesIcon className="w-4 h-4 mr-2" />
                Revolutionizing Waste Management
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-secondary-900 mb-6">
                Smart Waste Management with{' '}
                <span className="text-gradient">AI Power</span>
              </h1>
              <p className="text-lg md:text-xl text-secondary-600 mb-8 leading-relaxed">
                SWEEP transforms waste management through intelligent QR codes, 
                AI-powered classification, and gamified citizen engagement. 
                Join the movement towards a cleaner, sustainable future.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/dashboard" className="btn-primary text-lg px-8 py-4">
                  Get Started
                  <ArrowRightIcon className="w-5 h-5 ml-2" />
                </Link>
                <button className="btn-outline text-lg px-8 py-4 flex items-center justify-center">
                  <PlayIcon className="w-5 h-5 mr-2" />
                  Watch Demo
                </button>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center">
                        <SparklesIcon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-secondary-900">SWEEP</h3>
                        <p className="text-sm text-secondary-500">Smart Waste Management</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary-600">1,250</div>
                      <div className="text-xs text-secondary-500">Points Earned</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <QrCodeIcon className="w-6 h-6 text-primary-600" />
                        <span className="font-medium">QR Scan</span>
                      </div>
                      <span className="text-green-600 font-semibold">+50 pts</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-accent-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CameraIcon className="w-6 h-6 text-accent-600" />
                        <span className="font-medium">AI Analysis</span>
                      </div>
                      <span className="text-green-600 font-semibold">+100 pts</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <TrophyIcon className="w-6 h-6 text-yellow-600" />
                        <span className="font-medium">Achievement</span>
                      </div>
                      <span className="text-green-600 font-semibold">+200 pts</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-56 h-56 md:w-72 md:h-72 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full opacity-20 blur-3xl hidden sm:block"></div>
              <div className="absolute -bottom-4 -left-4 w-56 h-56 md:w-72 md:h-72 bg-gradient-to-br from-accent-400 to-primary-400 rounded-full opacity-20 blur-3xl hidden sm:block"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-4">
              Why Choose SWEEP?
            </h2>
            <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
              Our comprehensive solution combines cutting-edge technology with 
              user-friendly design to make waste management efficient and engaging.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="card p-6 text-center group"
              >
                <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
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

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-accent-600">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={inView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {inView && (
                    <CountUp
                      end={stat.number}
                      duration={2.5}
                      separator=","
                    />
                  )}
                  {stat.suffix}
                </div>
                <div className="text-primary-100 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-secondary-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-secondary-900 mb-6">
              Ready to Transform Waste Management?
            </h2>
            <p className="text-xl text-secondary-600 mb-8">
              Join thousands of users already making a difference with SWEEP. 
              Start your journey towards sustainable waste management today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Start Free Trial
                <ArrowRightIcon className="w-5 h-5 ml-2" />
              </Link>
              <Link to="/contact" className="btn-outline text-lg px-8 py-4">
                Contact Sales
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
