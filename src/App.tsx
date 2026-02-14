import { useState } from 'react';
import { ResumeProvider } from './context/ResumeContext';
import Sidebar from './components/Sidebar';
import ResumeCreator from './components/ResumeCreator';
import ResumeTailor from './components/ResumeTailor';
import ResumeRater from './components/ResumeRater';

function App() {
  const [activeView, setActiveView] = useState<'creator' | 'tailor' | 'rater'>('creator');

  return (
    <ResumeProvider>
      <div className="min-h-screen bg-white flex">
        <Sidebar activeView={activeView} onViewChange={setActiveView} />

        <main className="ml-60 flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {activeView === 'creator' && <ResumeCreator />}
            {activeView === 'tailor' && <ResumeTailor />}
            {activeView === 'rater' && <ResumeRater />}
          </div>
        </main>
      </div>
    </ResumeProvider>
  );
}

export default App;
