// src\views\profile\help\forms\FeedbackFormbar.tsx

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import SimpleTabs from "@/compos/other/SimpleTabs";
import SmartDrawer from "@/compos/other/SmartDrawer";
import SmartImagePicker, {
  type ImageValue,
} from "@/compos/other/SmartImagePicker";
import { listSupportChannels, submitHelpFeedback } from "../api";
import type {
  HelpFeedbackMode,
  HelpFeedbackType,
  HelpPriority,
  HelpTreeNode,
  SupportChannelRow,
} from "../types";

interface FeedbackFormbarProps {
  open: boolean;
  mode: HelpFeedbackMode;
  topic: HelpTreeNode | null;
  onClose: () => void;
}

export default function FeedbackFormbar({
  open,
  mode,
  topic,
  onClose,
}: FeedbackFormbarProps) {
  const [type, setType] = useState<HelpFeedbackType>("feedback");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [priority, setPriority] = useState<HelpPriority>("normal");
  const [images, setImages] = useState<ImageValue[]>([]);
  const [channels, setChannels] = useState<SupportChannelRow[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    (async () => {
      try {
        setLoadingChannels(true);
        const rows = await listSupportChannels();
        if (!cancelled) setChannels(rows);
      } catch (err) {
        console.error("Support channels:", err);
        if (!cancelled) setChannels([]);
      } finally {
        if (!cancelled) setLoadingChannels(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setType("feedback");
      setSubject("");
      setDetails("");
      setEmail("");
      setPriority("normal");
      setImages([]);
      return;
    }

    if (mode === "topic" && topic) {
      setSubject(`Help feedback: ${topic.label}`);
    } else {
      setSubject("");
    }
  }, [open, mode, topic]);

  const activeTabIndex = type === "feedback" ? 0 : 1;

  const groupedChannels = useMemo(() => {
    const emails = channels.filter((x) => x.channel_type === "email");
    const phones = channels.filter((x) => x.channel_type === "phone");
    const whatsapps = channels.filter((x) => x.channel_type === "whatsapp");
    const others = channels.filter((x) => x.channel_type === "other");
    return { emails, phones, whatsapps, others };
  }, [channels]);

  async function handleSubmit() {
    if (!subject.trim() || !details.trim()) return;

    try {
      setSaving(true);

      const uploadFiles = images.filter((x): x is File => x instanceof File);

      await submitHelpFeedback(
        {
          type,
          mode,
          topic_key: topic?.key ?? null,
          topic_route: topic?.route ?? null,
          topic_label: topic?.label ?? null,
          topic_path: topic?.path ?? null,
          subject: subject.trim(),
          details: details.trim(),
          email: email.trim() || null,
          priority: type === "contact" ? priority : null,
        },
        uploadFiles
      );

      onClose();
    } catch (err) {
      console.error("Help feedback submit:", err);
    } finally {
      setSaving(false);
    }
  }

  const commonFields = (
    <>
      <div className="space-y-1">
        <label className="block text-[11px] font-medium">Subject</label>
        <input
          type="text"
          className="w-full border px-2 py-2 text-xs bg-transparent outline-none"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter subject"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-[11px] font-medium">Details</label>
        <textarea
          className="w-full border px-2 py-2 text-xs bg-transparent outline-none min-h-[130px]"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Describe your issue / suggestion"
        />
      </div>

      <div className="space-y-1">
        <SmartImagePicker
          label="Upload Image"
          value={images}
          max={5}
          onChange={setImages}
        />
      </div>
    </>
  );

  const tabs = [
    {
      key: "feedback",
      title: "Feedback",
      showDot: false,
      content: (
        <div className="space-y-3 text-[11px]">
          {commonFields}
          <SupportPanel
            loading={loadingChannels}
            emails={groupedChannels.emails}
            phones={groupedChannels.phones}
            whatsapps={groupedChannels.whatsapps}
            others={groupedChannels.others}
          />
        </div>
      ),
    },
    {
      key: "contact",
      title: "Contact",
      showDot: false,
      content: (
        <div className="space-y-3 text-[11px]">
          <div className="space-y-1">
            <label className="block text-[11px] font-medium">Your email</label>
            <input
              type="email"
              className="w-full border px-2 py-2 text-xs bg-transparent outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-medium">Priority</label>
            <select
              className="w-full border px-2 py-2 text-xs bg-transparent outline-none"
              value={priority}
              onChange={(e) => setPriority(e.target.value as HelpPriority)}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>

          {commonFields}

          <SupportPanel
            loading={loadingChannels}
            emails={groupedChannels.emails}
            phones={groupedChannels.phones}
            whatsapps={groupedChannels.whatsapps}
            others={groupedChannels.others}
          />
        </div>
      ),
    },
  ];

  return (
    <SmartDrawer
      open={open}
      onOpenChange={(v) => !v && onClose()}
      side="right"
      width={420}
      title={type === "feedback" ? "Feedback" : "Contact Support"}
      subtitle={
        mode === "topic" && topic
          ? `For: ${topic.path.join(" / ")}`
          : "General help / support request"
      }
      bodyScroll
      footer={
        <div className="w-full flex items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-none btn-pressable"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            className="rounded-none btn-pressable"
            disabled={saving || !subject.trim() || !details.trim()}
            onClick={handleSubmit}
          >
            <Send className="w-3 h-3 mr-1" />
            {saving ? "Sending..." : "Send"}
          </Button>
        </div>
      }
    >
      <div className="h-full">
        <SimpleTabs
          tabs={tabs}
          activeIndex={activeTabIndex}
          onTabChange={(index) =>
            setType(index === 0 ? "feedback" : "contact")
          }
          variant="horizontal"
          className="h-full"
          contentClass="p-3"
        />
      </div>
    </SmartDrawer>
  );
}

function SupportPanel({
  loading,
  emails,
  phones,
  whatsapps,
  others,
}: {
  loading: boolean;
  emails: SupportChannelRow[];
  phones: SupportChannelRow[];
  whatsapps: SupportChannelRow[];
  others: SupportChannelRow[];
}) {
  return (
    <div className="border px-3 py-2 text-[10px] text-muted-foreground space-y-1">
      <p className="font-semibold text-foreground">Support contact</p>

      {loading && <p>Loading support channels...</p>}

      {!loading &&
        emails.map((x) => <p key={x.channel_uuid}>Email: {x.value}</p>)}
      {!loading &&
        phones.map((x) => <p key={x.channel_uuid}>Phone: {x.value}</p>)}
      {!loading &&
        whatsapps.map((x) => (
          <p key={x.channel_uuid}>WhatsApp: {x.value}</p>
        ))}
      {!loading &&
        others.map((x) => (
          <p key={x.channel_uuid}>
            {x.label}: {x.value}
          </p>
        ))}
    </div>
  );
}