
import React, { useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { toast } from "@/components/ui/use-toast";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

const FeedbackForm: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !phone.trim() || !feedback.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in all the fields",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    // In a real application, this would send an email using a backend service
    // For demonstration purposes, we'll simulate a successful submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "Feedback submitted!",
        description: "Thank you for your feedback. We will get back to you soon.",
      });
      
      // Reset form
      setName('');
      setPhone('');
      setFeedback('');
      
      console.log(`Feedback email would be sent to shinestone141@gmail.com with:
      Name: ${name}
      Phone: ${phone}
      Feedback: ${feedback}`);
    }, 1500);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="search-container bg-gradient-to-r from-blue-50 to-cyan-50 animate-fade-in rounded-2xl shadow-lg border border-blue-100 p-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-bus-primary to-bus-accent rounded-full text-white mb-4 transform transition-all duration-500 hover:scale-110 animate-pulse-gentle">
            <MessageSquare className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent">
            We Value Your Feedback
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Your suggestions help us improve our service. Let us know how we can make your journey better.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg"
                placeholder="Enter your full name"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg"
                placeholder="Enter your phone number"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="feedback" className="block text-sm font-medium text-gray-700">
              Your Feedback
            </label>
            <Textarea
              id="feedback"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={6}
              className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg resize-none"
              placeholder="Share your experience, suggestions, or report any issues..."
            />
          </div>
          
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gradient-to-r from-bus-primary to-bus-accent text-white font-medium py-3 px-8 rounded-full transition-all duration-300 hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none transform hover:-translate-y-1"
            >
              <Send className="h-5 w-5" />
              {isSubmitting ? 'Sending...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;
