import Layout from "../layouts/Layout.tsx";
import { VoiceRecorder } from "../components/VoiceRecorder.tsx";

export function Home() {
  return (
    <Layout>
      <main
        class="max-w-screen-lg min-h-screen mx-auto px-4 py-16 flex flex-col items-center justify-center font-sans"
      >
        <VoiceRecorder />
      </main>
    </Layout>
  );
}
