// src/compos/DynamicForms/inputs/SignatureInput.tsx

"use client";

import { useEffect, useRef } from "react";
import { Eraser } from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import IconButton from "@/compos/other/IconButton";

export default function SignatureInput({ field, onChange }: any) {
  const padRef = useRef<SignatureCanvas | null>(null);
  const hydratedRef = useRef(false);

  const value = String(field?.value || "").trim();
  const isImage = /^data:image\/[a-zA-Z]+;base64,/.test(value);

  useEffect(() => {
    if (!padRef.current) return;
    if (field?.readonly) return;
    if (hydratedRef.current) return;

    hydratedRef.current = true;

    if (!isImage) {
      try {
        padRef.current.clear();
      } catch {}
      return;
    }

    try {
      padRef.current.fromDataURL(value);
    } catch {}
  }, [value, isImage, field?.readonly]);

  if (field?.readonly) {
    return (
      <div className="border rounded-md p-2 bg-muted/20 min-h-[150px] flex items-center justify-center">
        {isImage ? (
          <img
            src={value}
            alt="Signature"
            className="max-h-32 w-full object-contain"
          />
        ) : (
          <span className="text-xs text-muted-foreground">No signature</span>
        )}
      </div>
    );
  }

  return (
    <div className="relative bg-background">
      <div className="absolute top-2 right-2 z-10">
        <IconButton
          title="Clear Signature"
          onClick={() => {
            try {
              padRef.current?.clear();
            } catch {}
            hydratedRef.current = true;
            onChange?.(field.name, "");
          }}
          className="h-7 w-7 rounded-none bg-background/90"
        >
          <Eraser className="h-3.5 w-3.5" />
        </IconButton>
      </div>

      <SignatureCanvas
        ref={padRef}
        penColor="black"
        clearOnResize={false}
        canvasProps={{
          className: "w-full h-28 border bg-white",
        }}
        onEnd={() => {
          const dataUrl = padRef.current?.toDataURL("image/png");
          onChange?.(field.name, dataUrl || "");
        }}
      />
    </div>
  );
}