/**
 * Landing Page Component
 * 
 * The main landing page for the SmartPayments platform.
 * Features a modern, animated design with 3D elements and
 * comprehensive information about the platform's capabilities.
 * 
 * Key Features:
 * - Animated hero section with 3D background
 * - Feature highlights for freelancers and employers
 * - Platform benefits and value propositions
 * - Call-to-action sections for user engagement
 * 
 * Design:
 * - Dark theme with gradient accents
 * - Framer Motion animations for smooth interactions
 * - Responsive design for all screen sizes
 * - Modern UI components with hover effects
 */

import { Link } from 'react-router-dom';
import { Briefcase, Users, TrendingUp, Shield, ArrowRight, CheckCircle, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import HeroAnimation from '../components/HeroAnimation'; // Import the new animation

// Your original animation variants
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

const LandingPage: React.FC = () => {
  return (
// The main container has a dark theme to match the animation
<div className="bg-gray-900 text-white min-h-screen">
<Header />

{/* The 3D animation component is placed here. It's fixed, so it acts as the background. */}
<HeroAnimation />

{/* This <main> wrapper is crucial. It is positioned on top and is what scrolls. */}
<main className="relative z-10">

  {/* Hero Section - Fills the first screen */}
  <section className="h-screen flex flex-col items-center justify-center text-center px-4">
    <motion.h1 
      className="text-4xl md:text-7xl font-extrabold tracking-tight mb-4"
      initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
    >
      Connect Talent with Opportunity
    </motion.h1>
    <motion.p 
      className="text-lg md:text-xl max-w-3xl mx-auto text-gray-300 mb-8"
      initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
    >
      The premier decentralized platform for freelancers and employers.
    </motion.p>
    <motion.p
      className="text-lg md:text-xl max-w-3xl mx-auto text-gray-300 mb-8 italic"
      initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
    >
      Where trust is verified, not promised.
    </motion.p>
    <motion.div 
      className="flex flex-col sm:flex-row gap-4 justify-center"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
    >
      <Link to="/signup" className="group btn-primary bg-white text-blue-600 hover:bg-gray-200 shadow-lg transform hover:-translate-y-1 transition-all">
        Get Started
        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
      </Link>
      <Link to="/login" className="btn-secondary bg-transparent border-2 border-white text-white hover:bg-white hover:text-blue-600 transition-colors">
        Sign In
      </Link>
    </motion.div>
  </section>


        {/* ALL YOUR ORIGINAL SECTIONS ARE PRESERVED BELOW, styled for the new dark theme */}
        
        <section className="py-20 ">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="grid md:grid-cols-2 gap-10" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}>
              {/* Freelancer Section */}
              <motion.div variants={fadeIn} className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-xl shadow-lg border border-gray-700 hover:border-blue-500 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-6">
                      <div className="bg-blue-500/10 p-3 rounded-full"><Users className="h-8 w-8 text-blue-400" /></div>
                      <h2 className="text-3xl font-bold text-white">For Freelancers</h2>
                  </div>
                  <p className="text-gray-400 text-lg mb-6">Find exciting projects, showcase your skills, and build your career.</p>
                  <ul className="space-y-3 mb-8">
                      {['Browse and apply to relevant jobs', 'Track milestone progress and payments', 'Build your professional portfolio', 'Secure milestone-based payments'].map((item) => (
                          <li key={item} className="flex items-start space-x-3"><CheckCircle className="h-6 w-6 text-green-400 mt-0.5 flex-shrink-0" /><span className="text-gray-300">{item}</span></li>
                      ))}
                  </ul>
                  <Link to="/signup" className="btn-primary bg-blue-500 hover:bg-blue-600 w-full text-lg">Start Freelancing</Link>
              </motion.div>
              {/* Employer Section */}
              <motion.div variants={fadeIn} className="bg-gray-800/50 backdrop-blur-sm p-8 rounded-xl shadow-lg border border-gray-700 hover:border-purple-500 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-6">
                      <div className="bg-purple-500/10 p-3 rounded-full"><Briefcase className="h-8 w-8 text-purple-400" /></div>
                      <h2 className="text-3xl font-bold text-white">For Employers</h2>
                  </div>
                  <p className="text-gray-400 text-lg mb-6">Post projects, find skilled talent, and manage deliverables efficiently.</p>
                  <ul className="space-y-3 mb-8">
                      {['Post detailed job listings with milestones', 'Review applications and proposals', 'Track project progress in real-time', 'Pay only when milestones are completed'].map((item) => (
                          <li key={item} className="flex items-start space-x-3"><CheckCircle className="h-6 w-6 text-green-400 mt-0.5 flex-shrink-0" /><span className="text-gray-300">{item}</span></li>
                      ))}
                  </ul>
                  <Link to="/signup" className="btn-primary bg-purple-500 hover:bg-purple-600 w-full text-lg">Post Your First Job</Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section className="py-20 ">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }} variants={fadeIn}>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Why Choose Our Platform?</h2>
              <p className="text-gray-400 text-lg max-w-3xl mx-auto">We provide the tools and security you need to succeed.</p>
            </motion.div>
            <motion.div className="grid md:grid-cols-3 gap-8" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.5 }}>
              {[
                { icon: TrendingUp, title: 'Milestone-Based Payments', text: 'Pay and get paid only when project milestones are completed and approved.' },
                { icon: Shield, title: 'Secure & Transparent', text: 'All transactions are secure with blockchain-based wallet integration.' },
                { icon: Award, title: 'Quality Talent', text: 'Connect with verified freelancers and companies with proven track records.' },
              ].map((feature, index) => (
                <motion.div key={index} variants={fadeIn} className="text-center p-6">
                  <div className="bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"><feature.icon className="h-8 w-8 text-blue-400" /></div>
                  <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.text}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="py-20 ">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg p-12 text-center text-white" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.8 }} variants={fadeIn}>
              <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">Join thousands of others building their future with us.</p>
              <Link to="/signup" className="btn-primary bg-white text-blue-600 hover:bg-gray-200 text-lg shadow-lg transform hover:-translate-y-1 transition-all duration-300">
                Create Your Free Account
              </Link>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;