import { useMemo, useState } from 'react';
import { CategorySection } from '../components/home/CategorySection';
import { HeroSearchSection } from '../components/home/HeroSearchSection';
import { QuickAccessSection } from '../components/home/QuickAccessSection';
import { RecentlyUpdatedSection } from '../components/home/RecentlyUpdatedSection';
import { Footer } from '../components/layout/Footer';
import { Header, type WorkspaceSection } from '../components/layout/Header';
import { AdminLoginEntryModal } from '../components/modals/AdminLoginEntryModal';
import { ItemPreviewModal, type PreviewTarget } from '../components/modals/ItemPreviewModal';
import { MASCOT_ASSETS, SAMPLE_DOCUMENTS, SAMPLE_WORKFLOWS } from '../data/mockWorkspaceData';
import { searchWorkspaceSampleData } from '../services/searchService';
import type { RecentlyUpdatedItem } from '../types/workspace';

export function HomePage() {
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [customMascotUrl, setCustomMascotUrl] = useState<string | null>(null);

  const avatarMascotSrc = customMascotUrl ?? MASCOT_ASSETS.avatar;

  const searchResults = useMemo(
    () => searchWorkspaceSampleData(searchQuery),
    [searchQuery]
  );

  const handleSelectRecentItem = (recent: RecentlyUpdatedItem) => {
    if (recent.itemType === 'workflow') {
      const wf = SAMPLE_WORKFLOWS.find((w) => w.id === recent.refId);
      if (wf) {
        setPreviewTarget({ type: 'workflow', item: wf });
      }
    } else {
      const doc = SAMPLE_DOCUMENTS.find((d) => d.id === recent.refId);
      if (doc) {
        setPreviewTarget({ type: 'document', item: doc });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF] text-[#45465C]">
      <Header
        systemIconSrc={avatarMascotSrc}
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onOpenAdminLogin={() => setIsAdminModalOpen(true)}
      />

      <main className="flex-1 flex flex-col">
        {activeSection === 'home' && (
          <HeroSearchSection
            avatarMascotSrc={avatarMascotSrc}
            query={searchQuery}
            onQueryChange={setSearchQuery}
            searchResults={searchResults}
            onSelectWorkflow={(wf) => setPreviewTarget({ type: 'workflow', item: wf })}
            onSelectDocument={(doc) => setPreviewTarget({ type: 'document', item: doc })}
            onSelectSystem={(sys) => setPreviewTarget({ type: 'system', item: sys })}
            onSelectCategory={(cat) => setPreviewTarget({ type: 'category', item: cat })}
          />
        )}

        {activeSection === 'categories' && (
          <CategorySection
            onSelectCategory={(cat) => setPreviewTarget({ type: 'category', item: cat })}
          />
        )}

        {activeSection === 'manuals' && (
          <RecentlyUpdatedSection
            avatarMascotSrc={avatarMascotSrc}
            onSelectRecentItem={handleSelectRecentItem}
          />
        )}

        {activeSection === 'systems' && (
          <QuickAccessSection
            onSelectSystem={(sys) => setPreviewTarget({ type: 'system', item: sys })}
          />
        )}
      </main>

      {activeSection !== 'home' && (
        <Footer
          systemIconSrc={avatarMascotSrc}
          onNavigate={setActiveSection}
          onOpenAdminLogin={() => setIsAdminModalOpen(true)}
        />
      )}

      <ItemPreviewModal
        target={previewTarget}
        onClose={() => setPreviewTarget(null)}
        onSwitchTarget={(next) => setPreviewTarget(next)}
      />

      <AdminLoginEntryModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        avatarMascotSrc={avatarMascotSrc}
        hasCustomMascot={customMascotUrl !== null}
        onUploadCustomMascot={(dataUrl) => setCustomMascotUrl(dataUrl)}
        onResetCustomMascot={() => setCustomMascotUrl(null)}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
      />
    </div>
  );
}
