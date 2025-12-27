import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { BookOpen, FileText, LogOut, Upload, Sparkles } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TeacherDashboard = ({ user, onLogout }) => {
  const [lectures, setLectures] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [newLecture, setNewLecture] = useState({
    title: "",
    description: "",
    transcript: "",
    language: "english"
  });
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadLanguage, setUploadLanguage] = useState("english");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchLectures();
    fetchDocuments();
  }, []);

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

  const handleCreateLecture = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        `${API}/lectures`,
        newLecture,
        { headers }
      );
      toast.success("Lecture created successfully!");
      setNewLecture({ title: "", description: "", transcript: "", language: "english" });
      fetchLectures();
    } catch (error) {
      toast.error("Failed to create lecture");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      toast.error("Please select a file");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("title", uploadTitle);
    formData.append("language", uploadLanguage);

    try {
      await axios.post(
        `${API}/documents/upload`,
        formData,
        { headers }
      );
      toast.success("Document uploaded successfully!");
      setUploadFile(null);
      setUploadTitle("");
      setUploadLanguage("english");
      fetchDocuments();
    } catch (error) {
      toast.error("Failed to upload document");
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
            <h1 className="text-2xl font-bold text-gray-900">Spark Byte Alpha - Teacher</h1>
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
        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Dialog>
            <DialogTrigger asChild>
              <Card className="p-6 bg-white/80 backdrop-blur-sm hover:shadow-lg cursor-pointer transition-all">
                <div className="flex items-center">
                  <BookOpen className="w-10 h-10 text-indigo-600 mr-4" />
                  <div>
                    <h3 className="text-xl font-semibold">Create Lecture</h3>
                    <p className="text-gray-600">Add a new lecture with transcript</p>
                  </div>
                </div>
              </Card>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Lecture</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateLecture} className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    data-testid="lecture-title-input"
                    value={newLecture.title}
                    onChange={(e) => setNewLecture({ ...newLecture, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    data-testid="lecture-description-input"
                    value={newLecture.description}
                    onChange={(e) => setNewLecture({ ...newLecture, description: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Transcript</Label>
                  <Textarea
                    data-testid="lecture-transcript-input"
                    value={newLecture.transcript}
                    onChange={(e) => setNewLecture({ ...newLecture, transcript: e.target.value })}
                    className="min-h-[200px]"
                    required
                  />
                </div>
                <div>
                  <Label>Language</Label>
                  <Select
                    value={newLecture.language}
                    onValueChange={(value) => setNewLecture({ ...newLecture, language: value })}
                  >
                    <SelectTrigger data-testid="lecture-language-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="hindi">हिंदी (Hindi)</SelectItem>
                      <SelectItem value="bengali">বাংলা (Bengali)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  data-testid="create-lecture-btn"
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                  disabled={loading}
                >
                  Create Lecture
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Card className="p-6 bg-white/80 backdrop-blur-sm hover:shadow-lg cursor-pointer transition-all">
                <div className="flex items-center">
                  <FileText className="w-10 h-10 text-indigo-600 mr-4" />
                  <div>
                    <h3 className="text-xl font-semibold">Upload Document</h3>
                    <p className="text-gray-600">Upload PDF or text files</p>
                  </div>
                </div>
              </Card>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Document</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUploadDocument} className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input
                    data-testid="doc-title-input"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>File (PDF or Text)</Label>
                  <Input
                    data-testid="doc-file-input"
                    type="file"
                    accept=".pdf,.txt"
                    onChange={(e) => setUploadFile(e.target.files[0])}
                    required
                  />
                </div>
                <div>
                  <Label>Language</Label>
                  <Select
                    value={uploadLanguage}
                    onValueChange={setUploadLanguage}
                  >
                    <SelectTrigger data-testid="doc-language-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="hindi">हिंदी (Hindi)</SelectItem>
                      <SelectItem value="bengali">বাংলা (Bengali)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  data-testid="upload-doc-btn"
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                  disabled={loading}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 bg-white/80 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-indigo-600">{lectures.length}</h3>
            <p className="text-gray-600">Total Lectures Created</p>
          </Card>
          <Card className="p-6 bg-white/80 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-indigo-600">{documents.length}</h3>
            <p className="text-gray-600">Documents Uploaded</p>
          </Card>
        </div>

        {/* Recent Content */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-4">Recent Lectures</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lectures.slice(0, 6).map((lecture) => (
                <Card key={lecture.id} className="p-4 bg-white/80 backdrop-blur-sm">
                  <h4 className="font-semibold mb-1">{lecture.title}</h4>
                  <p className="text-sm text-gray-600">{lecture.description}</p>
                  <p className="text-xs text-gray-500 mt-2">Language: {lecture.language}</p>
                </Card>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Recent Documents</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.slice(0, 6).map((doc) => (
                <Card key={doc.id} className="p-4 bg-white/80 backdrop-blur-sm">
                  <h4 className="font-semibold mb-1">{doc.title}</h4>
                  <p className="text-xs text-gray-500">Language: {doc.language}</p>
                  {doc.summary && (
                    <p className="text-xs text-green-600 mt-1">✓ Summarized</p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
