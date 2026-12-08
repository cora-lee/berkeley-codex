import { CardCover } from '../ui/navigation/CardCover';
import { EnlargedProfilePhoto } from '../ui/components/EnlargedProfilePhoto';
import { useProfilePhotoViewModel } from '../viewmodels/useProfilePhotoViewModel';

/** A tapped profile photo, enlarged over a dimmed app. Tap anywhere to close. */
export function ProfilePhotoScreen() {
  const { state, actions } = useProfilePhotoViewModel();
  return (
    <CardCover isPresented={state.isPresented} onDismiss={actions.dismiss} entrance="zoom">
      {state.photo && (
        <EnlargedProfilePhoto
          url={state.photo.url}
          placeholderUrl={state.photo.placeholderUrl}
          description={state.photo.description}
          onTap={actions.dismiss}
        />
      )}
    </CardCover>
  );
}
