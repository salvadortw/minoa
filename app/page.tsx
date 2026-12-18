import { EditorContainer } from "@/components/editor/editor-container";
import { SidebarNotes } from "@/components/notes/sidebar-notes";
import { Sidebar } from "@/components/sidebar/sidebar";

export default function Home() {
  return (
    <div className="flex">
      <Sidebar />
      <SidebarNotes />
      <div className="flex-1 w-full h-screen bg-background-secondary">
        <EditorContainer />
      </div>
    </div>
  );
}
