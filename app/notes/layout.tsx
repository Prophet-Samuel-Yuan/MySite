import Sidebar from "@/components/sidebar";

export const runtime = "edge";

export default function NotesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <Sidebar />
      <main className="sm:pl-64">
        <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
          {children}
        </div>
      </main>
    </div>
  );
}
