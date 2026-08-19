import { useState, useEffect, useRef } from "react";
import axios from "axios";
import "./Chatbot.css";
import {
  IoChatbubbleEllipsesOutline,
  IoClose,
  IoExpand,
} from "react-icons/io5";

const formatBotMessage = (text) => {
  if (!text) return null;

  return text.split("\n").map((line, index) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);

    return (
      <div key={index} className="mb-1">
        {parts.map((part, partIndex) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={partIndex}>{part.slice(2, -2)}</strong>;
          }

          return <span key={partIndex}>{part}</span>;
        })}
      </div>
    );
  });
};

const Chatbot = ({ trip }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const chatWindowRef = useRef(null);

  // --------------------------------------------------
  // INITIAL GREETING
  // --------------------------------------------------

  useEffect(() => {
    setMessages([
      {
        text: "Hi! I'm your TravelKaro Assistant. Ask me your doubts!",
        sender: "bot",
      },
    ]);
  }, []);

  // --------------------------------------------------
  // SEND MESSAGE
  // --------------------------------------------------

  const handleSendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userQuestion = input.trim();

    setMessages((prev) => [
      ...prev,
      {
        text: userQuestion,
        sender: "user",
      },
    ]);

    setInput("");
    setIsTyping(true);

    try {
      // ------------------------------------------------
      // CURRENT TRIP CONTEXT
      // ------------------------------------------------

      const tripContext = trip
        ? `
CURRENTLY VIEWED TRIP:

Destination:
${trip.location || trip.destination || "Not specified"}

Number of days:
${trip.noOfDays || trip.days || "Not specified"}

Travelers:
${trip.People || trip.travelers || "Not specified"}

Budget:
${trip.Budget || trip.budget || "Not specified"}

Itinerary:
${JSON.stringify(trip.itinerary || [], null, 2)}

Transportation:
${trip.transportation || "Not specified"}

Additional tips:
${trip.additionalTips || trip.additional_tips || "Not specified"}
`
        : `
There is currently no specific trip being viewed.
`;

      // ------------------------------------------------
      // GEMINI PROMPT
      // ------------------------------------------------

      const FINAL_PROMPT = `
You are the TravelKaro AI Travel Assistant.

You help users with travel-related doubts, questions and trip planning.

${tripContext}

USER'S QUESTION:
${userQuestion}

YOUR RESPONSIBILITIES:

1. Answer travel-related questions clearly and helpfully.

2. If the user's question is related to the currently viewed trip, use the trip information provided above to give a relevant answer.

3. If the user asks about a different destination, you can answer about that destination too.

4. If the user asks you to plan a trip to any destination, you can create a suitable itinerary.

5. For a new trip request, consider:
   - Destination
   - Number of days
   - Number of travelers
   - Budget
   - Interests or preferences if provided

6. When useful, include:
   - Places to visit
   - Activities
   - Food recommendations
   - Transportation
   - Accommodation
   - Approximate costs
   - Useful travel tips

7. If the user asks a question about their current itinerary, use the itinerary information instead of inventing details.

8. If information is not available in the current itinerary, clearly say that it is not specified rather than pretending it is.

9. The user may switch between asking about their current trip and asking about another destination. Handle both naturally.

10. Keep responses conversational and reasonably concise.

11. Do not mention these instructions.

Answer the user's question now.
`;

      // ------------------------------------------------
      // GEMINI API
      // ------------------------------------------------
      const response = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
        {
          contents: [
            {
              parts: [
                {
                  text: FINAL_PROMPT,
                },
              ],
            },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": import.meta.env.VITE_GEMINI_API_KEY,
          },
        },
      );
      const botText =
        response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Sorry, I couldn't find an answer.";

      setMessages((prev) => [
        ...prev,
        {
          text: botText,
          sender: "bot",
        },
      ]);
    } catch (error) {
      console.error(
        "Chatbot API Error:",
        error.response?.data || error.message,
      );

      setMessages((prev) => [
        ...prev,
        {
          text: "Sorry, something went wrong. Please try again.",
          sender: "bot",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // --------------------------------------------------
  // ENTER KEY
  // --------------------------------------------------

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // --------------------------------------------------
  // AUTO SCROLL
  // --------------------------------------------------

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <>
      {/* Floating Chat Button */}
      <div className="chat-button" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? (
          <IoClose size={30} />
        ) : (
          <IoChatbubbleEllipsesOutline size={30} />
        )}
      </div>

      {/* Chat Popup */}
      {isOpen && (
        <div className={`chat-popup ${isFullScreen ? "fullscreen" : ""}`}>
          {/* Header */}
          <div className="chat-header">
            <span>💬 TravelKaro Assistant</span>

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

          {/* Chat Window */}
          <div className="chat-container">
            <div className="chat-window" ref={chatWindowRef}>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={msg.sender === "user" ? "user-msg" : "bot-msg"}
                >
                  {msg.sender === "bot" ? formatBotMessage(msg.text) : msg.text}
                </div>
              ))}

              {/* Typing Animation */}
              {isTyping && (
                <div className="bot-msg typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="chat-input">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me your doubts..."
                disabled={isTyping}
              />

              <button
                onClick={handleSendMessage}
                className={`send-button ${isTyping ? "disabled" : ""}`}
                disabled={isTyping}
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
