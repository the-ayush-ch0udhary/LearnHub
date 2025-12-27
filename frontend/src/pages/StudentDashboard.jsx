import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { BookOpen, MessageSquare, FileText, Mic, LogOut, Send, Sparkles } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StudentDashboard = ({ user, onLogout }) => {
  const [lectures, setLectures] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [recognition, setRecognition] = useState(null);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchLectures();
    fetchDocuments();
    fetchChatHistory();
    initSpeechRecognition();
  }, []);

  const initSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = user.language === 'hindi' ? 'hi-IN' : user.language === 'bengali' ? 'bn-IN' : 'en-US';
      
      rec.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcriptPiece + ' ';
          } else {
            interimTranscript += transcriptPiece;
          }
        }
        
        setTranscript(prev => prev + finalTranscript);
      };
      
      rec.onerror = (event) => {
        toast.error('Speech recognition error: ' + event.error);
        setIsRecording(false);
      };
      
      setRecognition(rec);
    } else {
      toast.error('Speech recognition not supported in this browser');
    }
  };

  const toggleRecording = () => {
    if (!recognition) {
      toast.error('Speech recognition not available');
      return;
    }
    
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      recognition.start();
      setIsRecording(true);
    }
  };

  const fetchLectures = async () => {
    try {
      const response = await axios.get(`${API}/lectures`);
      setLectures(response.data);
    } catch (error) {
      toast.error("Failed to fetch lectures");
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await axios.get(`${API}/documents`);
      setDocuments(response.data);
    } catch (error) {
      toast.error("Failed to fetch documents");
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${API}/ai/chat/history`, { headers });
      setChatHistory(response.data);
    } catch (error) {
      console.error("Failed to fetch chat history");
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    setLoading(true);
    const userMsg = chatMessage;
    setChatMessage("");

    try {
      const response = await axios.post(
        `${API}/ai/chat`,
        { message: userMsg, language: user.language },
        { headers }
      );
      
      setChatHistory(prev => [{
        id: Date.now().toString(),
        message: userMsg,
        response: response.data.response,
        created_at: new Date().toISOString()
      }, ...prev]);
      
      toast.success("Response received!");
    } catch (error) {
      toast.error("Chat failed");
    } finally {
      setLoading(false);
    }
  };

  const summarizeDocument = async (docId) => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${API}/ai/summarize-document/${docId}?language=${user.language}`,
        {},
        { headers }
      );
      toast.success("Summary generated!");
      fetchDocuments();
    } catch (error) {
      toast.error("Summarization failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Sparkles className="w-8 h-8 text-indigo-600 mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">Spark Byte Alpha</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Welcome, {user.name}</span>
            <Button data-testid="logout-btn" variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="lectures" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger data-testid="tab-lectures" value="lectures">
              <BookOpen className="w-4 h-4 mr-2" />
              Lectures
            </TabsTrigger>
            <TabsTrigger data-testid="tab-documents" value="documents">
              <FileText className="w-4 h-4 mr-2" />
              Documents
            </TabsTrigger>
            <TabsTrigger data-testid="tab-speech" value="speech">
              <Mic className="w-4 h-4 mr-2" />
              Speech-to-Text
            </TabsTrigger>
            <TabsTrigger data-testid="tab-tutor" value="tutor">
              <MessageSquare className="w-4 h-4 mr-2" />
              AI Tutor
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lectures">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lectures.map((lecture) => (
                <Card key={lecture.id} data-testid={`lecture-${lecture.id}`} className="p-6 bg-white/80 backdrop-blur-sm">
                  <h3 className="text-xl font-semibold mb-2">{lecture.title}</h3>
                  <p className="text-gray-600 mb-4">{lecture.description}</p>
                  <p className="text-sm text-gray-500 mb-2">Language: {lecture.language}</p>
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-700">{lecture.transcript.substring(0, 200)}...</p>
                  </div>
                </Card>
              ))}
              {lectures.length === 0 && (
                <p className="text-gray-500 col-span-full text-center py-8">No lectures available yet.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="documents">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {documents.map((doc) => (
                <Card key={doc.id} data-testid={`document-${doc.id}`} className="p-6 bg-white/80 backdrop-blur-sm">
                  <h3 className="text-xl font-semibold mb-4">{doc.title}</h3>
                  {doc.summary ? (
                    <div className="bg-green-50 p-4 rounded-lg mb-4">
                      <h4 className="font-semibold text-green-800 mb-2">Summary:</h4>
                      <p className="text-gray-700">{doc.summary}</p>
                    </div>
                  ) : (
                    <Button 
                      data-testid={`summarize-btn-${doc.id}`}
                      onClick={() => summarizeDocument(doc.id)}
                      disabled={loading}
                      className="bg-indigo-600 hover:bg-indigo-700 mb-4"
                    >
                      Generate Summary
                    </Button>
                  )}
                  <p className="text-sm text-gray-500">Language: {doc.language}</p>
                </Card>
              ))}
              {documents.length === 0 && (
                <p className="text-gray-500 col-span-full text-center py-8">No documents available yet.</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="speech">
            <Card className="p-8 bg-white/80 backdrop-blur-sm max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold mb-6">Speech-to-Text Converter</h2>
              <div className="text-center mb-6">
                <Button
                  data-testid="record-btn"
                  onClick={toggleRecording}
                  size="lg"
                  className={`${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'} px-8 py-6 rounded-full`}
                >
                  <Mic className="w-6 h-6 mr-2" />
                  {isRecording ? 'Stop Recording' : 'Start Recording'}
                </Button>
              </div>
              {transcript && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-2">Transcript:</h3>
                  <Textarea
                    data-testid="transcript-text"
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    className="min-h-[300px] bg-gray-50"
                  />
                  <div className="flex gap-2 mt-4">
                    <Button
                      data-testid="clear-transcript-btn"
                      onClick={() => setTranscript("")}
                      variant="outline"
                    >
                      Clear
                    </Button>
                    <Button
                      data-testid="copy-transcript-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(transcript);
                        toast.success("Copied to clipboard!");
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700"
                    >
                      Copy
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="tutor">
            <div className="max-w-4xl mx-auto">
              <Card className="p-6 bg-white/80 backdrop-blur-sm">
                <h2 className="text-2xl font-bold mb-6">AI Tutor - Ask me anything!</h2>
                
                <ScrollArea className="h-[400px] mb-4 p-4 bg-gray-50 rounded-lg">
                  {chatHistory.map((chat) => (
                    <div key={chat.id} className="mb-6">
                      <div className="bg-indigo-100 p-3 rounded-lg mb-2">
                        <p className="font-semibold text-indigo-800">You:</p>
                        <p className="text-gray-800">{chat.message}</p>
                      </div>
                      <div className="bg-green-100 p-3 rounded-lg">
                        <p className="font-semibold text-green-800">AI Tutor:</p>
                        <p className="text-gray-800">{chat.response}</p>
                      </div>
                    </div>
                  ))}
                  {chatHistory.length === 0 && (
                    <p className="text-gray-500 text-center py-8">Start a conversation with your AI tutor!</p>
                  )}
                </ScrollArea>

                <form onSubmit={handleChat} className="flex gap-2">
                  <Input
                    data-testid="chat-input"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="Ask a question..."
                    disabled={loading}
                    className="flex-1"
                  />
                  <Button 
                    data-testid="send-chat-btn"
                    type="submit" 
                    disabled={loading}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default StudentDashboard;
