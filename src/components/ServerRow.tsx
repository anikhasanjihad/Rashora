import React, {memo, useCallback} from 'react';
import {FlatList, View} from 'react-native';
import useContentStore from '../lib/zustand/contentStore';
import type {ProviderExtension} from '../lib/storage/extensionStorage';
import {useM3Colors} from '../theme/M3PaletteContext';
import {isTV} from '../lib/tv/constants';
import {TVFocusable} from './tv';
import AppText from './ui/Text';
import PressableScale from './ui/PressableScale';
import ProviderIcon from './ProviderIcon';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {withAlpha} from '../theme/heroTheme';

const CARD_WIDTH = isTV ? 148 : 96;
const LOGO_SIZE = isTV ? 112 : 76;
const GAP = isTV ? 18 : 14;

interface CardProps {
  item: ProviderExtension;
  selected: boolean;
  onSelect: (item: ProviderExtension) => void;
}

const ServerCard = memo(({item, selected, onSelect}: CardProps) => {
  const colors = useM3Colors();
  const press = useCallback(() => onSelect(item), [item, onSelect]);

  const content = (focused: boolean) => (
    <>
      <View
        style={{
          borderColor: selected || focused ? colors.primary : 'transparent',
          borderRadius: Math.round(LOGO_SIZE * 0.3) + 4,
          borderWidth: 2,
          padding: 2,
        }}>
        <ProviderIcon
          uri={item.icon}
          name={item.display_name}
          size={LOGO_SIZE}
          background={colors.surfaceContainerHigh}
          color={colors.onSurface}
        />
      </View>
      <AppText
        role="labelMedium"
        numberOfLines={1}
        style={{
          color: selected || focused ? colors.onSurface : colors.onSurfaceVariant,
          fontWeight: selected ? '700' : '500',
          marginTop: 8,
          textAlign: 'center',
          width: CARD_WIDTH,
        }}>
        {item.display_name}
      </AppText>
      <View
        style={{
          alignItems: 'center',
          flexDirection: 'row',
          height: 14,
          marginTop: 2,
        }}>
        {selected ? (
          <>
            <View
              style={{
                backgroundColor: colors.primary,
                borderRadius: 3,
                height: 6,
                marginRight: 4,
                width: 6,
              }}
            />
            <AppText
              role="labelSmall"
              style={{color: colors.primary, fontWeight: '600'}}>
              Active
            </AppText>
          </>
        ) : (
          <AppText role="labelSmall" style={{color: colors.onSurfaceVariant}}>
            Available
          </AppText>
        )}
      </View>
    </>
  );

  if (isTV) {
    return (
      <TVFocusable
        onPress={press}
        borderRadius={26}
        focusScale={1.06}
        showFocusBorder={false}
        accessibilityLabel={item.display_name}
        style={{alignItems: 'center', width: CARD_WIDTH}}>
        {({focused}) => content(focused)}
      </TVFocusable>
    );
  }
  return (
    <PressableScale
      onPress={press}
      pressedScale={0.93}
      accessibilityRole="button"
      accessibilityLabel={item.display_name}
      accessibilityState={{selected}}
      style={{alignItems: 'center', width: CARD_WIDTH}}>
      {content(false)}
    </PressableScale>
  );
});

/**
 * Home server row: every server the admin set up, as a logo card in a
 * horizontal row you can slide. Tapping one makes it the active server and the
 * rows below reload with its content. Uses the same selection as the side
 * drawer, so nothing else about servers changes.
 */
const ServerRow = ({onSeeAll}: {onSeeAll?: () => void}) => {
  const colors = useM3Colors();
  const providers = useContentStore(s => s.installedProviders);
  const selected = useContentStore(s => s.provider);
  const setProvider = useContentStore(s => s.setProvider);

  const onSelect = useCallback(
    (item: ProviderExtension) => {
      const current = useContentStore.getState().provider;
      if (
        current?.value === item.value &&
        current?.source?.author === item.source?.author
      ) {
        return;
      }
      setProvider(item);
    },
    [setProvider],
  );

  const padding = isTV ? 32 : 20;
  const empty = !providers || providers.length === 0;

  return (
    <View style={{marginTop: 4, marginBottom: 6}}>
      {/* Ambient wash that follows the Dynamic Hero Theme accent. */}
      <LinearGradient
        pointerEvents="none"
        colors={[withAlpha(colors.primary, 0.22), withAlpha(colors.primary, 0)]}
        style={{height: 190, left: 0, position: 'absolute', right: 0, top: 0}}
      />
      <View
        style={{
          alignItems: 'baseline',
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 14,
          marginTop: 18,
          paddingHorizontal: padding,
        }}>
        <AppText
          role="titleLarge"
          style={{
            color: colors.onSurface,
            fontWeight: '700',
            letterSpacing: -0.4,
          }}>
          Your Providers
        </AppText>
        {!empty && onSeeAll ? (
          <PressableScale
            onPress={onSeeAll}
            accessibilityRole="button"
            accessibilityLabel="See all providers"
            pressedScale={0.94}
            style={{flexDirection: 'row', alignItems: 'center'}}>
            <AppText
              role="labelLarge"
              style={{color: colors.primary, fontWeight: '600'}}>
              See All
            </AppText>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={colors.primary}
            />
          </PressableScale>
        ) : null}
      </View>
      {empty ? (
        <View
          style={{
            backgroundColor: colors.surfaceContainerLow,
            borderRadius: 20,
            marginHorizontal: padding,
            paddingHorizontal: 18,
            paddingVertical: 20,
          }}>
          <AppText
            role="titleSmall"
            style={{color: colors.onSurface, fontWeight: '600'}}>
            No providers yet
          </AppText>
          <AppText
            role="bodySmall"
            style={{color: colors.onSurfaceVariant, marginTop: 4}}>
            Providers set up by your admin will appear here automatically.
          </AppText>
        </View>
      ) : (
        <FlatList
          horizontal
          data={providers}
          keyExtractor={p => `${p.source?.author}:${p.value}`}
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + GAP}
          snapToAlignment="start"
          ItemSeparatorComponent={Separator}
          contentContainerStyle={{paddingHorizontal: padding}}
          initialNumToRender={6}
          extraData={selected}
          renderItem={({item}) => (
            <ServerCard
              item={item}
              selected={
                selected?.value === item.value &&
                selected?.source?.author === item.source?.author
              }
              onSelect={onSelect}
            />
          )}
        />
      )}
    </View>
  );
};

const Separator = () => <View style={{width: GAP}} />;

export default memo(ServerRow);
