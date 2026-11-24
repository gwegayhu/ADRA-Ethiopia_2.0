import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Users,
  CheckCircle,
  X,
  Heart,
  ExternalLink,
  AlertCircle,
  Table,
  LayoutGrid,
  Sun,
  Compass,
  BarChart3
} from 'lucide-react';
import { Language } from '../types';
import {
  REGIONS_DATA,
  getLocalizedRegion,
  HERO_IMAGE,
  WASH_IMAGE,
  EDUCATION_IMAGE,
  AGRICULTURE_IMAGE,
  HEALTH_IMAGE
} from '../data/adraData';
import { UI_COPY } from '../data/uiCopy';
import { TRANSLATIONS } from '../data/translations';

interface ProjectShowcaseProps {
  currentLang: Language;
  selectedSectorFilter?: string;
  onOpenDonate: (presetSector?: string) => void;
}

const REGION_ORDER = ['oromia', 'somali', 'afar', 'tigray', 'amhara', 'gambela', 'addis-ababa'] as const;

const REGION_IMAGES: Record<string, string> = {
  oromia: EDUCATION_IMAGE,
  somali: AGRICULTURE_IMAGE,
  afar: HERO_IMAGE,
  tigray: HEALTH_IMAGE,
  amhara: WASH_IMAGE,
  gambela: WASH_IMAGE,
  'addis-ababa': EDUCATION_IMAGE
};

const REGION_DONATE_SECTOR: Record<string, string> = {
  oromia: 'education',
  somali: 'livelihood',
  afar: 'wash',
  tigray: 'health',
  amhara: 'wash',
  gambela: 'wash',
  'addis-ababa': 'education'
};

const formatShortRegionLabel = (fullName: string, lang: Language): string => {
  if (lang === 'am') return fullName.replace(/^የ/, '').replace(/ ክልል$/, '');
  if (lang === 'om') return fullName.replace(/^Naannoo /, '');
  if (lang === 'ti') return fullName.replace(/^ክልል /, '');
  return fullName.replace(/ Region$/, '');
};

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  currentLang,
  onOpenDonate
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Ongoing' | 'CompletedOnly'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegionTab, setSelectedRegionTab] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'regional-cards' | 'regional-table'>('regional-cards');
  const [selectedModalRegionId, setSelectedModalRegionId] = useState<string | null>(null);

  const ui = UI_COPY[currentLang].projects;
  const common = UI_COPY[currentLang].common;
  const nav = TRANSLATIONS[currentLang].nav;

  const orderedRegions = REGION_ORDER.map((id) => REGIONS_DATA.find((r) => r.id === id)).filter(
    (r): r is NonNullable<typeof r> => Boolean(r)
  );

  const filteredRegions = orderedRegions.filter((region) => {
    const loc = getLocalizedRegion(region, currentLang);

    const matchesTab = selectedRegionTab === 'all' || region.id === selectedRegionTab;

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Ongoing' && region.ongoingProjectsCount > 0) ||
      (statusFilter === 'CompletedOnly' && region.ongoingProjectsCount === 0 && region.completedProjectsCount > 0);

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      region.name.toLowerCase().includes(q) ||
      loc.name.toLowerCase().includes(q) ||
      loc.capital.toLowerCase().includes(q) ||
      loc.fieldHub.toLowerCase().includes(q) ||
      loc.projectSummary.toLowerCase().includes(q) ||
      loc.summary.toLowerCase().includes(q) ||
      loc.projectSectors.some((s) => s.toLowerCase().includes(q)) ||
      loc.primaryInterventions.some((i) => i.toLowerCase().includes(q));

    return matchesTab && matchesStatus && matchesSearch;
  });

  const selectedModalRegion = selectedModalRegionId
    ? orderedRegions.find((r) => r.id === selectedModalRegionId) ?? null
    : null;
  const selectedModalLoc = selectedModalRegion ? getLocalizedRegion(selectedModalRegion, currentLang) : null;

  return (
    <section id="programs" className="border-b border-stone-200 scroll-mt-20">

      {/* Top Emerald Header Banner */}
      <div className="bg-[#073826] text-white py-14 sm:py-18 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/images/solar_water_desert_1792618997738.jpg"
            alt={nav.programs}
            className="w-full h-full object-cover object-center opacity-20"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#073826] via-[#073826]/90 to-[#073826]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="text-xs text-stone-300 font-sans flex items-center gap-2">
            <span>{common.home}</span>
            <span>&gt;</span>
            <span>{nav.programs}</span>
            <span>&gt;</span>
            <span className="text-amber-400 font-semibold">{ui.breadcrumbSummary}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold tracking-widest text-amber-400 uppercase font-sans">
              {ui.kicker}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight font-editorial leading-tight text-white max-w-4xl">
            {currentLang === 'en'
              ? 'Official Portfolio: 15 Verified Projects Across 7 Regions'
              : currentLang === 'am'
              ? 'በ7 ክልሎች የሚተገበሩ 15 ይፋዊ ፕሮጀክቶች'
              : currentLang === 'om'
              ? 'Pirojektoota 15 Naannolee 7 Keessatti Raawwataman'
              : 'ኣብ 7 ክልላት ዝካየዱ ዘለዉ 15 ፕሮጀክትታት'}
          </h2>

          <p className="text-sm sm:text-base text-stone-200 max-w-3xl leading-relaxed font-sans">
            {currentLang === 'en'
              ? 'Regional portfolio summary of ADRA Ethiopia Country Office across Oromia, Somali, Afar, Tigray, Amhara, Gambella, and Multi-Regional operations.'
              : currentLang === 'am'
              ? 'በኦሮሚያ፣ ሶማሌ፣ አፋር፣ ትግራይ፣ አማራ፣ ጋምቤላ እና ባለብዙ ክልል የሚከናወኑ የአድራ ኢትዮጵያ ክልላዊ የፕሮጀክቶች ማጠቃለያ።'
              : currentLang === 'om'
              ? 'Cuunfaa pirojektoota ADRA Itoophiyaa sadarkaa naannolee Oromiyaa, Somaalee, Affaar, Tigraay, Amaaraa, Gambeellaa fi biyyaalessaatti gaggeeffaman.'
              : 'ኣብ ኦሮሚያ፣ ሶማሌ፣ ዓፋር፣ ትግራይ፣ ኣምሓራ፣ ጋምቤላን ሃገራዊ ደረጃን ዝትግበሩ ክልላዊ መጠቓለሊ ፕሮጀክትታት ኣድራ ኢትዮጵያ።'}
          </p>

          {/* Portfolio Metrics Badges */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5 text-xs">
            <div className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 font-medium text-amber-300">
              {ui.badges.documented}
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 font-medium text-emerald-200">
              {currentLang === 'am' ? '7 የትኩረት ክልሎች' : currentLang === 'om' ? 'Naannolee 7' : currentLang === 'ti' ? '7 ክልላት' : '7 Focus Regions'}
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 font-medium text-amber-300">
              {ui.badges.activeCompleted}
            </div>
            <div className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 font-medium text-emerald-200">
              {ui.badges.beneficiaries}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div id="projects" className="py-10 sm:py-14 bg-[#f9faf9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Master View Mode Switcher and Controls */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-stone-200">

            {/* Regional View Mode Switcher */}
            <div className="flex items-center bg-stone-200/80 p-1 rounded-xl border border-stone-300 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('regional-cards')}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                  activeTab === 'regional-cards'
                    ? 'bg-[#006643] text-white shadow-sm'
                    : 'text-stone-700 hover:text-stone-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{ui.tabRegionalCards}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('regional-table')}
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                  activeTab === 'regional-table'
                    ? 'bg-[#006643] text-white shadow-sm'
                    : 'text-stone-700 hover:text-stone-900'
                }`}
              >
                <Table className="w-3.5 h-3.5" />
                <span>{ui.tabRegionalTable}</span>
              </button>
            </div>

            {/* Filter Tools & Search */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Regional Status Filter */}
              <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200 text-xs">
                <button
                  type="button"
                  onClick={() => setStatusFilter('All')}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                    statusFilter === 'All' ? 'bg-white shadow-xs text-stone-900 font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {ui.allStatus}
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('Ongoing')}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                    statusFilter === 'Ongoing' ? 'bg-emerald-700 text-white font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {ui.withActiveFilter}
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('CompletedOnly')}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                    statusFilter === 'CompletedOnly' ? 'bg-stone-800 text-white font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {ui.completedOnlyFilter}
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative min-w-[240px] grow sm:grow-0">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={ui.searchRegionalPlaceholder}
                  className="w-full pl-9 pr-8 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Region Quick Navigator Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedRegionTab('all')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                selectedRegionTab === 'all'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-300'
              }`}
            >
              {ui.allRegions15}
            </button>
            {orderedRegions.map((region) => {
              const loc = getLocalizedRegion(region, currentLang);
              const shortLabel = formatShortRegionLabel(loc.name, currentLang);
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedRegionTab(region.id)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    selectedRegionTab === region.id
                      ? 'bg-[#006643] text-white shadow-xs'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-300'
                  }`}
                >
                  <span>{shortLabel}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedRegionTab === region.id ? 'bg-emerald-800 text-white' : 'bg-stone-200 text-stone-800'
                  }`}>
                    {region.activeProjectsCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* VIEW MODE 1: REGIONAL SUMMARY CARDS GRID */}
          {activeTab === 'regional-cards' && filteredRegions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRegions.map((region, idx) => {
                const loc = getLocalizedRegion(region, currentLang);
                const ongoingPct =
                  region.activeProjectsCount > 0
                    ? Math.round((region.ongoingProjectsCount / region.activeProjectsCount) * 100)
                    : 0;
                const countWord = region.activeProjectsCount === 1 ? ui.projectSingular : ui.projectPlural;

                return (
                  <div
                    key={region.id}
                    className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group"
                  >
                    <div>
                      {/* Card Image Header */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                        <img
                          src={REGION_IMAGES[region.id] || HERO_IMAGE}
                          alt={loc.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                        <div className="absolute top-3 left-3 bg-stone-900/90 text-white backdrop-blur-xs px-2.5 py-0.5 rounded text-[11px] font-mono font-bold shadow-sm">
                          0{idx + 1} · {loc.capital}
                        </div>

                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                          {region.ongoingProjectsCount > 0 && (
                            <span className="backdrop-blur-xs px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-[#006643] text-white shadow-xs">
                              {region.ongoingProjectsCount} {ui.ongoingUnit}
                            </span>
                          )}
                          {region.completedProjectsCount > 0 && (
                            <span className="backdrop-blur-xs px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-800/90 text-stone-200">
                              {region.completedProjectsCount} {ui.completedUnit}
                            </span>
                          )}
                        </div>

                        <div className="absolute bottom-2 left-3 right-3 bg-[#073826]/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-[11px] font-semibold flex items-center justify-between">
                          <span>
                            {region.activeProjectsCount} {countWord}
                          </span>
                          <span className="text-amber-300 font-mono shrink-0 ml-2">
                            {region.budgetDeployed}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-3.5">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#006643] flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5" />
                            <span className="truncate">{loc.fieldHub}</span>
                          </div>
                          <h3 className="text-lg font-bold text-stone-900 font-display leading-snug mt-0.5">
                            {loc.name}
                          </h3>
                        </div>

                        {/* Proportional Status Bar */}
                        <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className="h-full bg-[#006643] transition-all duration-300"
                            style={{ width: `${ongoingPct}%` }}
                          />
                        </div>

                        <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                          {loc.projectSummary}
                        </p>

                        {/* Sectors Covered Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {loc.projectSectors.map((sector, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-[11px] font-medium bg-stone-100 text-stone-800 px-2 py-0.5 rounded border border-stone-200"
                            >
                              {sector}
                            </span>
                          ))}
                        </div>

                        {/* Regional Metrics Strip */}
                        <div className="pt-2.5 border-t border-stone-200 grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <div className="text-[10px] text-stone-500 font-medium">{ui.modalBeneficiariesNum}</div>
                            <div className="font-bold text-[#006643] tabular-nums">{loc.beneficiaries}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-stone-500 font-medium">{ui.solarWellsLabel}</div>
                            <div className="font-bold text-amber-800 tabular-nums">{region.solarWellsCount}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-stone-500 font-medium">{ui.woredasLabel}</div>
                            <div className="font-bold text-stone-900 tabular-nums">{region.woredasCount}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        onClick={() => setSelectedModalRegionId(region.id)}
                        className="w-full py-2.5 px-3 bg-stone-50 hover:bg-[#006643] text-stone-800 hover:text-white border border-stone-200 hover:border-[#006643] rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <span>{ui.viewRegionalSummaryBtn}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW MODE 2: REGIONAL SUMMARY TABLE */}
          {activeTab === 'regional-table' && filteredRegions.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                  <BarChart3 className="w-4 h-4 text-[#006643]" />
                  <span>{ui.regionalSummaryTitle}</span>
                </div>
                <span className="text-xs font-medium text-stone-500">{ui.officialRecordBadge}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-stone-100/80 text-stone-700 border-b border-stone-200 uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4 font-bold">{ui.tableHeaders.no}</th>
                      <th className="py-3 px-4 font-bold">{ui.modalRegionArea}</th>
                      <th className="py-3 px-4 font-bold">{ui.sectorsCoveredTitle}</th>
                      <th className="py-3 px-4 font-bold">{ui.tableHeaders.status}</th>
                      <th className="py-3 px-4 font-bold">{ui.modalBeneficiariesNum}</th>
                      <th className="py-3 px-4 font-bold">{ui.solarWellsLabel} / {ui.woredasLabel}</th>
                      <th className="py-3 px-4 font-bold">{ui.portfolioLabel}</th>
                      <th className="py-3 px-4 font-bold text-right">{ui.tableHeaders.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {filteredRegions.map((region, idx) => {
                      const loc = getLocalizedRegion(region, currentLang);
                      const countWord = region.activeProjectsCount === 1 ? ui.projectSingular : ui.projectPlural;
                      return (
                        <tr key={region.id} className="hover:bg-emerald-50/40 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-stone-500">{idx + 1}</td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-stone-900">{loc.name}</div>
                            <div className="text-[11px] text-stone-500">{loc.fieldHub}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1 max-w-[240px]">
                              {loc.projectSectors.map((sector, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="px-2 py-0.5 rounded bg-stone-100 border border-stone-200 text-[11px] text-stone-700"
                                >
                                  {sector}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-stone-900">
                              {region.activeProjectsCount} {countWord}
                            </div>
                            <div className="text-[11px] text-stone-600">
                              {region.ongoingProjectsCount} {ui.ongoingUnit} · {region.completedProjectsCount} {ui.completedUnit}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[#006643] tabular-nums whitespace-nowrap">
                            {loc.beneficiaries}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-semibold text-stone-800">{region.solarWellsCount} {ui.solarWellsLabel}</div>
                            <div className="text-[11px] text-stone-500">{region.woredasCount} {ui.woredasLabel}</div>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-stone-800 whitespace-nowrap">
                            {region.budgetDeployed}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedModalRegionId(region.id)}
                              className="px-3 py-1.5 bg-stone-100 hover:bg-[#006643] text-stone-800 hover:text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            >
                              {ui.viewRegionalSummaryBtn}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {filteredRegions.length === 0 && (
            <div className="py-16 text-center text-stone-500 text-sm bg-white rounded-2xl border border-stone-200 max-w-md mx-auto p-8 shadow-xs">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="font-bold text-stone-800">{ui.emptySearchTitle}</p>
              <p className="text-xs text-stone-500 mt-1">{ui.emptySearchSub}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedRegionTab('all');
                  setStatusFilter('All');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-1.5 bg-[#006643] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                {common.resetFilters}
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Region-Level Portfolio Summary Modal */}
      {selectedModalRegion && selectedModalLoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/75 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setSelectedModalRegionId(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image Header */}
            <div className="relative aspect-[16/9] w-full bg-stone-900">
              <img
                src={REGION_IMAGES[selectedModalRegion.id] || HERO_IMAGE}
                alt={selectedModalLoc.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

              <button
                type="button"
                onClick={() => setSelectedModalRegionId(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-stone-900/80 hover:bg-black text-white transition-colors cursor-pointer"
                aria-label={common.close}
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="bg-[#f59e0b] text-stone-950 text-xs font-mono font-black px-2.5 py-0.5 rounded shadow-sm">
                    {selectedModalRegion.activeProjectsCount}{' '}
                    {selectedModalRegion.activeProjectsCount === 1 ? ui.projectSingular : ui.projectPlural}
                  </span>
                  {selectedModalRegion.ongoingProjectsCount > 0 && (
                    <span className="bg-emerald-600/90 text-white text-xs font-bold px-2.5 py-0.5 rounded">
                      {selectedModalRegion.ongoingProjectsCount} {ui.ongoingUnit}
                    </span>
                  )}
                  {selectedModalRegion.completedProjectsCount > 0 && (
                    <span className="bg-white/20 backdrop-blur-xs text-stone-100 text-xs font-medium px-2.5 py-0.5 rounded">
                      {selectedModalRegion.completedProjectsCount} {ui.completedUnit}
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold font-editorial leading-tight">
                  {selectedModalLoc.name}
                </h3>
                <div className="text-xs text-stone-200 mt-1 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>{selectedModalLoc.fieldHub} · {ui.capitalLabel}: {selectedModalLoc.capital}</span>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8 space-y-6">

              {/* Regional Project Portfolio Summary */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                  {ui.regionalSummaryTitle}
                </div>
                <p className="text-stone-700 text-xs sm:text-sm leading-relaxed">
                  {selectedModalLoc.projectSummary}
                </p>
              </div>

              {/* Regional Programmatic Context */}
              <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-100">
                <div className="text-xs font-bold text-emerald-950 mb-1">
                  {ui.regionalContextTitle}
                </div>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {selectedModalLoc.summary}
                </p>
              </div>

              {/* Regional KPI Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs">
                <div>
                  <div className="text-stone-500 font-medium flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#006643]" />
                    <span>{ui.modalBeneficiariesNum}</span>
                  </div>
                  <div className="font-bold text-[#006643] text-sm mt-1">{selectedModalLoc.beneficiaries}</div>
                </div>
                <div>
                  <div className="text-stone-500 font-medium flex items-center gap-1">
                    <Sun className="w-3.5 h-3.5 text-amber-600" />
                    <span>{ui.solarWellsLabel}</span>
                  </div>
                  <div className="font-bold text-stone-900 text-sm mt-1">{selectedModalRegion.solarWellsCount}</div>
                </div>
                <div>
                  <div className="text-stone-500 font-medium">{ui.woredasLabel}</div>
                  <div className="font-bold text-stone-900 text-sm mt-1">{selectedModalRegion.woredasCount}</div>
                </div>
                <div>
                  <div className="text-stone-500 font-medium">{ui.portfolioLabel}</div>
                  <div className="font-mono font-bold text-stone-900 text-sm mt-1">{selectedModalRegion.budgetDeployed}</div>
                </div>
              </div>

              {/* Sectors Covered */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-800">
                  {ui.sectorsCoveredTitle}
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedModalLoc.projectSectors.map((sector, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-stone-100 text-stone-800 rounded-lg border border-stone-200 text-xs font-semibold"
                    >
                      {sector}
                    </span>
                  ))}
                </div>
              </div>

              {/* Strategic Regional Interventions */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-800">
                  {ui.interventionsTitle}
                </div>
                <div className="space-y-2">
                  {selectedModalLoc.primaryInterventions.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700">
                      <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const sector = REGION_DONATE_SECTOR[selectedModalRegion.id] || 'wash';
                    setSelectedModalRegionId(null);
                    onOpenDonate(sector);
                  }}
                  className="px-5 py-2.5 bg-[#006643] hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Heart className="w-4 h-4 fill-emerald-200 text-emerald-200" />
                  <span>{ui.supportProgramBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedModalRegionId(null)}
                  className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  {ui.closeDossierBtn}
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </section>
  );
};
