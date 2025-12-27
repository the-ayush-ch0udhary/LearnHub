import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, MessageSquare, FileText, Globe, Mic, Sparkles } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Mic className="w-8 h-8" />,
      title: "Speech-to-Text",
      description: "Convert lectures into notes automatically"
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: "AI Summarization",
      description: "Simplify PDFs and textbooks instantly"
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "24×7 AI Tutor",
      description: "Get answers to your queries anytime"
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Multilingual Support",
      description: "Learn in Hindi, Bengali, or English"
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Offline Ready",
      description: "Access content without internet"
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Simple & Fast",
      description: "Optimized for low-end devices"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Sparkles className="w-12 h-12 text-indigo-600 mr-3" />
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900">
              Spark Byte Alpha
            </h1>
          </div>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Empowering rural education with AI-powered learning tools. Learn anytime, anywhere, in your language.
          </p>
          <Button 
            data-testid="get-started-btn"
            onClick={() => navigate("/auth")} 
            size="lg" 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            Get Started
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              data-testid={`feature-card-${index}`}
              className="p-6 bg-white/80 backdrop-blur-sm border border-gray-200 hover:shadow-lg transition-all hover:-translate-y-1"
            >
              <div className="text-indigo-600 mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center bg-white/60 backdrop-blur-sm rounded-3xl p-12 border border-gray-200">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
            Join thousands of students and teachers using Spark Byte Alpha for remote education.
          </p>
          <Button 
            data-testid="cta-join-btn"
            onClick={() => navigate("/auth")} 
            size="lg" 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full shadow-md hover:shadow-lg transition-all"
          >
            Join Now - It's Free
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
