import React from 'react';
import { apiFetch, setAuthToken } from './lib/api';
import type { ActiveContestSession, DashboardData, ProblemSummary } from './types';
import { TopBar } from './components/TopBar';
import type { NavTab } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { LibraryView } from './components/LibraryView';
import { WorkspaceView } from './components/WorkspaceView';
import { DiaryPlannerView } from './components/DiaryPlannerView';
import { ContestsView } from './components/ContestsView';
import { PublicReportView, ReportView } from './components/ReportView';
import { AuthModal } from './components/AuthModal';

export default function App() {
  // Check if URL is a read-only recruiter report link (?report=<token>)
  const [publicReportToken, setPublicReportToken] = React.useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('report');
  });
  const [isStandalonePublicLink] = React.useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('report'));
  });

  const [activeTab, setActiveTab] = React.useState<NavTab>('dashboard');
  const [diarySubTab, setDiarySubTab] = React.useState<'diary' | 'planner'>('diary');

  const [dashboard, setDashboard] = React.useState<DashboardData | null>(null);
  const [dashboardLoading, setDashboardLoading] = React.useState(true);
  const [dashboardError, setDashboardError] = React.useState<string | null>(null);

  const [problems, setProblems] = React.useState<ProblemSummary[]>([]);
  const [problemsLoading, setProblemsLoading] = React.useState(true);

  const [selectedProblemSlug, setSelectedProblemSlug] = React.useState<string>('second-distinct-maximum');
  const [workspaceLanguage, setWorkspaceLanguage] = React.useState<string | undefined>(undefined);
  const [workspaceAutoBuggy, setWorkspaceAutoBuggy] = React.useState<boolean>(false);
  const [activeContest, setActiveContest] = React.useState<ActiveContestSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = React.useState(false);

  const refreshAll = React.useCallback(async () => {
    try {
      const [dashRes, probRes] = await Promise.all([
        apiFetch<DashboardData>('/api/dashboard'),
        apiFetch<{ total: number; problems: ProblemSummary[] }>('/api/problems'),
      ]);
      setDashboard(dashRes);
      setDashboardError(null);
      setProblems(probRes.problems);
    } catch (err: any) {
      setDashboardError(err?.message ?? 'Could not reach CodeLens server.');
    } finally {
      setDashboardLoading(false);
      setProblemsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!publicReportToken) {
      refreshAll();
    }
  }, [publicReportToken, refreshAll]);

  function handleOpenProblem(
    slug: string,
    options?: { language?: string; loadDemoBuggy?: boolean }
  ) {
    setSelectedProblemSlug(slug);
    setWorkspaceLanguage(options?.language);
    setWorkspaceAutoBuggy(Boolean(options?.loadDemoBuggy));
    setActiveTab('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartPractice() {
    const targetSlug = dashboard?.recommendation?.problemSlug ?? 'second-distinct-maximum';
    handleOpenProblem(targetSlug);
  }

  async function handleSaveOnboarding(payload: {
    goal: string;
    preferredLanguage: string;
    level: string;
    dailyMinutes: number;
    weeklyGoal: number;
    onboardingCompleted: boolean;
  }) {
    const updated = await apiFetch<DashboardData>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setDashboard(updated);
  }

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    await refreshAll();
  }

  async function handleFinishContest() {
    if (!activeContest) return;
    try {
      await apiFetch(`/api/contests/${encodeURIComponent(activeContest.contestId)}/finish`, {
        method: 'POST',
      });
    } catch {
      // ignore if already finished
    }
    setActiveContest(null);
    setActiveTab('contests');
    await refreshAll();
  }

  // Strictly isolated Read-Only Recruiter Report view when opened via share link or preview
  if (publicReportToken) {
    return (
      <PublicReportView
        token={publicReportToken}
        onExitPreview={
          isStandalonePublicLink
            ? undefined
            : () => {
                setPublicReportToken(null);
              }
        }
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onNavigate={(tab) => {
          setActiveTab(tab);
          if (tab !== 'workspace') {
            setWorkspaceAutoBuggy(false);
          }
        }}
        onStartPractice={handleStartPractice}
      />

      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <DashboardView
            data={dashboard}
            loading={dashboardLoading}
            error={dashboardError}
            onOpenProblem={handleOpenProblem}
            onNavigate={(tab, sub) => {
              if (tab === 'diary' && sub === 'planner') setDiarySubTab('planner');
              else if (tab === 'diary') setDiarySubTab('diary');
              setActiveTab(tab);
            }}
            onSaveOnboarding={handleSaveOnboarding}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            problems={problems}
            loading={problemsLoading}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeTab === 'workspace' && (
          <WorkspaceView
            problemSlug={selectedProblemSlug}
            initialLanguage={workspaceLanguage}
            autoLoadDemoBuggy={workspaceAutoBuggy}
            activeContest={activeContest}
            onBackToLibrary={() => setActiveTab('library')}
            onOpenProblem={handleOpenProblem}
            onDataChanged={refreshAll}
            onFinishContest={activeContest ? handleFinishContest : undefined}
          />
        )}

        {activeTab === 'diary' && (
          <DiaryPlannerView
            initialSubTab={diarySubTab}
            dashboard={dashboard}
            onOpenProblem={handleOpenProblem}
            onDataChanged={refreshAll}
          />
        )}

        {activeTab === 'contests' && (
          <ContestsView
            onStartContestSession={(session) => {
              setActiveContest(session);
              handleOpenProblem(session.problemSlugs[0]);
            }}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeTab === 'report' && (
          <ReportView onPreviewReport={(token) => setPublicReportToken(token)} />
        )}
      </main>

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={refreshAll}
        />
      )}
    </div>
  );
}
