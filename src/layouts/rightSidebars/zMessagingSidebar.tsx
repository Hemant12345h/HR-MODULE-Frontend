

// // hrm-frontend\src\layouts\rightSidebars\MessagingSidebar.tsx

// "use client";
// import React, { useState, useEffect } from "react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import {
//   Send,
//   Trash2,
//   Edit2,
//   Forward,
//   Image as ImageIcon,
//   Smile,
//   X,
//   Paperclip,
// } from "lucide-react";
// import { useAppTheme } from "@/hooks/useAppTheme";

// interface MessagingSidebarProps {
//   onClose: () => void;
//   isGroup?: boolean;
// }

// interface Reaction {
//   emoji: string;
//   users: string[];
// }

// interface Message {
//   id: number;
//   sender: string;
//   text: string;
//   time: string;
//   mine: boolean;
//   read: boolean;
//   reactions: Reaction[];
// }

// export default function MessagingSidebar({
//   onClose,
//   isGroup = true,
// }: MessagingSidebarProps) {
//   const { theme } = useAppTheme();
//   const [messages, setMessages] = useState<Message[]>([
//     {
//       id: 1,
//       sender: "John Doe",
//       text: "Hey, how are you?",
//       time: "10:30 AM",
//       mine: false,
//       read: true,
//       reactions: [{ emoji: "😀", users: ["John", "Alex"] }],
//     },
//     {
//       id: 2,
//       sender: "You",
//       text: "😂😂",
//       time: "10:32 AM",
//       mine: true,
//       read: false,
//       reactions: [{ emoji: "😂", users: ["John"] }],
//     },
//     {
//       id: 3,
//       sender: "Sarah",
//       text: "Meeting at 3PM 👍",
//       time: "10:35 AM",
//       mine: false,
//       read: true,
//       reactions: [{ emoji: "👍", users: ["Alex"] }],
//     },
//   ]);

//   const [newMsg, setNewMsg] = useState<string>("");
//   const [showActions, setShowActions] = useState<number | null>(null);
//   const [showEmojis, setShowEmojis] = useState<boolean>(false);
//   const [showEmojiForMsg, setShowEmojiForMsg] = useState<number | null>(null);
//   const [showReactionPopup, setShowReactionPopup] = useState<string | null>(null);

//   const emojis: string[] = [
//     "😀",
//     "😁",
//     "😂",
//     "🤣",
//     "😅",
//     "😊",
//     "😍",
//     "😘",
//     "🤔",
//     "😎",
//     "😭",
//     "👍",
//     "🙏",
//   ];

//   useEffect(() => {
//     const handleClickOutside = () => setShowReactionPopup(null);
//     document.addEventListener("click", handleClickOutside);
//     return () => document.removeEventListener("click", handleClickOutside);
//   }, []);

//   const handleSend = () => {
//     if (!newMsg.trim()) return;
//     const newMessage: Message = {
//       id: messages.length + 1,
//       sender: "You",
//       text: newMsg,
//       time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
//       mine: true,
//       read: false,
//       reactions: [],
//     };
//     setMessages([...messages, newMessage]);
//     setNewMsg("");
//   };

//   const handleDelete = (id: number) => setMessages(messages.filter((m) => m.id !== id));
//   const handleEdit = (id: number) => {
//     const msg = messages.find((m) => m.id === id);
//     if (msg) {
//       setNewMsg(msg.text);
//       handleDelete(id);
//     }
//   };
//   const handleForward = (id: number) => alert(`Forwarding message ${id}`);
//   const handleShareImage = () => alert("Share image clicked");

//   const addEmoji = (emoji: string) => {
//     setNewMsg((prev) => prev + emoji);
//     setShowEmojis(false);
//     setShowEmojiForMsg(null);
//   };

//   const addEmojiToMessage = (id: number, emoji: string) => {
//     setMessages((prev) =>
//       prev.map((m) => {
//         if (m.id === id) {
//           const existing = m.reactions.find((r) => r.emoji === emoji);
//           if (existing) {
//             if (!existing.users.includes("You")) existing.users.push("You");
//           } else {
//             m.reactions.push({ emoji, users: ["You"] });
//           }
//         }
//         return m;
//       })
//     );
//     setShowEmojiForMsg(null);
//   };

//   const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();
//   const isEmojiOnly = (text: string) =>
//     !!text && /^(?:[\p{Emoji_Presentation}\p{Emoji}\uFE0F]+)$/u.test(text);

//   return (
//     <div
//       data-theme={theme}
//       className="
//         fixed right-0 top-0 h-screen w-full sm:w-[420px]
//         flex flex-col shadow-xl z-[9999]
//         bg-[hsl(var(--background))] text-[hsl(var(--foreground))]
//         border-l border-[hsl(var(--border))] transition-colors duration-300
//       "
//       onClick={stopPropagation}
//     >
//       {/* 🔹 Header */}
//       <div
//         className="
//           h-[60px] flex items-center justify-between px-4 shadow-md
//           bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]
//         "
//       >
//         <h2 className="font-semibold text-lg">
//           {isGroup ? "Group Chat" : "Chat"}
//         </h2>
//         <Button variant="ghost" size="icon" className="text-[hsl(var(--primary-foreground))]" onClick={onClose}>
//           <X size={20} />
//         </Button>
//       </div>

//       {/* 🔸 Message List */}
//       <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[hsl(var(--muted))]">
//         {messages.map((msg) => (
//           <div key={msg.id} className={`flex ${msg.mine ? "justify-end" : "justify-start"}`}>
//             <div
//               className={`relative max-w-[80%] p-3 rounded-2xl text-sm shadow-sm transition-all duration-300
//                 ${
//                   isEmojiOnly(msg.text)
//                     ? "bg-transparent text-[3rem] shadow-none p-1"
//                     : msg.mine
//                     ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] rounded-br-none"
//                     : "bg-[hsl(var(--card))] text-[hsl(var(--foreground))] border border-[hsl(var(--border))] rounded-bl-none"
//                 }`}
//               onMouseEnter={() => setShowActions(msg.id)}
//               onMouseLeave={() => setShowActions(null)}
//               onClick={stopPropagation}
//             >
//               <p className={isEmojiOnly(msg.text) ? "text-center" : ""}>{msg.text}</p>

//               {isGroup && !isEmojiOnly(msg.text) && (
//                 <div className="flex justify-between mt-1">
//                   <span className="text-xs font-semibold text-[hsl(var(--accent))]">
//                     {msg.sender}
//                   </span>
//                   <span className="text-[10px] text-[hsl(var(--muted-foreground))]">
//                     {msg.time}
//                   </span>
//                 </div>
//               )}

//               {msg.reactions?.length > 0 && (
//                 <div className="flex flex-wrap gap-1 mt-2 justify-center">
//                   {msg.reactions.map((r, i) => (
//                     <button
//                       key={i}
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setShowReactionPopup(showReactionPopup === `${msg.id}-${i}` ? null : `${msg.id}-${i}`);
//                       }}
//                       className={`text-xs px-2 py-[1px] rounded-full hover:scale-105 transition-transform
//                         ${
//                           msg.mine
//                             ? "bg-[hsl(var(--accent-foreground))]/30 text-[hsl(var(--accent-foreground))]"
//                             : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
//                         }`}
//                     >
//                       {r.emoji}{" "}
//                       <span className="ml-1 text-[10px] font-medium">
//                         {r.users.length}
//                       </span>
//                     </button>
//                   ))}
//                 </div>
//               )}

//               {showReactionPopup && showReactionPopup.startsWith(`${msg.id}-`) && (
//                 <div
//                   className="
//                     absolute bottom-12 left-0 w-40 rounded-lg p-2 text-xs shadow-lg
//                     bg-[hsl(var(--card))] text-[hsl(var(--foreground))]
//                     border border-[hsl(var(--border))]
//                   "
//                   onClick={stopPropagation}
//                 >
//                   {msg.reactions[parseInt(showReactionPopup.split("-")[1])]?.users.map((user, idx) => (
//                     <p
//                       key={idx}
//                       className="border-b last:border-none border-[hsl(var(--border))] py-1"
//                     >
//                       {user}
//                     </p>
//                   ))}
//                 </div>
//               )}

//               {showActions === msg.id && !isEmojiOnly(msg.text) && (
//                 <div
//                   className="
//                     mt-2 flex flex-wrap justify-end gap-2 px-2 py-1 rounded-md shadow-md
//                     bg-[hsl(var(--card))] text-[hsl(var(--foreground))]
//                     border border-[hsl(var(--border))]
//                   "
//                 >
//                   {[ 
//                     { Icon: Trash2, fn: () => handleDelete(msg.id) },
//                     { Icon: Edit2, fn: () => handleEdit(msg.id) },
//                     { Icon: Forward, fn: () => handleForward(msg.id) },
//                     { Icon: ImageIcon, fn: handleShareImage },
//                     { Icon: Smile, fn: () => setShowEmojiForMsg(msg.id) },
//                   ].map(({ Icon, fn }, i) => (
//                     <Button
//                       key={i}
//                       size="icon"
//                       variant="ghost"
//                       className="w-6 h-6 opacity-80 hover:opacity-100"
//                       onClick={fn}
//                     >
//                       <Icon size={14} />
//                     </Button>
//                   ))}

//                   {showEmojiForMsg === msg.id && (
//                     <div
//                       className="
//                         absolute bottom-12 right-0 grid grid-cols-7 gap-1 max-w-[250px]
//                         bg-[hsl(var(--card))] border border-[hsl(var(--border))]
//                         shadow-md rounded-lg p-2
//                       "
//                       onClick={stopPropagation}
//                     >
//                       {emojis.map((emoji, i) => (
//                         <button
//                           key={i}
//                           onClick={() => addEmojiToMessage(msg.id, emoji)}
//                           className="text-lg hover:scale-110 transition-transform"
//                         >
//                           {emoji}
//                         </button>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* 🔹 Input Bar */}
//       <div
//         className="
//           h-[70px] flex items-center gap-2 px-4 relative
//           bg-[hsl(var(--card))] border-t border-[hsl(var(--border))]
//           transition-colors duration-300
//         "
//         onClick={stopPropagation}
//       >
//         <Button
//           variant="ghost"
//           size="icon"
//           className="text-[hsl(var(--muted-foreground))]"
//           onClick={() => setShowEmojis(!showEmojis)}
//         >
//           <Smile size={18} />
//         </Button>

//         {showEmojis && (
//           <div
//             className="
//               absolute bottom-16 left-4 grid grid-cols-7 gap-1 max-w-[280px]
//               bg-[hsl(var(--card))] border border-[hsl(var(--border))]
//               shadow-md rounded-lg p-2
//             "
//             onClick={stopPropagation}
//           >
//             {emojis.map((emoji, i) => (
//               <button
//                 key={i}
//                 onClick={() => addEmoji(emoji)}
//                 className="text-lg hover:scale-110 transition-transform"
//               >
//                 {emoji}
//               </button>
//             ))}
//           </div>
//         )}

//         <Button
//           variant="ghost"
//           size="icon"
//           className="text-[hsl(var(--muted-foreground))]"
//           onClick={() => alert('Upload Image')}
//         >
//           <ImageIcon size={18} />
//         </Button>

//         <Button
//           variant="ghost"
//           size="icon"
//           className="text-[hsl(var(--muted-foreground))]"
//           onClick={() => alert('Attach File')}
//         >
//           <Paperclip size={18} />
//         </Button>

//         <Input
//           type="text"
//           placeholder="Type a message..."
//           value={newMsg}
//           onChange={(e) => setNewMsg(e.target.value)}
//           onKeyDown={(e) => e.key === "Enter" && handleSend()}
//           className="
//             flex-1 bg-[hsl(var(--background))] text-[hsl(var(--foreground))]
//             border-[hsl(var(--input))] focus-visible:ring-[hsl(var(--ring))]
//           "
//         />

//         <Button
//           onClick={handleSend}
//           className="
//             bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]
//             hover:bg-[hsl(var(--accent))]/90 transition-colors
//           "
//         >
//           <Send size={16} />
//         </Button>
//       </div>
//     </div>
//   );
// }
