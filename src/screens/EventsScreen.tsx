import { Text, VStack } from '../ui/primitives';
import { TopBarSpacer } from '../ui/components/TopBar';
import { TopBarScrollView } from '../ui/components/TopBarScrollView';
import { FilterChipBar } from '../ui/components/FilterChipBar';
import { MonthCalendar } from '../ui/components/MonthCalendar';
import { EventRow } from '../ui/components/EventRow';
import { PillButton } from '../ui/components/PillButton';
import { RaisedSurface } from '../ui/components/RaisedSurface';
import { WeatherAlertBanner } from '../ui/components/WeatherAlertBanner';
import { useEventsViewModel } from '../viewmodels/useEventsViewModel';

/**
 * Events tab: nature and restoration events on campus that students, clubs and campus groups post.
 * Swift: `NavigationStack { ScrollView { … } }` with a toolbar "Add" button presenting `EventComposerView` as a sheet.
 */
export function EventsScreen() {
  const { state, actions } = useEventsViewModel();
  return (
    <TopBarScrollView title={state.title} actionTitle="Add" actionIcon="iconAdd" onAction={actions.addEvent}>
      <VStack spacing="none">
        <TopBarSpacer />
        <FilterChipBar options={state.filters} onSelect={actions.selectFilter} />
        {state.alert && (
          <VStack padding={{ horizontal: 'l', top: 'm' }} frame={{ maxWidth: 'infinity' }}>
            <WeatherAlertBanner tone={state.alert.response} title={state.alert.title} body={state.alert.body} source={state.alert.source} />
          </VStack>
        )}
        <VStack padding={{ horizontal: 'l', top: 'm' }} frame={{ maxWidth: 'infinity' }}>
          <MonthCalendar
            {...state.calendar}
            showsTodayButton={state.showsTodayButton}
            onToday={actions.showToday}
            onSelect={actions.selectDate}
            onPrevious={actions.showPreviousMonth}
            onNext={actions.showNextMonth}
          />
        </VStack>

        <VStack alignment="leading" spacing="s" padding={{ horizontal: 'l', top: 'l' }} frame={{ maxWidth: 'infinity' }}>
          <Text style="title3">{state.dayTitle}</Text>
          {state.dayEvents.length > 0 ? (
            state.dayEvents.map((row) => <EventRow key={row.id} {...row} leadingStyle="time" onTap={() => actions.openEvent(row.id)} />)
          ) : (
            <RaisedSurface cornerRadius="m" dashed frame={{ maxWidth: 'infinity' }}>
              <VStack spacing="s" padding="l" frame={{ maxWidth: 'infinity' }}>
                <Text style="subheadline" color="secondary" multilineTextAlignment="center">
                  {state.emptyDayLine}
                </Text>
                {state.canAddOnDay && <PillButton title="Add an event" variant="secondary" onTap={actions.addEvent} />}
              </VStack>
            </RaisedSurface>
          )}
        </VStack>

        {state.upcoming.length > 0 && (
          <VStack alignment="leading" spacing="s" padding={{ horizontal: 'l', top: 'xxl' }} frame={{ maxWidth: 'infinity' }}>
            <Text style="title3">Coming up</Text>
            {state.upcoming.map((row) => (
              <EventRow key={row.id} {...row} leadingStyle="date" onTap={() => actions.openEvent(row.id)} />
            ))}
          </VStack>
        )}
        <VStack frame={{ height: 'tabBarClearance' }} />
      </VStack>
    </TopBarScrollView>
  );
}
