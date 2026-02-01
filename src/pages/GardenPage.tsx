import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  FileSearch
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DatabaseService } from '@/services/databaseService';
import { Covenant, HabitLog } from '@/types';

type FilterStatus = 'all' | 'active' | 'completed' | 'broken';

const GardenPage: React.FC = () => {
  const { t } = useTranslation();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterStatus>('all');
  const [tempFilter, setTempFilter] = useState<FilterStatus>('all');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Results State
  const [searchResults, setSearchResults] = useState<Covenant[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Expanded Card State
  const [expandedCovenantId, setExpandedCovenantId] = useState<number | null>(null);
  const [habitLogsMap, setHabitLogsMap] = useState<Record<number, HabitLog[]>>({});
  const [loadingLogs, setLoadingLogs] = useState<number | null>(null);

  // Search Function
  const handleSearch = useCallback(async () => {
    setIsSearching(true);
    setHasSearched(true);
    setExpandedCovenantId(null);

    try {
      const dbService = DatabaseService.getInstance();
      const db = dbService.getDB();
      if (!db) return;

      const searchPattern = `%${searchQuery}%`;

      let query: string;
      let params: any[];

      if (selectedFilter === 'all') {
        query = `
          SELECT * FROM covenants 
          WHERE (title LIKE ? OR penalty LIKE ? OR constraints LIKE ?)
          ORDER BY created_at DESC
        `;
        params = [searchPattern, searchPattern, searchPattern];
      } else {
        query = `
          SELECT * FROM covenants 
          WHERE status = ? 
          AND (title LIKE ? OR penalty LIKE ? OR constraints LIKE ?)
          ORDER BY created_at DESC
        `;
        params = [selectedFilter, searchPattern, searchPattern, searchPattern];
      }

      const result = await db.query(query, params);
      const covenants = (result.values as any[] || []).map(c => ({
        ...c,
        id: Number(c.id),
        streak_count: Number(c.streak_count) || 0,
      })) as Covenant[];

      setSearchResults(covenants);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, selectedFilter]);

  // Load Habit Logs for a Covenant
  const loadHabitLogs = useCallback(async (covenantId: number) => {
    if (habitLogsMap[covenantId]) return; // Already loaded

    setLoadingLogs(covenantId);
    try {
      const dbService = DatabaseService.getInstance();
      const db = dbService.getDB();
      if (!db) return;

      const result = await db.query(
        'SELECT * FROM habit_logs WHERE covenant_id = ? ORDER BY check_date ASC, check_time ASC',
        [covenantId]
      );

      const logs = (result.values as any[] || []).map(l => ({
        ...l,
        id: Number(l.id),
        covenant_id: Number(l.covenant_id),
      })) as HabitLog[];

      setHabitLogsMap(prev => ({ ...prev, [covenantId]: logs }));
    } catch (error) {
      console.error('Error loading habit logs:', error);
    } finally {
      setLoadingLogs(null);
    }
  }, [habitLogsMap]);

  // Initial Load
  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  // Toggle Expand Card
  const handleToggleExpand = async (covenantId: number) => {
    if (expandedCovenantId === covenantId) {
      setExpandedCovenantId(null);
    } else {
      setExpandedCovenantId(covenantId);
      await loadHabitLogs(covenantId);
    }
  };

  // Apply Filter
  const handleApplyFilter = () => {
    setSelectedFilter(tempFilter);
    setIsFilterModalOpen(false);
  };

  // Open Filter Modal
  const handleOpenFilterModal = () => {
    setTempFilter(selectedFilter);
    setIsFilterModalOpen(true);
  };

  // Get Status Badge Color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-primary/10 text-primary';
      case 'completed': return 'bg-success/10 text-success';
      case 'broken': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  // Get Filter Label
  const getFilterLabel = (filter: FilterStatus) => {
    switch (filter) {
      case 'all': return t('garden.filter_all');
      case 'active': return t('garden.filter_active');
      case 'completed': return t('garden.filter_completed');
      case 'broken': return t('garden.filter_broken');
    }
  };

  return (
    <div className="min-h-screen safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <History className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">{t('garden.title')}</h1>
            <p className="text-sm text-muted-foreground">{t('garden.subtitle')}</p>
          </div>
        </motion.div>
      </header>

      {/* Search & Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="px-4 mb-4"
      >
        <div className="flex gap-2">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={t('garden.search_placeholder')}
              className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-arch text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Filter Button */}
          <button
            onClick={handleOpenFilterModal}
            className="flex items-center gap-2 px-4 py-3 bg-card border border-border rounded-arch text-foreground hover:bg-muted/50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span className="text-sm hidden sm:inline">{t('garden.filter')}</span>
          </button>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={isSearching}
            className="flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-arch font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span className="text-sm hidden sm:inline">{t('garden.search')}</span>
          </button>
        </div>

        {/* Active Filter Badge */}
        {selectedFilter !== 'all' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-2 flex items-center gap-2"
          >
            <span className="text-xs text-muted-foreground">{t('garden.filter')}:</span>
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(selectedFilter)}`}>
              {getFilterLabel(selectedFilter)}
            </span>
          </motion.div>
        )}
      </motion.div>

      {/* Results Section */}
      <div className="px-4 pb-6">
        <AnimatePresence mode="wait">
          {/* Initial State - No results after search but we show a placeholder if something goes wrong */}
          {!hasSearched && isSearching && (
            <motion.div
              key="loading-initial"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-card rounded-arch p-8 text-center border border-border/50"
            >
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading history...</p>
            </motion.div>
          )}

          {/* Loading State */}
          {isSearching && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-card rounded-arch p-8 text-center border border-border/50"
            >
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Searching...</p>
            </motion.div>
          )}

          {/* Empty State */}
          {hasSearched && !isSearching && searchResults.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-card rounded-arch p-8 text-center border border-border/50"
            >
              <FileSearch className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="text-muted-foreground">{t('garden.no_results')}</p>
            </motion.div>
          )}

          {/* Results List */}
          {hasSearched && !isSearching && searchResults.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {searchResults.map((covenant, index) => (
                <motion.div
                  key={covenant.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card rounded-arch border border-border/50 overflow-hidden shadow-sm"
                >
                  {/* Card Header - Clickable */}
                  <button
                    onClick={() => handleToggleExpand(covenant.id)}
                    className="w-full p-4 flex items-center gap-3 hover:bg-muted/30 transition-colors text-left"
                  >
                    {/* Habit Type Icon */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${covenant.habit_type === 'gain' ? 'bg-success/10' : 'bg-secondary/10'
                      }`}>
                      {covenant.habit_type === 'gain' ? (
                        <ArrowUp className="w-5 h-5 text-success" />
                      ) : (
                        <ArrowDown className="w-5 h-5 text-secondary" />
                      )}
                    </div>

                    {/* Title & Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{covenant.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(covenant.status)}`}>
                          {covenant.status}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Streak: {covenant.streak_count} days
                        </span>
                      </div>
                    </div>

                    {/* Expand Icon */}
                    <div className="flex-shrink-0">
                      {expandedCovenantId === covenant.id ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Section - Habit Log Timeline */}
                  <AnimatePresence>
                    {expandedCovenantId === covenant.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-2 border-t border-border/50">
                          <h4 className="text-sm font-medium text-muted-foreground mb-3">
                            {t('garden.habit_history')}
                          </h4>

                          {/* Loading Logs */}
                          {loadingLogs === covenant.id && (
                            <div className="flex items-center gap-2 text-muted-foreground py-4">
                              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                              <span className="text-sm">Loading...</span>
                            </div>
                          )}

                          {/* Timeline */}
                          {loadingLogs !== covenant.id && habitLogsMap[covenant.id] && (
                            <>
                              {habitLogsMap[covenant.id].length === 0 ? (
                                <p className="text-sm text-muted-foreground py-2">No logs yet</p>
                              ) : (
                                <div className="relative pl-8">
                                  {/* Vertical Line (The Stem) */}
                                  <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-primary/20" />

                                  {habitLogsMap[covenant.id].map((log, logIndex) => (
                                    <div key={log.id} className="relative flex items-center justify-between py-3">
                                      {/* Status Icon (Connected to Stem) */}
                                      <div className={`absolute left-[-26px] w-6 h-6 rounded-full flex items-center justify-center transition-all ${log.status === 'done'
                                        ? 'bg-success/20 text-success'
                                        : 'bg-destructive/20 text-destructive'
                                        }`}>
                                        {/* Marker Shadow/Connection point effect */}
                                        <div className="absolute inset-0 rounded-full border border-current opacity-20" />

                                        {log.status === 'done' ? (
                                          <Check className="w-3.5 h-3.5 relative z-10" strokeWidth={3} />
                                        ) : (
                                          <X className="w-3.5 h-3.5 relative z-10" strokeWidth={3} />
                                        )}
                                      </div>

                                      {/* Log Details - Properly Aligned */}
                                      <div className="flex items-center gap-4 text-sm font-medium">
                                        <span className="text-foreground">{log.check_date}</span>
                                        <span className="text-muted-foreground opacity-60">•</span>
                                        <span className="text-muted-foreground">{log.check_time}</span>
                                      </div>

                                      {/* Right side status text (optional, but adds to the branch aesthetic) */}
                                      <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${log.status === 'done' ? 'text-success/70 bg-success/5' : 'text-destructive/70 bg-destructive/5'
                                        }`}>
                                        {log.status === 'done' ? 'Kept' : 'Broken'}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Filter Modal */}
      <AnimatePresence>
        {isFilterModalOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterModalOpen(false)}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 z-[100] rounded-t-arch-xl bg-card shadow-lg"
            >
              <div className="p-4">
                {/* Handle */}
                <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />

                <h2 className="text-lg font-serif font-semibold text-foreground mb-4">
                  {t('garden.filter')}
                </h2>

                {/* Radio Options */}
                <div className="space-y-2">
                  {(['all', 'active', 'completed', 'broken'] as FilterStatus[]).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setTempFilter(filter)}
                      className={`w-full p-3 rounded-lg flex items-center gap-3 transition-colors ${tempFilter === filter
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
                        }`}
                    >
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${tempFilter === filter ? 'border-primary' : 'border-muted-foreground/50'
                        }`}>
                        {tempFilter === filter && (
                          <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                        )}
                      </div>
                      <span className={`font-medium ${tempFilter === filter ? 'text-primary' : 'text-foreground'
                        }`}>
                        {getFilterLabel(filter)}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Apply Button */}
                <button
                  onClick={handleApplyFilter}
                  className="w-full mt-4 p-3 bg-primary text-primary-foreground rounded-arch font-medium hover:bg-primary/90 transition-colors"
                >
                  {t('garden.apply')}
                </button>
              </div>

              {/* Safe Area */}
              <div className="h-[env(safe-area-inset-bottom)]" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GardenPage;
