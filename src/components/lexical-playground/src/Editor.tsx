// src/components/lexical-playground/src/Editor.tsx

import type { JSX } from "react";

import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { ClearEditorPlugin } from "@lexical/react/LexicalClearEditorPlugin";
import { ClickableLinkPlugin } from "@lexical/react/LexicalClickableLinkPlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { CAN_USE_DOM } from "@lexical/utils";
import type { EditorState } from "lexical";
import { useEffect, useRef, useState } from "react";

import { useSettings } from "./context/SettingsContext";
import { useSharedHistoryContext } from "./context/SharedHistoryContext";

import DragDropPaste from "./plugins/DragDropPastePlugin";
import CodeHighlightPrismPlugin from "./plugins/CodeHighlightPrismPlugin";
import CodeHighlightShikiPlugin from "./plugins/CodeHighlightShikiPlugin";
import DraggableBlockPlugin from "./plugins/DraggableBlockPlugin";
import FloatingLinkEditorPlugin from "./plugins/FloatingLinkEditorPlugin";
import FloatingTextFormatToolbarPlugin from "./plugins/FloatingTextFormatToolbarPlugin";
import ImagesPlugin from "./plugins/ImagesPlugin";
import { LayoutPlugin } from "./plugins/LayoutPlugin/LayoutPlugin";
import LinkPlugin from "./plugins/LinkPlugin";
import MarkdownShortcutPlugin from "./plugins/MarkdownShortcutPlugin";
import PageBreakPlugin from "./plugins/PageBreakPlugin";
import ShortcutsPlugin from "./plugins/ShortcutsPlugin";
import TabFocusPlugin from "./plugins/TabFocusPlugin";
import TableCellActionMenuPlugin from "./plugins/TableActionMenuPlugin";
import TableCellResizer from "./plugins/TableCellResizer";
import TableScrollShadowPlugin from "./plugins/TableScrollShadowPlugin";
import ToolbarPlugin from "./plugins/ToolbarPlugin";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import CollapsiblePlugin from "./plugins/CollapsiblePlugin";

import ContentEditable from "./ui/ContentEditable";

export default function Editor({
  initialValue,
  onChange,
  uploadImage,
  readOnly,
  hideToolbar,
}: {
  initialValue?: any | null;
  onChange?: (json: any) => void;
  uploadImage?: (file: File) => Promise<string>;
  readOnly?: boolean;
  hideToolbar?: boolean;
}): JSX.Element {
  const ro = !!readOnly;

  const { historyState } = useSharedHistoryContext();

  const {
    settings: {
      isCodeHighlighted,
      isCodeShiki,
      isRichText,
      hasLinkAttributes,
      hasNestedTables,
      tableCellMerge,
      tableCellBackgroundColor,
      tableHorizontalScroll,
      listStrictIndent,
    },
  } = useSettings();

  const isEditable = useLexicalEditable();
  const placeholder = isRichText ? "Type your document…" : "Type…";

  const [floatingAnchorElem, setFloatingAnchorElem] =
    useState<HTMLDivElement | null>(null);
  const [isSmallWidthViewport, setIsSmallWidthViewport] =
    useState<boolean>(false);

  const [editor] = useLexicalComposerContext();
  const [activeEditor, setActiveEditor] = useState(editor);
  const [isLinkEditMode, setIsLinkEditMode] = useState<boolean>(false);

  const didInit = useRef(false);

  const onRef = (_floatingAnchorElem: HTMLDivElement) => {
    if (_floatingAnchorElem !== null)
      setFloatingAnchorElem(_floatingAnchorElem);
  };

  useEffect(() => {
    if (!initialValue) return;
    if (didInit.current) return;
    didInit.current = true;

    editor.update(() => {
      const st = editor.parseEditorState(initialValue);
      editor.setEditorState(st);
    });
  }, [editor, initialValue]);

  useEffect(() => {
    const updateViewPortWidth = () => {
      const isNextSmallWidthViewport =
        CAN_USE_DOM && window.matchMedia("(max-width: 1025px)").matches;
      if (isNextSmallWidthViewport !== isSmallWidthViewport) {
        setIsSmallWidthViewport(isNextSmallWidthViewport);
      }
    };

    updateViewPortWidth();
    window.addEventListener("resize", updateViewPortWidth);
    return () => window.removeEventListener("resize", updateViewPortWidth);
  }, [isSmallWidthViewport]);

  const handleChange = (st: EditorState) => {
    if (!onChange) return;
    onChange(st.toJSON());
  };

  const ImagesPluginAny = ImagesPlugin as any;

  return (
    <div className="h-full min-h-0 flex flex-col bg-white">
      {!ro && !hideToolbar ? (
        <ToolbarPlugin
          editor={editor}
          activeEditor={activeEditor}
          setActiveEditor={setActiveEditor}
          setIsLinkEditMode={setIsLinkEditMode}
          uploadImage={uploadImage}
        />
      ) : null}

      {!ro ? (
        <ShortcutsPlugin
          editor={activeEditor}
          setIsLinkEditMode={setIsLinkEditMode}
        />
      ) : null}

      <div className="editor-container flex-1 min-h-0 flex flex-col bg-white">
        {!ro ? <DragDropPaste /> : null}
        {!ro ? <AutoFocusPlugin /> : null}
        {!ro ? <ClearEditorPlugin /> : null}

        <HistoryPlugin externalHistoryState={historyState} />

        <RichTextPlugin
          contentEditable={
            <div className="editor-scroller flex-1 min-h-0 overflow-auto bg-white">
              <div className="editor min-h-full" ref={onRef}>
                <ContentEditable placeholder={ro ? "" : placeholder} />
              </div>
            </div>
          }
          ErrorBoundary={LexicalErrorBoundary}
        />

        {!ro ? <OnChangePlugin onChange={handleChange} /> : null}
        {!ro ? <MarkdownShortcutPlugin /> : null}

        {isCodeHighlighted &&
          (isCodeShiki ? (
            <CodeHighlightShikiPlugin />
          ) : (
            <CodeHighlightPrismPlugin />
          ))}

        <ListPlugin hasStrictIndent={listStrictIndent} />
        <CheckListPlugin />

        <TablePlugin
          hasCellMerge={tableCellMerge}
          hasCellBackgroundColor={tableCellBackgroundColor}
          hasHorizontalScroll={tableHorizontalScroll}
          hasNestedTables={hasNestedTables}
        />
        <TableCellResizer />
        <TableScrollShadowPlugin />

        {!ro ? <ImagesPluginAny uploadImage={uploadImage} /> : null}

        <LinkPlugin hasLinkAttributes={hasLinkAttributes} />
        <ClickableLinkPlugin disabled={ro ? false : isEditable} />

        <HorizontalRulePlugin />
        {!ro ? <TabFocusPlugin /> : null}
        <TabIndentationPlugin maxIndent={7} />

        <CollapsiblePlugin />
        <PageBreakPlugin />
        <LayoutPlugin />

        {!ro && floatingAnchorElem ? (
          <>
            <FloatingLinkEditorPlugin
              anchorElem={floatingAnchorElem}
              isLinkEditMode={isLinkEditMode}
              setIsLinkEditMode={setIsLinkEditMode}
            />
            <TableCellActionMenuPlugin
              anchorElem={floatingAnchorElem}
              cellMerge={true}
            />
          </>
        ) : null}

        {!ro && floatingAnchorElem && !isSmallWidthViewport ? (
          <>
            <DraggableBlockPlugin anchorElem={floatingAnchorElem} />
            <FloatingTextFormatToolbarPlugin
              anchorElem={floatingAnchorElem}
              setIsLinkEditMode={setIsLinkEditMode}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
