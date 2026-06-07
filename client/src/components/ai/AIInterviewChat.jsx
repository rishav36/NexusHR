import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  IconButton,
  Avatar,
  Paper,
  CircularProgress,
  Tooltip
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import aiService from '../../services/aiService';
import toast from 'react-hot-toast';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const AIInterviewChat = ({ open, onClose, application }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  
  // Voice feature states
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (open && application) {
      if (application.aiChatHistory && application.aiChatHistory.length > 0) {
        setMessages(application.aiChatHistory);
      } else {
        startNewInterview();
      }
    } else {
      setMessages([]);
      stopSpeaking();
      if (isListening) stopListening();
    }
    // Cleanup on unmount
    return () => {
      stopSpeaking();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, [open, application]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join('');
        setInputMessage(transcript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    } else {
      toast.error('Voice recognition is not supported in this browser.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const speakText = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    
    // Cancel any ongoing speech before starting a new one
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    // Optional: tweak voice settings
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    // Try to find a good English voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha') || v.lang === 'en-US');
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const startNewInterview = async () => {
    try {
      setInitializing(true);
      const { data } = await aiService.startInterview(application._id);
      if (data.success) {
        setMessages(data.data.chatHistory);
        // Find the AI's first message and read it
        const lastMsg = data.data.chatHistory[data.data.chatHistory.length - 1];
        if (lastMsg && lastMsg.role === 'model') {
          speakText(lastMsg.content);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start AI interview');
      onClose();
    } finally {
      setInitializing(false);
    }
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (isListening) stopListening();
    if (!inputMessage.trim() || loading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    stopSpeaking(); // Stop AI if it was still talking
    
    // Optimistic update
    const newMessages = [...messages, { role: 'user', content: userMessage, timestamp: new Date() }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const { data } = await aiService.respondToInterview(application._id, userMessage);
      if (data.success) {
        setMessages(data.data.chatHistory);
        // Read the AI's response
        const lastMsg = data.data.chatHistory[data.data.chatHistory.length - 1];
        if (lastMsg && lastMsg.role === 'model') {
          speakText(lastMsg.content);
        }
      }
    } catch (error) {
      toast.error('Failed to send message');
      // Revert optimistic update
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    try {
      setLoading(true);
      const { data } = await aiService.evaluateInterview(application._id);
      if (data.success) {
        toast.success('Interview evaluated successfully!');
        onClose(true); // pass true to indicate it was evaluated so parent can refresh
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to evaluate interview');
    } finally {
      setLoading(false);
    }
  };

  if (!application) return null;

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, height: '80vh', display: 'flex', flexDirection: 'column' } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'rgba(99, 102, 241, 0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}><SmartToyIcon /></Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" lineHeight={1.2}>
              AI Interview Simulation
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Interviewing: {application.candidateName}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title={voiceEnabled ? "Mute AI Voice" : "Enable AI Voice"}>
            <IconButton onClick={() => {
              setVoiceEnabled(!voiceEnabled);
              if (voiceEnabled) stopSpeaking();
            }} sx={{ color: voiceEnabled ? 'primary.main' : 'text.secondary' }}>
              {voiceEnabled ? <VolumeUpIcon /> : <VolumeOffIcon />}
            </IconButton>
          </Tooltip>
          <IconButton onClick={() => onClose(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2, bgcolor: 'background.default' }}>
        {initializing ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', flexDirection: 'column', gap: 2 }}>
            <CircularProgress size={40} />
            <Typography color="text.secondary">AI is preparing the interview...</Typography>
          </Box>
        ) : (
          messages.map((msg, idx) => (
            <Box
              key={idx}
              sx={{
                display: 'flex',
                gap: 1.5,
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
              }}
            >
              <Avatar sx={{ 
                width: 32, height: 32, 
                bgcolor: msg.role === 'user' ? 'secondary.main' : 'primary.main' 
              }}>
                {msg.role === 'user' ? <PersonIcon fontSize="small" /> : <SmartToyIcon fontSize="small" />}
              </Avatar>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: msg.role === 'user' ? 'secondary.dark' : 'rgba(255,255,255,0.05)',
                  border: '1px solid',
                  borderColor: msg.role === 'user' ? 'secondary.main' : 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  borderTopRightRadius: msg.role === 'user' ? 4 : 16,
                  borderTopLeftRadius: msg.role === 'model' ? 4 : 16,
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {msg.content}
                </Typography>
              </Paper>
            </Box>
          ))
        )}
        {loading && !initializing && (
          <Box sx={{ display: 'flex', gap: 1.5, alignSelf: 'flex-start', maxWidth: '80%' }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
              <SmartToyIcon fontSize="small" />
            </Avatar>
            <Paper elevation={0} sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)' }}>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.secondary', animation: 'pulse 1s infinite' }} />
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.secondary', animation: 'pulse 1s infinite 0.2s' }} />
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.secondary', animation: 'pulse 1s infinite 0.4s' }} />
              </Box>
            </Paper>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </DialogContent>

      <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Tooltip title={isListening ? "Stop Recording" : "Use Voice Input"}>
            <IconButton 
              onClick={toggleListening}
              color={isListening ? "error" : "default"}
              sx={{ 
                bgcolor: isListening ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
                animation: isListening ? 'pulse 1.5s infinite' : 'none'
              }}
            >
              {isListening ? <MicOffIcon /> : <MicIcon />}
            </IconButton>
          </Tooltip>
          <TextField
            fullWidth
            size="small"
            placeholder={isListening ? "Listening..." : (messages.length > 8 ? "Consider concluding the interview..." : "Type or speak your response...")}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={loading || initializing}
            sx={{
              '& .MuiOutlinedInput-root': { borderRadius: 3 }
            }}
          />
          <IconButton 
            type="submit" 
            color="primary" 
            disabled={!inputMessage.trim() || loading || initializing}
            sx={{ bgcolor: 'rgba(99, 102, 241, 0.1)', '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.2)' } }}
          >
            <SendIcon />
          </IconButton>
        </form>
        {messages.length > 4 && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
            <Button 
              variant="outlined" 
              color="success" 
              onClick={handleEvaluate}
              disabled={loading}
              size="small"
              sx={{ borderRadius: 2 }}
            >
              Evaluate Interview Transcript
            </Button>
          </Box>
        )}
      </Box>
    </Dialog>
  );
};

export default AIInterviewChat;
