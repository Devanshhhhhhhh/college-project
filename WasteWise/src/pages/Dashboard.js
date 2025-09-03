import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ChartBarIcon,
  QrCodeIcon,
  CameraIcon,
  TrophyIcon,
  UsersIcon,
  GlobeAltIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CalendarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    {
      title: 'Total Points',
      value: '1,250',
      change: '+12%',
      changeType: 'positive',
      icon: TrophyIcon,
      color: 'bg-yellow-500'
    },
    {
      title: 'QR Scans',
      value: '45',
      change: '+8%',
      changeType: 'positive',
      icon: QrCodeIcon,
      color: 'bg-blue-500'
    },
    {
      title: 'AI Analysis',
      value: '23',
      change: '+15%',
      changeType: 'positive',
      icon: CameraIcon,
      color: 'bg-green-500'
    },
    {
      title: 'Waste Collected',
      value: '156 kg',
      change: '+5%',
      changeType: 'positive',
      icon: GlobeAltIcon,
      color: 'bg-purple-500'
    }
  ];

  const recentActivities = [
    {
      type: 'QR Scan',
      description: 'Scanned QR code at Bin #1234',
      points: '+50',
      time: '2 hours ago',
      icon: QrCodeIcon
    },
    {
      type: 'AI Analysis',
      description: 'Analyzed waste photo - Organic waste detected',
      points: '+100',
      time: '4 hours ago',
      icon: CameraIcon
    },
    {
      type: 'Achievement',
      description: 'Earned "Waste Warrior" badge',
      points: '+200',
      time: '1 day ago',
      icon: TrophyIcon
    },
    {
      type: 'QR Scan',
      description: 'Scanned QR code at Bin #5678',
      points: '+50',
      time: '2 days ago',
      icon: QrCodeIcon
    }
  ];

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-primary-50 via-white to-accent-50 overflow-x-hidden">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">
            Welcome back, User!
          </h1>
          <p className="text-secondary-600">
            Here's what's happening with your waste management activities
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {stat.value}
                  </p>
                  <div className={`flex items-center text-sm ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.changeType === 'positive' ? (
                      <ArrowUpIcon className="w-4 h-4 mr-1" />
                    ) : (
                      <ArrowDownIcon className="w-4 h-4 mr-1" />
                    )}
                    {stat.change}
                  </div>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div className="card p-4 md:p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-secondary-900">
                  Recent Activities
                </h2>
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 bg-secondary-50 rounded-lg">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                      <activity.icon className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-secondary-900">
                        {activity.type}
                      </p>
                      <p className="text-sm text-secondary-600">
                        {activity.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        {activity.points}
                      </p>
                      <p className="text-xs text-secondary-500">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="card p-4 md:p-6">
              <h2 className="text-xl font-bold text-secondary-900 mb-6">
                Quick Actions
              </h2>
              <div className="space-y-4">
                <button className="w-full flex items-center space-x-3 p-4 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors duration-200">
                  <QrCodeIcon className="w-6 h-6 text-primary-600" />
                  <span className="font-medium text-secondary-900">Scan QR Code</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200">
                  <CameraIcon className="w-6 h-6 text-green-600" />
                  <span className="font-medium text-secondary-900">Analyze Waste</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors duration-200">
                  <TrophyIcon className="w-6 h-6 text-yellow-600" />
                  <span className="font-medium text-secondary-900">View Rewards</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors duration-200">
                  <ChartBarIcon className="w-6 h-6 text-purple-600" />
                  <span className="font-medium text-secondary-900">View Analytics</span>
                </button>
              </div>
            </div>

            {/* Progress */}
            <div className="card p-4 md:p-6 mt-6">
              <h2 className="text-xl font-bold text-secondary-900 mb-6">
                This Month's Progress
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-secondary-600">QR Scans Goal</span>
                    <span className="text-secondary-900">45/50</span>
                  </div>
                  <div className="w-full bg-secondary-200 rounded-full h-2">
                    <div className="bg-primary-600 h-2 rounded-full" style={{ width: '90%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-secondary-600">Points Goal</span>
                    <span className="text-secondary-900">1,250/1,500</span>
                  </div>
                  <div className="w-full bg-secondary-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '83%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-secondary-600">Waste Collection</span>
                    <span className="text-secondary-900">156/200 kg</span>
                  </div>
                  <div className="w-full bg-secondary-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-8"
        >
          <div className="card p-4 md:p-6">
            <h2 className="text-xl font-bold text-secondary-900 mb-6">
              Upcoming Events
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: 'Community Cleanup',
                  date: 'Dec 15, 2024',
                  time: '9:00 AM',
                  location: 'Local Park',
                  type: 'Event'
                },
                {
                  title: 'Waste Management Workshop',
                  date: 'Dec 20, 2024',
                  time: '2:00 PM',
                  location: 'Community Center',
                  type: 'Workshop'
                },
                {
                  title: 'Monthly Rewards Distribution',
                  date: 'Dec 31, 2024',
                  time: '6:00 PM',
                  location: 'Online',
                  type: 'Rewards'
                }
              ].map((event, index) => (
                <div key={index} className="border border-secondary-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-secondary-900">
                      {event.title}
                    </h3>
                    <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                      {event.type}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-secondary-600">
                    <div className="flex items-center space-x-2">
                      <CalendarIcon className="w-4 h-4" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ClockIcon className="w-4 h-4" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <GlobeAltIcon className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
