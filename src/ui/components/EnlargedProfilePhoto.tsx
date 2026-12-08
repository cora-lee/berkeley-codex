import { RemoteImage, ZStack } from '../primitives';

export interface EnlargedProfilePhotoProps {
  url: string;
  /** Small photo already on screen, shown underneath until `url` loads. */
  placeholderUrl: string;
  description: string;
  onTap: () => void;
}

/**
 * A profile photo blown up in a big circle, like tapping a profile photo on Instagram.
 * Swift: `ZStack { AsyncImage(url: placeholder); AsyncImage(url: url) }.frame(width: 300, height: 300).clipShape(Circle())`.
 */
export function EnlargedProfilePhoto({ url, placeholderUrl, description, onTap }: EnlargedProfilePhotoProps) {
  return (
    <ZStack
      frame={{ width: 'avatarEnlarged', height: 'avatarEnlarged' }}
      cornerRadius="full"
      background="secondaryBackground"
      clipped
      onTap={onTap}
      accessibilityLabel={`${description}, profile photo. Tap to close.`}
    >
      <RemoteImage url={placeholderUrl} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} />
      <RemoteImage url={url} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} description={description} />
    </ZStack>
  );
}
