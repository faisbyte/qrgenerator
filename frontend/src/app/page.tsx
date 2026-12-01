import { QrMaker } from "@/components/QrMaker";

export default function Home() {
  return (
    <>
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-6 sm:px-8">
        <span className="text-base font-medium text-ink">qrgenerator</span>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 pt-8 pb-24 sm:px-8 lg:pb-32">
        <QrMaker />
      </main>
    </>
  );
}
