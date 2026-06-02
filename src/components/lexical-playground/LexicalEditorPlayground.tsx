"use client";

import PlaygroundApp from "./src/App";

export type LexicalPlaygroundEditorProps = {
  initialValue?: any | null;
  onChange?: (json: any) => void;
  uploadImage?: (file: File) => Promise<string>;
  readOnly?: boolean; 
  hideToolbar?: boolean;
};

export default function LexicalPlaygroundEditor(props: LexicalPlaygroundEditorProps) {
  return <PlaygroundApp {...props} />;
}