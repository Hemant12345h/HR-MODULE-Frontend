import { LexicalExtensionComposer } from "@lexical/react/LexicalExtensionComposer";
import { defineExtension } from "lexical";
import { type JSX, useMemo } from "react";

import { buildHTMLConfig } from "./buildHTMLConfig";
import { FlashMessageContext } from "./context/FlashMessageContext";
import { SettingsContext, useSettings } from "./context/SettingsContext";
import { SharedHistoryContext } from "./context/SharedHistoryContext";
import { ToolbarContext } from "./context/ToolbarContext";
import Editor from "./Editor";
import PlaygroundNodes from "./nodes/PlaygroundNodes";
import { TableContext } from "./plugins/TablePlugin";
import PlaygroundEditorTheme from "./themes/PlaygroundEditorTheme";

export type PlaygroundAppProps = {
  initialValue?: any | null;
  onChange?: (json: any) => void;
  uploadImage?: (file: File) => Promise<string>;
  readOnly?: boolean;  
  hideToolbar?: boolean;
};

function App({ initialValue, onChange, uploadImage, readOnly, hideToolbar }: PlaygroundAppProps): JSX.Element {
  const {
    settings: { emptyEditor },
  } = useSettings();

  const app = useMemo(
    () =>
      defineExtension({
        $initialEditorState: emptyEditor ? undefined : undefined,
        html: buildHTMLConfig(),
        name: "@lexical/playground",
        namespace: "Playground",
        nodes: PlaygroundNodes,
        theme: PlaygroundEditorTheme,
        editable: !readOnly, // ✅ IMPORTANT
      }),
    [emptyEditor, readOnly]
  );

  return (
    <LexicalExtensionComposer extension={app} contentEditable={null}>
      <SharedHistoryContext>
        <TableContext>
          <ToolbarContext>
            <div className="editor-shell h-full min-h-0 flex flex-col bg-white">
              <Editor
                initialValue={initialValue}
                onChange={readOnly ? undefined : onChange}       // ✅ no change events
                uploadImage={readOnly ? undefined : uploadImage} // ✅ block uploads
                readOnly={!!readOnly}
                hideToolbar={!!hideToolbar}
              />
            </div>
          </ToolbarContext>
        </TableContext>
      </SharedHistoryContext>
    </LexicalExtensionComposer>
  );
}

export default function PlaygroundApp(props: PlaygroundAppProps): JSX.Element {
  return (
    <SettingsContext>
      <FlashMessageContext>
        <App {...props} />
      </FlashMessageContext>
    </SettingsContext>
  );
}