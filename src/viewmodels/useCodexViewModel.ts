import { useAppStore } from './AppStore';
import { makeEventDetailRoute, makePlantDetailRoute, makeQuestDetailRoute } from './useRootViewModel';
import { badgeShelf, formatShelfCaption } from '../logic/quests';
import type { BadgeShelfItemData } from '../ui/components/BadgeShelf';
import { eventRow, type EventRowState } from './useEventsViewModel';
import { codexProgress, formatCodexNumber, nextSort, sortCodex, sortLabel, type CodexItem } from '../logic/codex';
import { CATALOG_TOTAL, USER_POST_COUNT } from '../logic/sampleData';
import { ANIMAL_CATALOG_TOTAL } from '../logic/animalData';
import type { Animal, AnimalEntry } from '../models/Animal';
import type { CodexGridItem } from '../ui/components/CodexGrid';
import type { CodexProgress, CodexSort, ProfileSection } from '../models/CodexEntry';
import type { ColorToken } from '../ui/tokens';
import { stitchAnimal, stitchPlant } from '../ui/glyphs';
import { localIsoDate } from '../logic/demoTimeline';
import {
  formatMaintenanceSummary,
  maintenanceItems,
  maintenanceStages,
  myEvents,
  type MaintenanceDestination,
  type MaintenanceItem,
} from '../logic/profileActivity';

/** One maintenance request, formatted for `MaintenanceRow`. Swift: `struct MaintenanceRowModel: Identifiable`. */
export interface MaintenanceRowState {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  note: string;
  steps: { id: string; label: string; isReached: boolean; isCurrent: boolean }[];
  tint: ColorToken;
  photoUrl: string | null;
  actionLabel: string;
  destination: MaintenanceDestination;
}

function maintenanceRow(item: MaintenanceItem): MaintenanceRowState {
  const current = maintenanceStages.findIndex((s) => s.stage === item.stage);
  const isDone = item.stage === 'fixed' || item.isLikelyFixed;
  return {
    id: item.id,
    eyebrow: item.isLikelyFixed ? `Likely fixed · ${item.eyebrow}` : item.eyebrow,
    title: item.title,
    subtitle: item.subtitle,
    note: item.note,
    steps: maintenanceStages.map(({ stage, label }, index) => ({
      id: stage,
      // Students saying it's gone doesn't close it, so the track stops short of "Fixed" and says so.
      label: index === current && item.isLikelyFixed ? 'Likely fixed' : label,
      isReached: index <= current,
      isCurrent: index === current,
    })),
    tint: isDone ? 'botanical' : 'care',
    photoUrl: item.photoUrl,
    actionLabel: item.destination.kind === 'map' ? 'Show on map' : 'View plant',
    destination: item.destination,
  };
}

interface AnimalItem {
  entry: AnimalEntry;
  animal: Animal;
}

function sortAnimals(items: AnimalItem[], sort: CodexSort): AnimalItem[] {
  const sorted = [...items];
  if (sort === 'numberDescending') return sorted.sort((a, b) => b.animal.number - a.animal.number);
  if (sort === 'name')
    return sorted.sort((a, b) => {
      if (a.entry.status !== b.entry.status) return a.entry.status === 'collected' ? -1 : 1;
      return a.animal.commonName.localeCompare(b.animal.commonName);
    });
  return sorted.sort((a, b) => a.animal.number - b.animal.number);
}

export function useCodexViewModel() {
  const { state, dispatch } = useAppStore();

  const plants: CodexItem[] = state.codex.flatMap((entry) => {
    const species = state.species.find((s) => s.id === entry.speciesId);
    return species ? [{ entry, species }] : [];
  });
  const animals: AnimalItem[] = state.animalCodex.flatMap((entry) => {
    const animal = state.animals.find((a) => a.id === entry.animalId);
    return animal ? [{ entry, animal }] : [];
  });

  const plantProgress = codexProgress(plants, CATALOG_TOTAL, USER_POST_COUNT);
  const collectedAnimals = animals.filter((a) => a.entry.status === 'collected');
  const collectedCount = plantProgress.collectedCount + collectedAnimals.length;
  const totalCount = CATALOG_TOTAL + ANIMAL_CATALOG_TOTAL;
  const progress: CodexProgress = {
    collectedCount,
    totalCount,
    postCount: USER_POST_COUNT,
    rareCount: plantProgress.rareCount + collectedAnimals.filter((a) => a.animal.isRare).length,
    fraction: collectedCount / totalCount,
  };

  const section: ProfileSection = state.profileSection;
  const gridItems: CodexGridItem[] =
    section === 'plants'
      ? sortCodex(plants, state.codexSort).map(({ entry, species }) => ({
          id: entry.id,
          targetId: species.id,
          numberLabel: formatCodexNumber(species.number),
          status: entry.status,
          art: stitchPlant[species.glyph],
        }))
      : section === 'animals'
        ? sortAnimals(animals, state.codexSort).map(({ entry, animal }) => ({
            id: entry.id,
            targetId: animal.id,
            numberLabel: formatCodexNumber(animal.number),
            // Animals without stitch art yet stay "?" even if seen.
            status: animal.glyph ? entry.status : 'undiscovered',
            art: animal.glyph ? stitchAnimal[animal.glyph] : 'stitchGround',
          }))
        : [];

  const shelf = badgeShelf(state.badges, state.quests, state.questPhotos, state.earnedBadges);
  const badges: BadgeShelfItemData[] = shelf.map((entry) => ({
    id: entry.badge.id,
    name: entry.badge.name,
    theme: entry.badge.theme,
    isEarned: entry.earned !== null,
    caption: formatShelfCaption(entry),
  }));
  const earnedCount = shelf.filter((entry) => entry.earned).length;

  const requests = maintenanceItems(state.siteReports, state.careReports, state.species, state.user.handle);
  const maintenanceRows = requests.map(maintenanceRow);
  // Events are real calendar dates, so they follow the real date like the Events tab.
  const events = myEvents(state.events, localIsoDate(new Date()));
  const upcomingEvents: EventRowState[] = events.upcoming.map((event) => eventRow(event, 'date'));
  const pastEvents: EventRowState[] = events.past.map((event) => eventRow(event, 'date'));

  return {
    state: {
      title: 'My Fawns',
      user: state.user,
      joinedLine: `Joined ${state.user.joined} · ${state.user.hometown}`,
      progress,
      progressCaption: `${plantProgress.collectedCount} plants · ${collectedAnimals.length} animals`,
      badgesTitle: 'Badges',
      badgesCountLine: `${earnedCount} of ${badges.length} earned`,
      badges,
      section,
      tabs: [
        { section: 'plants' as const, title: 'Plants', count: plantProgress.collectedCount, countNoun: 'collected' },
        { section: 'animals' as const, title: 'Animals', count: collectedAnimals.length, countNoun: 'collected' },
        { section: 'maintenance' as const, title: 'Maintenance', count: requests.length, countNoun: requests.length === 1 ? 'request' : 'requests' },
        { section: 'events' as const, title: 'Events', count: events.upcoming.length + events.past.length, countNoun: 'events' },
      ],
      /** Plants and Animals show the grid; the other tabs show lists. */
      isCollection: section === 'plants' || section === 'animals',
      collectionLine:
        section === 'animals'
          ? `${collectedAnimals.length} of ${ANIMAL_CATALOG_TOTAL} found`
          : `${plantProgress.collectedCount} of ${CATALOG_TOTAL} found`,
      gridItems,
      sortLabel: sortLabel(state.codexSort),
      maintenanceSummary: formatMaintenanceSummary(requests),
      maintenanceRows,
      maintenanceEmptyLine: 'Spot litter, a broken sprinkler or a thirsty plant? Send a request from the map and follow it here.',
      upcomingEvents,
      pastEvents,
      eventsEmptyLine: "Events you're going to or hosting show up here.",
    },
    actions: {
      openCamera: () => dispatch({ type: 'presentCamera' }),
      cycleSort: () => dispatch({ type: 'setSort', sort: nextSort(state.codexSort) }),
      selectSection: (next: ProfileSection) => dispatch({ type: 'setProfileSection', section: next }),
      // Collected entries open as a collection card; undiscovered plants go to their entry, undiscovered animals do nothing yet.
      openEntry: (targetId: string) => {
        if (section === 'animals') {
          const item = animals.find((a) => a.animal.id === targetId);
          if (item && item.entry.status === 'collected' && item.animal.glyph) {
            dispatch({ type: 'presentCard', card: { kingdom: 'animals', id: targetId } });
          }
          return;
        }
        const isCollected = state.codex.some((e) => e.speciesId === targetId && e.status === 'collected');
        dispatch(
          isCollected
            ? { type: 'presentCard', card: { kingdom: 'plants', id: targetId } }
            : { type: 'push', route: makePlantDetailRoute(targetId) },
        );
      },
      /** A request from the map opens the map on its pin; one sent from the camera opens the plant. */
      openMaintenance: (destination: MaintenanceDestination) =>
        dispatch(
          destination.kind === 'map'
            ? { type: 'showOnMap', focus: { kind: 'report', reportId: destination.reportId } }
            : { type: 'push', route: makePlantDetailRoute(destination.speciesId) },
        ),
      /** An earned badge is held up full screen; one still to earn opens its quest. */
      openBadge: (badgeId: string) => {
        const entry = shelf.find((e) => e.badge.id === badgeId);
        if (!entry) return;
        if (entry.earned) dispatch({ type: 'presentBadge', badgeId });
        else if (entry.quest) dispatch({ type: 'push', route: makeQuestDetailRoute(entry.quest.id) });
      },
      openEvent: (eventId: string) => dispatch({ type: 'push', route: makeEventDetailRoute(eventId) }),
      /** Empty Maintenance tab: requests are sent from the Map tab. */
      openMap: () => dispatch({ type: 'selectTab', tab: 'map' }),
      openEvents: () => dispatch({ type: 'selectTab', tab: 'events' }),
    },
  };
}
