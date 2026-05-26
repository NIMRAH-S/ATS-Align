import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FileText, Sparkles, Briefcase, TrendingUp, CheckCircle, ArrowRight } from 'lucide-react';
import TiltCard from '../components/TiltCard';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const horizontalSectionRef = useRef<HTMLDivElement>(null);
  const horizontalContainerRef = useRef<HTMLDivElement>(null);
  const { ref: statsRef, inView: statsInView } = useInView({ threshold: 0.2, triggerOnce: true });

  useEffect(() => {
    // Horizontal scroll pinning
    if (horizontalSectionRef.current && horizontalContainerRef.current) {
      const container = horizontalContainerRef.current;
      
      let scrollTween = gsap.to(container, {
        x: () => -(container.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: horizontalSectionRef.current,
          pin: true,
          scrub: 1,
          end: () => "+=" + container.scrollWidth
        }
      });

      return () => {
        scrollTween.kill();
        ScrollTrigger.getAll().forEach(t => t.kill());
      };
    }
  }, []);

  const heroStagger = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 15 } }
  };

  return (
    <div className="flex-1 w-full bg-transparent overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center p-4">
        <motion.div 
          className="max-w-7xl mx-auto text-center z-10"
          variants={heroStagger}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={item} className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border-white/20">
            <Sparkles size={16} className="text-[#3b82f6]" />
            <span className="text-sm font-medium text-gray-200">AI-Powered Career Toolkit</span>
          </motion.div>
          
          <motion.h1 variants={item} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Build Resumes That <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6]">Get You Hired</span>
          </motion.h1>
          
          <motion.p variants={item} className="text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto font-light">
            Craft ATS-friendly resumes with Google Gemini AI and track your interviews in one stunning interface.
          </motion.p>
          
          <motion.div variants={item} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="relative group overflow-hidden bg-[#3b82f6] hover:bg-[#2563eb] text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_40px_rgba(59,130,246,0.6)] flex items-center justify-center gap-2">
              <span className="relative z-10">Start Building Free</span>
              <ArrowRight size={20} className="relative z-10 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Horizontal Scroll Features */}
      <section ref={horizontalSectionRef} className="h-screen flex items-center overflow-hidden bg-[#0f172a] relative z-10 border-y border-white/5">
        <div className="absolute top-10 w-full text-center z-20">
          <h2 className="text-3xl font-bold text-gray-200">Everything you need</h2>
        </div>
        
        <div ref={horizontalContainerRef} className="flex gap-8 px-10 w-[300vw] lg:w-[200vw] items-center">
          {/* Feature 1 */}
          <TiltCard className="w-[80vw] lg:w-[40vw] h-[60vh] flex-shrink-0 p-8 flex flex-col justify-between">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-blue-900 flex items-center justify-center shadow-lg mb-6">
              <FileText size={32} className="text-white" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-4">Professional Resumes</h3>
              <p className="text-gray-400 text-lg leading-relaxed">
                Build clean, ATS-optimized resumes with our responsive builder. Real-time preview and instant PDF export without the formatting nightmare.
              </p>
            </div>
          </TiltCard>

          {/* Feature 2 */}
          <TiltCard className="w-[80vw] lg:w-[40vw] h-[60vh] flex-shrink-0 p-8 flex flex-col justify-between">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-purple-900 flex items-center justify-center shadow-lg mb-6">
              <Sparkles size={32} className="text-white" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-4">Gemini AI Coach</h3>
              <p className="text-gray-400 text-lg leading-relaxed">
                Stuck on what to write? Our contextual AI assistant rewrites your bullets to highlight impact and metrics, making you stand out.
              </p>
            </div>
          </TiltCard>

          {/* Feature 3 */}
          <TiltCard className="w-[80vw] lg:w-[40vw] h-[60vh] flex-shrink-0 p-8 flex flex-col justify-between">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#f59e0b] to-orange-900 flex items-center justify-center shadow-lg mb-6">
              <Briefcase size={32} className="text-white" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-4">Kanban Job Tracker</h3>
              <p className="text-gray-400 text-lg leading-relaxed">
                Never lose track of an application. Visual drag-and-drop board for Applied, Interviewing, and Offers.
              </p>
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-32 relative z-10 bg-[#0f172a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center"
          >
            <div className="text-5xl font-black text-[#3b82f6] mb-2 tracking-tighter">
              {statsInView ? <CountUp end={500} duration={2.5} suffix="+" /> : '0+'}
            </div>
            <div className="text-gray-400 font-medium">Templates Created</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center"
          >
            <div className="text-5xl font-black text-[#8b5cf6] mb-2 tracking-tighter">
              {statsInView ? <CountUp end={10} duration={2} suffix="k+" /> : '0k+'}
            </div>
            <div className="text-gray-400 font-medium">AI Rewrites</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="flex flex-col items-center"
          >
            <div className="text-5xl font-black text-[#f59e0b] mb-2 tracking-tighter">
              {statsInView ? <CountUp end={98} duration={2.5} suffix="%" /> : '0%'}
            </div>
            <div className="text-gray-400 font-medium">Interview Rate</div>
          </motion.div>
        </div>
      </section>

      {/* How it Works Timeline */}
      <section className="py-24 relative z-10 bg-[#0f172a] border-t border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-20">Your Path to <span className="text-[#3b82f6]">Hired</span></h2>
          
          <div className="space-y-24 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[#3b82f6] before:to-transparent">
            {/* Step 1 */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#0f172a] bg-[#3b82f6] shadow-[0_0_15px_#3b82f6] text-white font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                1
              </div>
              <TiltCard className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-6">
                <h3 className="text-xl font-bold mb-2">Build Your Foundation</h3>
                <p className="text-gray-400">Input your raw experience. Our modern builder handles the formatting so you can focus on content.</p>
              </TiltCard>
            </motion.div>
            
            {/* Step 2 */}
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#0f172a] bg-[#8b5cf6] shadow-[0_0_15px_#8b5cf6] text-white font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                2
              </div>
              <TiltCard className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-6">
                <h3 className="text-xl font-bold mb-2">Enhance with AI</h3>
                <p className="text-gray-400">Select any bullet point and let Gemini transform it into a high-impact, metrics-driven statement.</p>
              </TiltCard>
            </motion.div>

            {/* Step 3 */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#0f172a] bg-[#f59e0b] shadow-[0_0_15px_#f59e0b] text-white font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                3
              </div>
              <TiltCard className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-6">
                <h3 className="text-xl font-bold mb-2">Track & Succeed</h3>
                <p className="text-gray-400">Log applications, move them through stages, and keep notes on your upcoming interviews.</p>
              </TiltCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-white/10 bg-[#0f172a] relative z-10 text-center">
        <p className="text-gray-500">© {new Date().getFullYear()} ATS Align. Built for modern professionals.</p>
      </footer>
    </div>
  );
}
