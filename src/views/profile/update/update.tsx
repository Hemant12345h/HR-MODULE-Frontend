"use client";
import React, { useState, ChangeEvent } from "react";
import { motion } from "framer-motion";
import { Edit2, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppTheme } from "@/hooks/useAppTheme";

interface Profile {
  image: string;
  nickname: string;
  email: string;
  anniversary: string;
  emergencyContact: string;
}

export default function UserProfile() {
  const { theme } = useAppTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<Profile>({
    image: "/default-avatar.png",
    nickname: "John Doe",
    email: "john.doe@example.com",
    anniversary: "2022-07-15",
    emergencyContact: "+91 9876543210",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result === "string") {
          setProfile((prev) => ({ ...prev, image: result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  return (
    <div
      data-theme={theme}
      className="
        min-h-screen flex items-center justify-center p-6
        bg-[hsl(var(--background))] text-[hsl(var(--foreground))]
        transition-colors duration-300
      "
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="
          w-full max-w-lg rounded-2xl shadow-lg p-8
          bg-[hsl(var(--card))] text-[hsl(var(--card-foreground))]
          border border-[hsl(var(--border))]
          transition-colors duration-300
        "
      >
        {/* Profile Picture & Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <img
              src={profile.image}
              alt="Profile"
              className="
                w-32 h-32 rounded-full object-cover shadow-md
                border-4 border-[hsl(var(--accent))]
                transition-all duration-300
              "
            />
            {isEditing && (
              <label
                className="
                  absolute bottom-0 right-0 text-[10px] px-2 py-1 rounded cursor-pointer
                  bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]
                  hover:opacity-90
                "
              >
                Change
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <h2 className="text-2xl font-bold mt-4 text-[hsl(var(--primary))]">
            {profile.nickname}
          </h2>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            {profile.email}
          </p>
        </div>

        {/* Editable Fields */}
        <div className="space-y-4">
          <div>
            <label className="text-sm text-[hsl(var(--muted-foreground))]">
              Nickname
            </label>
            <Input
              name="nickname"
              value={profile.nickname}
              onChange={handleChange}
              disabled={!isEditing}
              className={`
                mt-1 border-[hsl(var(--border))] text-[hsl(var(--foreground))]
                ${!isEditing ? "bg-[hsl(var(--muted))]" : "bg-[hsl(var(--background))]"}
              `}
            />
          </div>

          <div>
            <label className="text-sm text-[hsl(var(--muted-foreground))]">
              Public Email
            </label>
            <Input
              name="email"
              value={profile.email}
              onChange={handleChange}
              disabled={!isEditing}
              className={`
                mt-1 border-[hsl(var(--border))] text-[hsl(var(--foreground))]
                ${!isEditing ? "bg-[hsl(var(--muted))]" : "bg-[hsl(var(--background))]"}
              `}
            />
          </div>

          <div>
            <label className="text-sm text-[hsl(var(--muted-foreground))]">
              Anniversary Date
            </label>
            <Input
              type="date"
              name="anniversary"
              value={profile.anniversary}
              onChange={handleChange}
              disabled={!isEditing}
              className={`
                mt-1 border-[hsl(var(--border))] text-[hsl(var(--foreground))]
                ${!isEditing ? "bg-[hsl(var(--muted))]" : "bg-[hsl(var(--background))]"}
              `}
            />
          </div>

          <div>
            <label className="text-sm text-[hsl(var(--muted-foreground))]">
              Emergency Contact
            </label>
            <Input
              name="emergencyContact"
              value={profile.emergencyContact}
              onChange={handleChange}
              disabled={!isEditing}
              className={`
                mt-1 border-[hsl(var(--border))] text-[hsl(var(--foreground))]
                ${!isEditing ? "bg-[hsl(var(--muted))]" : "bg-[hsl(var(--background))]"}
              `}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 text-center">
          {isEditing ? (
            <Button
              onClick={handleSave}
              className="
                bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))]
                hover:bg-[hsl(var(--destructive))]/90 font-semibold px-6 py-2
              "
            >
              <Save className="mr-2 h-4 w-4" /> Save
            </Button>
          ) : (
            <Button
              onClick={() => setIsEditing(true)}
              className="
                bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]
                hover:bg-[hsl(var(--accent))]/90 font-semibold px-6 py-2
              "
            >
              <Edit2 className="mr-2 h-4 w-4" /> Edit Profile
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
