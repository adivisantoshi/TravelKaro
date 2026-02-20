import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./Chatbot.css";
import { IoChatbubbleEllipsesOutline, IoClose, IoExpand } from "react-icons/io5";

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const chatWindowRef = useRef(null); // Ref for auto-scrolling

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);

    setIsTyping(true);

    try {
      const response = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
        {
          contents: [{ parts: [{ text: input }] }],
        },
        {
          headers: { "Content-Type": "application/json" },
          params: { key: import.meta.env.VITE_GEMINI_API_KEY },
        }
      );

      const botMessage = {
        text:
          response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "I'm here to help you!",
        sender: "bot",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("API Error:", error.response?.data || error.message);
      const errorMessage = {
        text: "Oops! Something went wrong. Please try again.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, errorMessage]);
    }

    setIsTyping(false);
    setInput("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when messages are updated
  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <>
      {/* Floating Chat Button */}
      <div className="chat-button" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <IoClose size={30} /> : <IoChatbubbleEllipsesOutline size={30} />}
      </div>

      {/* Chat Popup */}
      {isOpen && (
        <div className={`chat-popup ${isFullScreen ? "fullscreen" : ""}`}>
          <div className="chat-header">
            <span>💬 Travel Assistant</span>
            <div className="header-icons">
              <IoExpand
                size={24}
                className="fullscreen-icon"
                onClick={() => setIsFullScreen(!isFullScreen)}
              />
              <IoClose
                size={24}
                className="close-icon"
                onClick={() => setIsOpen(false)}
              />
            </div>
          </div>

          <div className="chat-container">
            <div className="chat-window" ref={chatWindowRef}>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={msg.sender === "user" ? "user-msg" : "bot-msg"}
                >
                  {msg.text}
                </div>
              ))}

              {/* Typing Dots Animation */}
              {isTyping && (
                <div className="bot-msg typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}
            </div>

            <div className="chat-input">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me anything..."
              />
              <button
                onClick={handleSendMessage}
                className={`send-button ${isTyping ? "disabled" : ""}`}
              >
                {isTyping ? "..." : "Send"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
