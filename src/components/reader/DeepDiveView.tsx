import React, { useState, useEffect } from 'react';
import { Book, ReflectionAnswer } from '../../types';
import { db } from '../../db';
import { 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  BookOpen, 
  PenTool, 
  ListOrdered,
  ChevronDown,
  ChevronRight,
  Save,
  Volume2,
  Sparkles
} from 'lucide-react';
import { ChapterDiagramViewer } from './ChapterDiagramViewer';
import { HighlightedSentence } from './HighlightedSentence';

interface DeepDiveViewProps {
  book: Book;
  fontSizeClass: string;
  onStartAudio: (headline: string, text: string) => void;
  highlightRange?: { start: number; length: number };
  activeAudioHeadline?: string;
  isAudioActive?: boolean;
}

export const DeepDiveView: React.FC<DeepDiveViewProps> = ({ 
  book, 
  fontSizeClass, 
  onStartAudio,
  highlightRange,
  activeAudioHeadline,
  isAudioActive
}) => {
  const [activeSection, setActiveSection] = useState<'one-page' | 'chapters' | 'stories' | 'exercises'>('one-page');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'ch-0': true
  });
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});
  const [isFieldGuideOpen, setIsFieldGuideOpen] = useState(true);

  const activeSectionLabel =
    activeSection === 'one-page'
      ? '1-Page Fast Track'
      : activeSection === 'chapters'
      ? `Chapters (${book.blinks.length})`
      : activeSection === 'stories'
      ? `Real-World Stories (${book.stories?.length || 0})`
      : `Action Lab (${book.reflectionExercises.length})`;

  useEffect(() => {
    // Load user's saved reflection answers from Dexie
    const loadAnswers = async () => {
      const records = await db.exercises.where('bookId').equals(book.id).toArray();
      const map: Record<string, string> = {};
      records.forEach(r => {
        map[r.exerciseId] = r.userResponse;
      });
      setExerciseAnswers(map);
    };
    loadAnswers();
  }, [book.id]);

  const toggleChapter = (id: string) => {
    setExpandedChapters(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleAnswerChange = async (exerciseId: string, prompt: string, text: string) => {
    setExerciseAnswers(prev => ({
      ...prev,
      [exerciseId]: text
    }));

    const answerRecord: ReflectionAnswer = {
      id: `${book.id}_${exerciseId}`,
      exerciseId,
      bookId: book.id,
      prompt,
      userResponse: text,
      updatedAt: Date.now()
    };

    await db.exercises.put(answerRecord);

    setSavedStatus(prev => ({ ...prev, [exerciseId]: true }));
    setTimeout(() => {
      setSavedStatus(prev => ({ ...prev, [exerciseId]: false }));
    }, 2000);
  };

  const handleListenOnePage = () => {
    const s = book.onePageSummary;
    const text = s.executiveSummary || `${s.elevatorPitch}\n\n${s.coreThesis}`;
    onStartAudio(`1-Page Master Summary · ${book.title}`, text);
  };

  return (
    <div className="max-w-5xl mx-auto pt-6 sm:pt-8 pb-20 grid grid-cols-1 lg:grid-cols-4 gap-8 w-full max-w-full overflow-x-hidden">
      
      {/* Sidebar Table of Contents (collapsible) */}
      <aside className={`${isFieldGuideOpen ? 'lg:col-span-1' : 'lg:col-span-4'} space-y-4`}>
        <div className="lg:sticky lg:top-24 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4 shadow-xs">
          <button
            type="button"
            onClick={() => setIsFieldGuideOpen(prev => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 cursor-pointer"
            aria-expanded={isFieldGuideOpen}
            aria-label={isFieldGuideOpen ? 'Hide Field Guide' : 'Show Field Guide'}
          >
            <div className="flex items-center space-x-2 min-w-0">
              <ListOrdered className="w-4 h-4 text-blue-500 shrink-0" />
              <span>Field Guide</span>
              {!isFieldGuideOpen && (
                <span className="normal-case font-medium text-slate-600 dark:text-slate-300 truncate">
                  · {activeSectionLabel}
                </span>
              )}
            </div>
            <span className="inline-flex items-center space-x-1 text-[11px] font-semibold normal-case text-blue-600 dark:text-blue-400 shrink-0">
              <span>{isFieldGuideOpen ? 'Hide' : 'Show'}</span>
              {isFieldGuideOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </span>
          </button>

          {isFieldGuideOpen && (
          <nav className="space-y-1 mt-3">
            <button
              onClick={() => setActiveSection('one-page')}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                activeSection === 'one-page'
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>1-Page Fast Track</span>
            </button>

            <button
              onClick={() => setActiveSection('chapters')}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                activeSection === 'chapters'
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Chapters ({book.blinks.length})</span>
            </button>

            <button
              onClick={() => setActiveSection('stories')}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                activeSection === 'stories'
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0 text-amber-500" />
              <span>Real-World Stories ({book.stories?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveSection('exercises')}
              className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                activeSection === 'exercises'
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <PenTool className="w-4 h-4 shrink-0" />
              <span>Action Lab ({book.reflectionExercises.length})</span>
            </button>
          </nav>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`${isFieldGuideOpen ? 'lg:col-span-3' : 'lg:col-span-4'} space-y-6 sm:space-y-8 min-w-0 break-words`}>
        
        {/* Section 1: The Expanded 1-Page Summary */}
        {activeSection === 'one-page' && (
          <div className="space-y-6 min-w-0 break-words">
            
            {/* Header & Executive Overview */}
            <div className="p-4 sm:p-6 lg:p-7 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 min-w-0 break-words">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  The 1-Page Fast Track
                </span>
                
                <button
                  onClick={handleListenOnePage}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-xs font-semibold transition border border-blue-200 dark:border-blue-900 shadow-2xs"
                  title="Listen to 1-Page Summary with natural female voice"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse" />
                  <span>Listen Fast Track</span>
                </button>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-slate-100 break-words">
                  {book.title}
                </h2>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                  By {book.author} · {book.category} · {book.publishedYear}
                </p>
              </div>

              {/* Elevator Pitch Callout */}
              <div className={`p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border-l-4 border-blue-500 text-slate-800 dark:text-slate-200 font-medium font-serif min-w-0 break-words ${fontSizeClass}`}>
                {!book.onePageSummary.executiveSummary ? (
                  <HighlightedSentence
                    text={book.onePageSummary.elevatorPitch}
                    isActive={Boolean(isAudioActive && activeAudioHeadline?.includes('1-Page Master Summary'))}
                    highlightRange={highlightRange}
                  />
                ) : (
                  book.onePageSummary.elevatorPitch
                )}
              </div>

              {/* Deep Narrative Executive Summary if available */}
              {book.onePageSummary.executiveSummary && (
                <HighlightedSentence
                  text={book.onePageSummary.executiveSummary}
                  isActive={Boolean(isAudioActive && activeAudioHeadline?.includes('1-Page Master Summary'))}
                  highlightRange={highlightRange}
                  className={`pt-2 text-slate-700 dark:text-slate-300 font-serif ${fontSizeClass}`}
                  paragraphClassName="mb-4 sm:mb-5 leading-relaxed"
                />
              )}
            </div>

            {/* Central Thesis */}
            <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-800/80 min-w-0 break-words">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block mb-1">
                The Big Idea
              </span>
              <p className={`font-bold text-slate-900 dark:text-slate-100 break-words ${fontSizeClass}`}>
                "{book.onePageSummary.coreThesis}"
              </p>
            </div>

            {/* Key Conceptual Pillars */}
            <div className="p-4 sm:p-6 lg:p-7 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5 min-w-0 break-words">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  The Power Pillars
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  The intellectual engines and unfair advantages inside this book.
                </p>
              </div>

              <div className="space-y-4">
                {book.onePageSummary.keyPillars.map((pillar, idx) => {
                  if (typeof pillar === 'string') {
                    return (
                      <div key={idx} className="flex items-start space-x-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/60 min-w-0 break-words">
                        <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className={`text-slate-800 dark:text-slate-200 break-words min-w-0 ${fontSizeClass}`}>
                          {pillar}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-700/60 space-y-2.5 min-w-0 break-words">
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 break-words">
                          {pillar.title}
                        </h4>
                      </div>
                      <p className={`text-slate-700 dark:text-slate-300 font-serif pl-0 sm:pl-9 break-words ${fontSizeClass}`}>
                        {pillar.description}
                      </p>
                      {pillar.actionableTakeaway && (
                        <div className={`ml-0 sm:ml-9 border-l-3 sm:border-l-4 border-emerald-500 pl-3.5 py-1 text-slate-800 dark:text-slate-200 font-medium flex items-start space-x-2.5 min-w-0 break-words ${fontSizeClass}`}>
                          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-relaxed break-words">
                            <strong className="font-bold text-emerald-800 dark:text-emerald-300">Key Action:</strong> {pillar.actionableTakeaway}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Signature Framework / Operating Model */}
            {book.onePageSummary.frameworkSteps && book.onePageSummary.frameworkSteps.length > 0 && (
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
                <div>
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Signature Playbook</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {book.onePageSummary.frameworkName || 'The Core Playbook'}
                  </h3>
                  {book.onePageSummary.frameworkSummary && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {book.onePageSummary.frameworkSummary}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {book.onePageSummary.frameworkSteps.map((step) => (
                    <div 
                      key={step.step}
                      className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 space-y-2.5 min-w-0 break-words"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {step.step}
                        </span>
                        <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 break-words">
                          {step.name}
                        </h4>
                      </div>
                      <p className={`text-slate-700 dark:text-slate-300 leading-relaxed break-words ${fontSizeClass}`}>
                        {step.summary}
                      </p>
                      <div className={`pt-1 border-l-3 border-indigo-500 pl-3 py-0.5 text-slate-800 dark:text-slate-200 ${fontSizeClass} leading-relaxed break-words`}>
                        <strong className="font-bold text-indigo-700 dark:text-indigo-400">⚡ Pro Tip:</strong> {step.executionTip}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reading Roadmap & Strategy */}
            {book.onePageSummary.readingRoadmap && book.onePageSummary.readingRoadmap.length > 0 && (
              <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  Who This Is For & Fast Paths
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {book.onePageSummary.readingRoadmap.map((item, idx) => (
                    <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-700/80 space-y-2">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                        {item.goalOrAudience}
                      </span>
                      <p className={`font-bold text-slate-900 dark:text-slate-100 ${fontSizeClass}`}>
                        Focus: {item.recommendedChapters}
                      </p>
                      <p className={`text-slate-700 dark:text-slate-300 leading-relaxed ${fontSizeClass}`}>
                        {item.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Critical Analysis: Strengths & Counterarguments Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Strengths */}
              <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60">
                <div className="flex items-center space-x-2 text-emerald-800 dark:text-emerald-400 font-bold text-base sm:text-lg mb-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <span>Key Strengths & Superpowers</span>
                </div>
                <ul className={`space-y-3 text-emerald-950 dark:text-emerald-100 leading-relaxed ${fontSizeClass}`}>
                  {book.onePageSummary.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Counterarguments & Blind Spots */}
              <div className="p-5 sm:p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60">
                <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-400 font-bold text-base sm:text-lg mb-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span>Blind Spots & Critical Counterarguments</span>
                </div>
                <ul className={`space-y-3 text-amber-950 dark:text-amber-100 leading-relaxed ${fontSizeClass}`}>
                  {book.onePageSummary.blindSpotsAndCounterarguments.map((b, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

          </div>
        )}

        {/* Section 2: Detailed Chapter Breakdowns */}
        {activeSection === 'chapters' && (
          <div className="space-y-4">
            {book.blinks.map((blink, idx) => {
              const chKey = `ch-${idx}`;
              const isChapterAudioActive = Boolean(isAudioActive && activeAudioHeadline === blink.headline);
              const isExpanded = expandedChapters[chKey] || isChapterAudioActive;

              return (
                <div 
                  key={idx}
                  className={`rounded-2xl bg-white dark:bg-slate-800/90 border overflow-hidden shadow-xs transition-all ${
                    isChapterAudioActive
                      ? 'border-blue-400 dark:border-blue-600 ring-2 ring-blue-500/20'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="w-full p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                    <button
                      onClick={() => toggleChapter(chKey)}
                      className="flex-1 text-left flex items-center space-x-3 mr-3 cursor-pointer"
                    >
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition ${
                        isChapterAudioActive 
                          ? 'bg-blue-600 text-white animate-pulse'
                          : 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                      }`}>
                        {idx + 1}
                      </span>
                      <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">
                        {blink.headline}
                      </h3>
                    </button>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onStartAudio(blink.headline, blink.content);
                        }}
                        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          isChapterAudioActive
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 hover:bg-blue-50 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 hover:text-blue-600 dark:text-slate-200'
                        }`}
                        title="Listen to this chapter"
                      >
                        <Volume2 className={`w-3.5 h-3.5 ${isChapterAudioActive ? 'text-white animate-pulse' : 'text-blue-500'}`} />
                        <span className="hidden sm:inline">{isChapterAudioActive ? 'Playing' : 'Listen'}</span>
                      </button>

                      <button
                        onClick={() => toggleChapter(chKey)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-4 sm:p-6 pt-2 border-t border-slate-100 dark:border-slate-700/60 space-y-4 min-w-0 break-words">
                      <HighlightedSentence
                        text={blink.content}
                        isActive={isChapterAudioActive}
                        highlightRange={highlightRange}
                        className={`text-slate-700 dark:text-slate-300 leading-relaxed font-serif ${fontSizeClass}`}
                        paragraphClassName="mb-4 sm:mb-5 leading-relaxed"
                      />

                      {/* Chapter Visual Diagram Summary */}
                      {blink.diagram && (
                        <ChapterDiagramViewer diagram={blink.diagram} fontSizeClass={fontSizeClass} />
                      )}

                      {/* Editorial Context Callout */}
                      <div className={`border-l-3 sm:border-l-4 border-blue-500 pl-3.5 sm:pl-4 py-1 text-slate-700 dark:text-slate-300 ${fontSizeClass}`}>
                        <strong className="text-slate-900 dark:text-slate-100 font-semibold">The Bottom Line: </strong>
                        {blink.keyTakeaway}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Section 3: Iconic Stories & Historical Anecdotes */}
        {activeSection === 'stories' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200 dark:border-amber-900/60 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-amber-900 dark:text-amber-200 text-sm sm:text-base">
                  Iconic Stories & Case Studies · {book.title}
                </h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                  Real-world historical anecdotes, clinical experiments, and human stories that prove the principles.
                </p>
              </div>
            </div>

            {(!book.stories || book.stories.length === 0) ? (
              <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                <p>No standalone story anthology extracted yet. Anecdotes are woven directly into the Chapters.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {book.stories.map((story, idx) => {
                  const isStoryAudioActive = Boolean(isAudioActive && activeAudioHeadline === story.title);

                  return (
                    <div 
                      key={story.id} 
                      className={`p-6 rounded-2xl bg-white dark:bg-slate-800/90 border shadow-xs space-y-4 transition-all ${
                        isStoryAudioActive
                          ? 'border-amber-400 dark:border-amber-600 ring-2 ring-amber-400/20 shadow-md'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                            Story {idx + 1}
                          </span>
                          {story.historicalPeriodOrSetting && (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5 rounded-md">
                              {story.historicalPeriodOrSetting}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400 font-medium">
                            · {story.charactersOrSubject}
                          </span>
                        </div>

                        <button
                          onClick={() => onStartAudio(story.title, story.narrative)}
                          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            isStoryAudioActive
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'p-1.5 text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                          title="Listen to this story"
                        >
                          <Volume2 className={`w-4 h-4 ${isStoryAudioActive ? 'text-white animate-pulse' : 'text-amber-500'}`} />
                          {isStoryAudioActive && <span>Playing</span>}
                        </button>
                      </div>

                      <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {story.title}
                      </h4>

                      <HighlightedSentence
                        text={story.narrative}
                        isActive={isStoryAudioActive}
                        highlightRange={highlightRange}
                        className={`text-slate-700 dark:text-slate-300 leading-relaxed font-serif ${fontSizeClass}`}
                        paragraphClassName="mb-3"
                      />

                      <div className={`border-l-3 sm:border-l-4 border-amber-500 pl-3.5 sm:pl-4 py-1 text-slate-800 dark:text-slate-200 ${fontSizeClass} leading-relaxed`}>
                        <strong className="text-amber-800 dark:text-amber-400 font-bold">The Moral of the Story: </strong>
                        {story.coreLesson}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Section 4: Interactive Reflection Exercises */}
        {activeSection === 'exercises' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-amber-900 dark:text-amber-200 text-sm sm:text-base">
                  The Action Lab
                </h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                  Hands-on self-reflection prompts. Responses are automatically saved to your device.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {book.reflectionExercises.map((ex, idx) => {
                const answer = exerciseAnswers[ex.id] || '';
                const isSaved = savedStatus[ex.id];

                return (
                  <div 
                    key={ex.id}
                    className="p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                          Exercise {idx + 1}
                        </span>
                        <h4 className="font-bold text-base text-slate-900 dark:text-slate-100">
                          {ex.title}
                        </h4>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onStartAudio(ex.title, `Exercise: ${ex.title}. ${ex.prompt}`)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                          title="Listen to exercise prompt"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        {isSaved && (
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 animate-fade-in">
                            <Save className="w-3.5 h-3.5" />
                            <span>Saved</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                      {ex.prompt}
                    </p>

                    <div className="relative">
                      <textarea
                        value={answer}
                        onChange={(e) => handleAnswerChange(ex.id, ex.prompt, e.target.value)}
                        placeholder="Write your personal reflections and action steps here..."
                        rows={4}
                        className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 outline-none transition resize-y font-sans"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

    </div>
  );
};
