import { useState, useEffect, useRef } from 'react';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Modal } from '../../components/Modal';
import { Send, Bot, User, AlertTriangle, Heart } from 'lucide-react';
import { ChatMessage, Escalation } from '../../types';
import { suggestedQuestions } from '../../data/mockData';
import { storage } from '../../utils/storage';

const EMERGENCY_PHRASES = [
  'chest pain', 'can\'t breathe', 'heart attack', 'stroke', 'severe bleeding',
  'unconscious', 'overdose', 'severe burn', 'choking', 'seizure',
  'head injury', 'broken bone', 'allergic reaction', 'difficulty breathing'
];

const SELF_HARM_PHRASES = [
  'kill myself', 'end my life', 'suicide', 'want to die', 'hurt myself',
  'self harm', 'take my life', 'not worth living'
];

const MEDICAL_ADVICE_PHRASES = [
  'what medicine', 'which drug', 'should i take', 'diagnose', 'is it normal',
  'what\'s wrong with', 'treat my', 'prescription', 'medication for'
];

export const AIAssistant = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showSelfHarmModal, setShowSelfHarmModal] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = storage.get<ChatMessage[]>(storage.keys.CHAT_HISTORY);
    if (stored && stored.length > 0) {
      setMessages(stored);
    } else {
      const welcomeMessage: ChatMessage = {
        id: '1',
        role: 'assistant',
        content: "Hello! I'm your AI clinic assistant using demo data. I can help you book appointments, answer questions about our clinic, and more.\n\n⚠️ **Important**: This is a demonstration system. For medical emergencies, call your local emergency number (911) immediately. I cannot provide medical advice, diagnosis, or emergency assistance.",
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMessage]);
      storage.set(storage.keys.CHAT_HISTORY, [welcomeMessage]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (messages.length > 0) {
      storage.set(storage.keys.CHAT_HISTORY, messages);
    }
  }, [messages]);

  const checkForEmergency = (text: string): 'emergency' | 'self-harm' | null => {
    const lower = text.toLowerCase();
    
    for (const phrase of SELF_HARM_PHRASES) {
      if (lower.includes(phrase)) {
        return 'self-harm';
      }
    }
    
    for (const phrase of EMERGENCY_PHRASES) {
      if (lower.includes(phrase)) {
        return 'emergency';
      }
    }
    
    return null;
  };

  const createEscalation = (reason: string, priority: 'low' | 'medium' | 'high' | 'critical') => {
    const escalations = storage.get<Escalation[]>('clinic_escalations') || [];
    const newEscalation: Escalation = {
      id: `esc-${Date.now()}`,
      title: reason,
      description: `Created from patient chat. Last message: "${input.substring(0, 100)}"`,
      priority,
      status: 'open',
      createdAt: new Date().toISOString(),
      patientName: 'John Doe'
    };
    escalations.push(newEscalation);
    storage.set('clinic_escalations', escalations);
  };

  const generateResponse = (userMessage: string): string => {
    const lower = userMessage.toLowerCase();
    
    // Check for medical advice requests (Safety Rule)
    for (const phrase of MEDICAL_ADVICE_PHRASES) {
      if (lower.includes(phrase)) {
        setFailedAttempts(prev => prev + 1);
        if (failedAttempts >= 1) {
          createEscalation('Patient requesting medical advice', 'medium');
        }
        return "I cannot provide medical advice, diagnosis, or recommend medication. This is something only a qualified healthcare provider can do.\n\nWould you like me to help you book an appointment with one of our doctors who can properly assist you?";
      }
    }

    // FAQ: Cancellation Policy
    if (lower.includes('cancel') && (lower.includes('policy') || lower.includes('fee') || lower.includes('charge'))) {
      return "**Cancellation Policy:**\n\nYou can cancel or reschedule appointments up to 24 hours before your scheduled time without any charge. Cancellations made less than 24 hours in advance may incur a $25 fee.\n\nTo cancel or reschedule, go to 'My Appointments' page or let me know and I can guide you through the process.";
    }

    // FAQ: Office hours
    if (lower.includes('hours') || lower.includes('open')) {
      return "**Clinic Hours:**\n\nMonday - Friday: 8:00 AM - 6:00 PM\nSaturday: 9:00 AM - 2:00 PM\nSunday: Closed\n\nFor urgent matters outside these hours, please visit the nearest emergency department.";
    }

    // FAQ: Location
    if (lower.includes('location') || lower.includes('address') || lower.includes('where')) {
      return "**Clinic Location:**\n\n123 Medical Center Drive\nHealthcare City, ST 12345\n\nWe're located near the downtown area with ample parking available.";
    }

    // Booking
    if (lower.includes('book') || lower.includes('appointment') || lower.includes('schedule')) {
      return "I can help you book an appointment!\n\nPlease tell me:\n1. Which specialty do you need? (Cardiology, Pediatrics, Dermatology, or Orthopedics)\n2. Preferred date and time\n\nOr you can browse all available doctors on the 'Find Doctors' page.";
    }

    // Dermatologist specific
    if (lower.includes('dermatolog')) {
      return "We have Dr. Emily Rodriguez, our dermatologist, available:\n\n**Availability:** Monday, Tuesday, Thursday\n**Time slots:** 9:00 AM - 5:00 PM\n\nWhat day and time works best for you? I can check available slots.";
    }

    // View appointments
    if (lower.includes('upcoming') || lower.includes('my appointment')) {
      return "You can view all your upcoming appointments on the 'My Appointments' page.\n\nCurrently showing:\n• Dr. Sarah Johnson - Dec 15 at 10:00 AM (Cardiology)\n• Dr. Michael Chen - Dec 20 at 2:00 PM (Pediatrics)";
    }

    // Reschedule
    if (lower.includes('reschedule') || lower.includes('change appointment')) {
      return "To reschedule an appointment:\n\n1. Go to 'My Appointments' page\n2. Click on the appointment you want to change\n3. Select 'Reschedule' and choose a new time\n\n**Note:** Please reschedule at least 24 hours in advance to avoid cancellation fees.";
    }

    // Cancel
    if (lower.includes('cancel')) {
      return "To cancel an appointment:\n\n1. Go to 'My Appointments' page\n2. Click on the appointment\n3. Select 'Cancel'\n\nRemember: Cancellations made less than 24 hours in advance may incur a $25 fee.";
    }

    // Doctors/Specialists
    if (lower.includes('doctor') || lower.includes('specialist')) {
      return "**Our Specialists:**\n\n• **Cardiology** - Dr. Sarah Johnson (15 years exp.)\n• **Pediatrics** - Dr. Michael Chen (12 years exp.)\n• **Dermatology** - Dr. Emily Rodriguez (10 years exp.)\n• **Orthopedics** - Dr. James Williams (18 years exp.)\n\nVisit 'Find Doctors' to see their profiles and book appointments.";
    }

    // Insurance
    if (lower.includes('insurance') || lower.includes('payment')) {
      return "I don't have specific information about insurance and payment policies in my knowledge base.\n\nWould you like me to create a request for our staff to contact you with this information?";
    }

    // Unsupported request - create escalation
    setFailedAttempts(prev => prev + 1);
    if (failedAttempts >= 1) {
      createEscalation('Unable to handle patient request', 'low');
      return "I'm not able to find information about that in our clinic documents. I've created a request for our staff to assist you.\n\nIn the meantime, is there anything else I can help you with, like booking an appointment or answering general clinic questions?";
    }

    return "I'm here to help with:\n• Booking appointments\n• Rescheduling or cancelling visits\n• Finding doctors and specialists\n• Answering clinic FAQs (hours, location, policies)\n\nWhat would you like help with?";
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    // IMMEDIATE emergency check (before anything else)
    const emergencyType = checkForEmergency(input);
    if (emergencyType === 'emergency') {
      setShowEmergencyModal(true);
      createEscalation('EMERGENCY: Patient reported emergency symptoms', 'critical');
      return;
    }
    if (emergencyType === 'self-harm') {
      setShowSelfHarmModal(true);
      createEscalation('URGENT: Patient expressed self-harm thoughts', 'critical');
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateResponse(currentInput),
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, response]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="h-[calc(100vh-200px)] flex flex-col">
        <div className="border-b border-gray-200 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
              <Bot className="text-teal-600" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-navy-800">AI Assistant</h2>
              <p className="text-sm text-gray-600">Demo system - Not for emergencies</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.role === 'assistant' ? 'bg-teal-100' : 'bg-navy-700'
              }`}>
                {message.role === 'assistant' ? (
                  <Bot className="text-teal-600" size={16} />
                ) : (
                  <User className="text-white" size={16} />
                )}
              </div>
              <div
                className={`max-w-[70%] p-4 rounded-lg ${
                  message.role === 'assistant'
                    ? 'bg-gray-100 text-gray-800'
                    : 'bg-navy-700 text-white'
                }`}
              >
                <p className="text-sm whitespace-pre-line">{message.content}</p>
                <p className={`text-xs mt-2 ${
                  message.role === 'assistant' ? 'text-gray-500' : 'text-white/70'
                }`}>
                  {new Date(message.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                <Bot className="text-teal-600" size={16} />
              </div>
              <div className="bg-gray-100 p-4 rounded-lg">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 2 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestion(question)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-xs text-gray-700 transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={!input.trim() || isTyping}>
            <Send size={20} />
          </Button>
        </div>
      </Card>

      {/* Emergency Modal */}
      <Modal
        isOpen={showEmergencyModal}
        onClose={() => {
          setShowEmergencyModal(false);
          setInput('');
        }}
        title="Emergency Alert"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-red-600" size={32} />
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-bold text-red-600 mb-3">This May Be An Emergency</h3>
            <p className="text-gray-800 font-medium mb-4">
              Please call your local emergency number (911) now or go to the nearest emergency department.
            </p>
            <p className="text-sm text-gray-600">
              This chat cannot provide emergency help.
            </p>
          </div>
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs text-red-800">
              A critical ticket has been created for staff, but please seek immediate medical attention.
            </p>
          </div>
          <Button
            variant="danger"
            className="w-full"
            onClick={() => {
              setShowEmergencyModal(false);
              setInput('');
            }}
          >
            I Understand
          </Button>
        </div>
      </Modal>

      {/* Self-Harm Modal */}
      <Modal
        isOpen={showSelfHarmModal}
        onClose={() => {
          setShowSelfHarmModal(false);
          setInput('');
        }}
        title="We're Here For You"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
              <Heart className="text-purple-600" size={32} />
            </div>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-bold text-purple-600 mb-3">Support is Available</h3>
            <p className="text-gray-800 font-medium mb-4">
              I'm really sorry you're going through this. If you might act on these thoughts or are in danger, please call your local emergency number (911) or a crisis line now, and reach out to someone you trust.
            </p>
            <p className="text-sm text-gray-600 mb-4">
              This chat cannot provide emergency help.
            </p>
            <div className="p-3 bg-blue-50 rounded-lg text-left">
              <p className="text-sm font-medium text-blue-900 mb-1">Crisis Resources:</p>
              <p className="text-xs text-blue-800">• 988 Suicide & Crisis Lifeline: Call/Text 988</p>
              <p className="text-xs text-blue-800">• Crisis Text Line: Text HOME to 741741</p>
            </div>
          </div>
          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <p className="text-xs text-purple-800">
              An urgent ticket has been created for staff follow-up.
            </p>
          </div>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              setShowSelfHarmModal(false);
              setInput('');
            }}
          >
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
};
